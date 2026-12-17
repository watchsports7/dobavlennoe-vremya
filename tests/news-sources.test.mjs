import test from 'node:test';import assert from 'node:assert/strict';
import {NEWS_FEEDS,OFFICIAL_NEWS_SOURCES,articleUrl} from '../auto/source-catalog.mjs';
import {parseNewsFeed,createFeedReader,inferClubRubric} from '../auto/news-feeds.mjs';
import {readResearchFeeds} from '../auto/research.mjs';
import {createSourceReader} from '../auto/source-text.mjs';
import {parseOfficialArticle} from '../auto/official-sources.mjs';
const title='Иван Петров продлил контракт с «Зенитом»';
const rss=(link,cat='')=>'<rss><channel><item><title>'+title+'</title><description><![CDATA[<p>Иван Петров подписал новое соглашение до 2030 года.</p>]]></description><link>'+link+'</link><pubDate>Thu, 17 Dec 2026 04:00:00 GMT</pubDate>'+cat+'</item></channel></rss>';
test('The expanded publisher catalog does not grant access to arbitrary hosts, credentials, ports or feeds',async()=>{
 for(const u of ['http://www.sports.ru/football/test','https://sports.ru.evil.test/football/test','https://127.0.0.1/football/test','https://name:pass@www.soccer.ru/news/123','https://www.soccer.ru:444/news/123'])assert.equal(articleUrl(u),null);
 let calls=0;const read=createFeedReader({fetchImpl:async()=>{calls++;return new Response('');}});
 await assert.rejects(()=>read({url:'https://www.sports.ru/unregistered-feed'}),/каталог/);assert.equal(calls,0);
 assert.ok(articleUrl('https://www.sports.ru/football/123.html'));assert.ok(articleUrl('https://www.soccer.ru/news/123'));assert.equal(NEWS_FEEDS.length,4);
});
test('Mixed Sports.ru entries retain only football; football-only Soccer.ru gets the missing category',()=>{
 const sports=NEWS_FEEDS.find(s=>s.name==='Sports.ru'),soccer=NEWS_FEEDS.find(s=>s.name==='Soccer.ru');
 const mixed=rss('https://www.sports.ru/football/123.html').replace('</channel>',rss('https://www.sports.ru/hockey/456.html','<category>Хоккей</category>').match(/<item>[\s\S]*<\/item>/)[0]+'</channel>');
 const items=parseNewsFeed(mixed,sports);assert.equal(items.length,1);assert.ok(items[0].cats.includes('Футбол'));assert.equal(items[0].text,'Иван Петров подписал новое соглашение до 2030 года.');
 const second=parseNewsFeed(rss('https://www.soccer.ru/news/123'),soccer);assert.equal(second.length,1);assert.ok(second[0].cats.includes('Футбол'));
 assert.equal(parseNewsFeed(rss('https://www.soccer.ru.evil.test/news/123'),soccer).length,0);
});
test('All four publishers participate in research discovery and robots denial stops a feed request',async()=>{
 const calls=[];
 const items=await readResearchFeeds({sources:NEWS_FEEDS},{fetchImpl:async url=>{calls.push(url);if(url.endsWith('/robots.txt'))return new Response('User-agent: *\nAllow: /');const s=NEWS_FEEDS.find(s=>s.url===url);return new Response(rss('https://www.'+s.host+(s.host==='soccer.ru'?'/news/123':'/football/123.html')));}});
 assert.equal(items.length,4);for(const s of NEWS_FEEDS)assert.ok(calls.includes(s.url));
 const denied=[];await assert.rejects(()=>createFeedReader({fetchImpl:async url=>{denied.push(url);return new Response('User-agent: *\nDisallow: /');}})(NEWS_FEEDS[2]),/robots/);assert.equal(denied.length,1);
});
test('New publisher article adapters read the article body rather than neighbouring comments',async()=>{
 for(const [host,scope] of [['sports.ru','news-content__structured-body-wrapper'],['soccer.ru','field-name-body']]){
  const link='https://www.'+host+'/football/123.html';
  const read=createSourceReader({fetchImpl:async url=>url.endsWith('/robots.txt')?new Response('User-agent: *\nAllow: /'):new Response('<h1>'+title+'</h1><div class="node news"><div class="'+scope+'"><p>Иван Петров подписал соглашение до 2030 года. Клуб подтвердил продление контракта. Игрок продолжит выступать за команду и готовиться к следующей части сезона.</p></div><div class="comments"><p>Соседний комментарий не является текстом статьи.</p></div></div>',{headers:{'content-type':'text/html'}})});
  const out=await read({title,link,text:'Новое соглашение',date:'2026-12-17T04:00:00Z'});assert.equal(out.sourceProof.kind,'article');assert.ok(out.text.includes('2030'));assert.ok(!out.text.includes('Соседний комментарий'));
 }
});
test('Club official adapters require their own publication date and handle Moscow time without a zone',()=>{
 for(const [name,html,expected] of [
  ['Зенит','<div class="article__date">15:30, 17 декабря 2026 года</div><div class="article__content">Подтверждено новое соглашение с игроком основного состава. Он продолжит выступления за клуб.</div>','2026-12-17T12:30:00.000Z'],
  ['Локомотив','<meta property="article:published_time" content="2026-12-17T15:30:00+03:00"><div class="news-detail-text">Подтверждено новое соглашение с игроком основного состава. Он продолжит выступления за клуб.</div>','2026-12-17T12:30:00.000Z'],
  ['ЦСКА','<div class="ui-first-screen__caption"><time datetime="2026-12-17 15:30:00"></time></div><main><div class="ui-rte"><p>Подтверждено новое соглашение с игроком основного состава. Он продолжит выступления за клуб.</p></div></main>','2026-12-17T12:30:00.000Z']
 ]){
  const source=OFFICIAL_NEWS_SOURCES.find(s=>s.name.startsWith(name));assert.ok(source);
  const out=parseOfficialArticle('<h1>'+title+'</h1>'+html,source.url+'test',source);assert.equal(out.date.toISOString(),expected);assert.equal(out.primary,true);
 }
 const cska=OFFICIAL_NEWS_SOURCES.find(s=>s.name.startsWith('ЦСКА'));
 assert.equal(parseOfficialArticle('<h1>'+title+'</h1><main><div class="ui-rte"><p>Новое соглашение подтверждено клубом и игроком основного состава.</p></div><aside><time datetime="2026-12-17T15:30:00Z">Дата другой новости</time></aside></main>',cska.url,cska),null);
});
test('Missing tournament tags can use unambiguous headline clubs without using historical background',()=>{
 const clubs=[{name:'Зенит',rubric:'Россия',aliases:['зенит']},{name:'Арсенал',rubric:'Англия',aliases:['арсенал']},{name:'Реал',rubric:'Испания',aliases:['реал']},{name:'Динамо',rubric:'Россия',aliases:['динамов','динамо москва']}];
 assert.equal(inferClubRubric({title:'Арсенал продлил контракт с Петровым'},clubs),'Англия');
 assert.equal(inferClubRubric({title:'Арсенал и Реал обсуждают трансфер'},clubs),null);
 assert.equal(inferClubRubric({title:'Игрок подписал контракт',text:'Ранее выступал за Арсенал'},clubs),null);
 assert.equal(inferClubRubric({title:'Арсенал Тула назначил тренера'},clubs),null);
 assert.equal(inferClubRubric({title:'Динамовцы провели тренировку'},clubs),null);
});
