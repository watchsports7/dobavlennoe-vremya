import test from 'node:test';import assert from 'node:assert/strict';
import {OFFICIAL_NEWS_SOURCES,articleUrl} from '../auto/source-catalog.mjs';
import {parseOfficialArticle,readOfficialSources} from '../auto/official-sources.mjs';
const rpl=OFFICIAL_NEWS_SOURCES.find(s=>s.name==='РПЛ'),rfs=OFFICIAL_NEWS_SOURCES.find(s=>s.name==='РФС');
const title='РПЛ утвердила расписание ближайших матчей';
const date='2026-12-17T10:00:00+03:00';
const body='Лига утвердила даты и время начала матчей следующего тура. Расписание опубликовано после согласования с клубами. Переносов ранее утверждённых встреч в этом сообщении не объявлено.';
const html=()=>'<h1>'+title+'</h1><script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@type':'NewsArticle',headline:title,datePublished:date,articleBody:body})+'</script>';
test('RFS remains registered once; RPL uses its official news root and no lookalike domains',()=>{
 assert.equal(OFFICIAL_NEWS_SOURCES.filter(s=>s.name==='РФС').length,1);assert.ok(rpl);
 assert.equal(rpl.url,'https://premierliga.ru/news/rfpl/');assert.ok(articleUrl(rpl.url+'news_12345.html'));
 assert.equal(articleUrl('https://premierliga.ru.evil.test/news/rfpl/news_12345.html'),null);
 assert.ok(!rpl.articlePath.test('/tmgrdfrend/showcaptcha'));
});
test('Structured RPL articles require their own matching body and publication date',()=>{
 const item=parseOfficialArticle(html(),rpl.url+'news_12345.html',rpl);
 assert.equal(item.primary,true);assert.equal(item.source,'РПЛ');assert.equal(item.date.toISOString(),'2026-12-17T07:00:00.000Z');assert.ok(item.text.includes('согласования с клубами'));
 assert.equal(parseOfficialArticle('<h1>'+title+'</h1><meta property="og:description" content="'+body+'"><time datetime="'+date+'"></time>',rpl.url+'news_12345.html',rpl),null);
 const other=html().replace('"headline":"'+title+'"','"headline":"Клуб открыл продажу билетов на экскурсию"');assert.equal(parseOfficialArticle(other,rpl.url+'news_12345.html',rpl),null);
});
test('An accessible RPL listing reaches the same official article pipeline',async()=>{
 const url=rpl.url+'news_12345.html',calls=[];
 const rows=await readOfficialSources({sources:[rpl],now:Date.parse('2026-12-17T08:00:00Z'),fetchImpl:async raw=>{calls.push(raw);if(raw.endsWith('/robots.txt'))return new Response('User-agent: *\nAllow: /');if(raw===rpl.url)return new Response('<a href="'+url+'">'+title+'</a>');if(raw===url)return new Response(html());throw Error('Unexpected URL');}});
 assert.equal(rows.length,1);assert.equal(rows[0].link,url);assert.deepEqual(rows[0].cats,['Футбол','Россия']);assert.equal(calls.length,3);
});
test('RPL CAPTCHA is never followed or published and does not stop RFS collection',async()=>{
 const calls=[],logs=[],rfTitle='РФС утвердил решения футбольного комитета';
 const rows=await readOfficialSources({sources:[rpl,rfs],now:Date.parse('2026-12-17T08:00:00Z'),log:message=>logs.push(message),fetchImpl:async(raw,options)=>{
  calls.push(raw);assert.equal(options.redirect,'manual');
  if(raw.endsWith('/robots.txt'))return new Response('User-agent: *\nAllow: /');
  if(raw===rpl.url)return new Response(null,{status:302,headers:{location:'https://premierliga.ru/tmgrdfrend/showcaptcha?private=hidden'}});
  if(raw===rfs.url)return new Response('<a href="https://www.rfs.ru/news/12345">'+rfTitle+'</a>');
  if(raw==='https://www.rfs.ru/news/12345')return new Response('<h1>'+rfTitle+'</h1><meta property="article:published_time" content="'+date+'"><div class="imperavi-content"><p>'+body+'</p></div>');
  throw Error('Challenge URL must not be requested');
 }});
 assert.equal(rows.length,1);assert.equal(rows[0].source,'РФС');assert.ok(logs.some(l=>l.includes('РПЛ')&&l.includes('CAPTCHA')));assert.ok(!calls.some(url=>url.includes('showcaptcha')));assert.ok(!logs.join(' ').includes('private=hidden'));
});
