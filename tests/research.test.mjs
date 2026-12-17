import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {researchCandidates,createResearcher,readResearchFeeds,differentValuationTopic} from '../auto/research.mjs';
import {createRewriter} from '../auto/rewrite.mjs';
import {validateCard} from '../auto/quality.mjs';
import {saveSourceEvidence,readSourceEvidence,publicSourceSnapshot} from '../auto/source-evidence.mjs';
import {previewRewrite} from '../auto/preview-rewrite.mjs';
import {modelApiError} from '../auto/api-errors.mjs';

// Fictional contracts and dates: these fixtures never become news.
const now=Date.parse('2026-12-16T12:00:00Z');
const primary={title:'Арсенал продлил контракт с Юрриеном Тимбером',text:'Юрриен Тимбер подписал новый контракт с Арсеналом. Срок соглашения не уточняется.',feedText:'Тимбер продлил контракт.',source:'Спорт-Экспресс',link:'https://www.sport-express.ru/football/england/news/test-contract-12345/',date:new Date(now-3600000),rubric:'Англия',sourceProof:{kind:'article'}};
const quote='Юрриен Тимбер продлил контракт с Арсеналом до 2030 года.';
const candidate={title:'Юрриен Тимбер продлил контракт с Арсеналом до 2030 года',text:quote,source:'Чемпионат',link:'https://www.championat.com/football/news-test-contract.html',date:new Date(now-1800000),rubric:'Англия'};
const loaded={...candidate,text:quote+' Это новое соглашение игрока с клубом. Предыдущие договорённости не меняют указанный срок.',sourceProof:{kind:'article',url:candidate.link}};
const config={enabled:true,maxCandidates:2,maxAgeHours:72};
const decision={sameEvent:true,conflict:false,issues:[],quotes:[quote]};
const card={skip:false,type:'news',cat:'Новости',title:'Юрриен Тимбер продлил контракт с Арсеналом до 2030 года',lede:quote,body:[],background:[]};
const researcher=overrides=>createResearcher({readSource:async()=>structuredClone(loaded),select:async()=>structuredClone(decision),config,now:()=>now,...overrides});

test('Research candidates require an allowed article URL, matching subjects and a dated event window',()=>{
 const bad=[{...candidate,link:primary.link},{...candidate,date:new Date(now-100*86400000)},{...candidate,date:undefined},{...candidate,date:new Date(now+86400000)},{...candidate,link:'http://www.championat.com/test'},{...candidate,link:'https://www.championat.com.evil.test/test'},{...candidate,title:'Арсенал продлил контракт с Иваном Петровым'},{...candidate,rubric:'Россия'}];
 assert.deepEqual(researchCandidates(primary,bad,config,now),[]);
 assert.deepEqual(researchCandidates(primary,[candidate,candidate],config,now),[candidate]);
 assert.deepEqual(researchCandidates({...primary,date:undefined},[candidate],config,now),[]);
 const genericPrimary={...primary,title:'Роман Шишкин: у Спартака есть всё для борьбы за чемпионство, но не хватает стабильности'};
 assert.deepEqual(researchCandidates(genericPrimary,[{...candidate,title:'Агент Головина: есть стабильный интерес из России'}],config,now),[]);
});

test('Research reads at most four full articles including the primary and compares every supplementary pair',async()=>{
 const candidates=Array.from({length:5},(_,i)=>({...candidate,link:'https://www.championat.com/football/news-contract-'+i+'.html'}));
 let reads=0,comparisons=0;
 const result=await researcher({config:{...config,maxCandidates:4,maxArticles:4},readSource:async item=>{reads++;return {...loaded,link:item.link,sourceProof:{kind:'article',url:item.link}};},select:async()=>{comparisons++;return decision;}})(primary,candidates);
 assert.equal(reads,3);assert.equal(result.research.articlesRead,4);assert.equal(result.research.used,3);assert.equal(comparisons,6);
 assert.equal(result.supportingSources.length,3);
});

test('Valuation research selects the same population and metric before spending its four-article budget',()=>{
 const item={...primary,title:'Transfermarkt показал топ-10 подешевевших игроков РПЛ',text:'Декабрьское обновление стоимости игроков РПЛ.',rubric:'Россия'};
 const titles=['Transfermarkt: Кисляк сохранил первое место в рейтинге самых дорогих игроков РПЛ','Вендел и Джон Джон возглавили список самых подешевевших игроков РПЛ по версии Transfermarkt','Кисляк и Агкацев возглавили список самых подорожавших игроков РПЛ по версии Transfermarkt','Transfermarkt: Зенит сохранил лидерство в РПЛ по стоимости состава'];
 const candidates=titles.map((title,i)=>({...candidate,title,rubric:'Россия',link:'https://www.sport-express.ru/football/rfpl/news/valuation-test-'+i+'/'}));
 assert.deepEqual(researchCandidates(item,candidates,config,now).map(a=>a.title),[titles[1]]);
 assert.equal(differentValuationTopic({title:'Топ-5 самых дорогих российских футболистов'},{title:'Топ-5 самых дорогих игроков РПЛ'}),true);
});

test('Pairwise verification receives each actual source headline and date, while factual disagreements remain blocked',async()=>{
 const other={...candidate,title:'Арсенал подписал с Юрриеном Тимбером новый контракт до 2030 года',link:'https://www.championat.com/football/news-second-contract.html'};
 const requests=[];
 const result=await researcher({readSource:async item=>({...loaded,title:item.title,link:item.link,sourceProof:{kind:'article',url:item.link}}),select:async(a,b)=>{requests.push([a,b]);return requests.length===3?{...decision,conflict:true,issues:['Источники указывают разные суммы']}:decision;}})(primary,[candidate,other]);
 assert.equal(requests[2][0].title,candidate.title);assert.equal(requests[2][1].title,other.title);assert.ok(requests[2][0].date);assert.equal(requests[2][0].link,candidate.link);
 assert.equal(result.research.status,'conflict');assert.match(result.researchConflict,/разные суммы/);assert.equal(result.supportingSources,undefined);
});

test('A teaser does not count as a read article; four supplementary reads are the hard ceiling',async()=>{
 const candidates=Array.from({length:5},(_,i)=>({...candidate,link:'https://www.championat.com/football/news-contract-'+i+'.html'}));let reads=0;
 const result=await researcher({config:{...config,maxCandidates:20,maxArticles:20},readSource:async item=>{reads++;return {...loaded,link:item.link,sourceProof:{kind:'article',url:item.link}};}})({...primary,sourceProof:{kind:'feed'}},candidates);
 assert.equal(reads,4);assert.equal(result.research.articlesRead,4);
 const sameSite={...candidate,link:'https://www.sport-express.ru/football/news/contract-2/'};
 assert.deepEqual(researchCandidates(primary,[sameSite],config,now),[sameSite]);
});

test('A conflict between the second and third supplementary articles cannot be missed',async()=>{
 const candidates=Array.from({length:3},(_,i)=>({...candidate,link:'https://www.championat.com/football/news-contract-'+i+'.html'}));let calls=0;
 const result=await researcher({config:{...config,maxCandidates:4,maxArticles:4},readSource:async item=>({...loaded,link:item.link,sourceProof:{kind:'article',url:item.link}}),select:async()=>++calls===6?{...decision,conflict:true}:decision})(primary,candidates);
 assert.equal(calls,6);assert.equal(result.research.status,'conflict');assert.equal(result.supportingSources,undefined);
});

test('A single named ranking subject can be researched without mixing other players or old rankings',()=>{
 const item={...primary,title:'Иванов стал пятым самым дорогим российским футболистом',text:'Портал обновил рыночные стоимости.'};
 const good={...candidate,title:'Иванов вошёл в топ-5 самых дорогих российских футболистов'};
 assert.deepEqual(researchCandidates(item,[good,{...good,title:'Петров вошёл в топ-5 самых дорогих российских футболистов'},{...good,link:good.link+'-old',date:new Date(+item.date-30*3600000)}],config,now),[good]);
});

test('A term from a matching secondary article reaches mandatory-fact and final rewrite checks',async()=>{
 const before=JSON.stringify(primary),enriched=await researcher() (primary,[candidate]);
 assert.equal(enriched.research.used,1);assert.equal(enriched.primaryText,primary.text);assert.ok(enriched.text.includes(quote));
 assert.equal(validateCard(card,enriched),'');
 assert.match(validateCard({...card,title:primary.title,lede:primary.text},enriched),/срок контракта/);
 let verification;
 const rewrite=createRewriter({ask:async()=>structuredClone(card),verify:async(_card,source)=>{verification=source;return {supported:true,complete:true};}});
 assert.equal((await rewrite(enriched)).skip,false);assert.equal(verification.supportingSources[0].url,candidate.link);assert.equal(JSON.stringify(primary),before);
 assert.deepEqual(publicSourceSnapshot(enriched),{title:primary.title,text:primary.feedText,cats:[]});
});

test('A different event, invented quote, snippet-only claim and unavailable page add no facts',async()=>{
 for(const overrides of [
  {select:async()=>({...decision,sameEvent:false})},
  {select:async()=>({...decision,quotes:['Юрриен Тимбер продлил контракт с Арсеналом до 2099 года.']})},
  {readSource:async()=>({...loaded,sourceProof:{kind:'feed'}})},
  {readSource:async()=>({...loaded,feedText:quote,text:quote+'\nВ статье нет указанного в анонсе срока соглашения. Здесь приводится только описание встречи игрока с представителями команды.'})},
  {readSource:async()=>{throw Error('unavailable');}}
 ]){
  const result=await researcher(overrides)(primary,[candidate]);assert.equal(result.text,primary.text);assert.equal(result.supportingSources,undefined);assert.equal(result.research.used,0);
 }
});

test('A model access failure during source research is an error, never a factual conflict or missing facts',async()=>{
 const other={...candidate,link:'https://www.championat.com/football/news-second-contract.html'};
 const fail=()=>modelApiError(new Response('',{status:403,headers:{'x-f90-api-category':'permissions'}}),'API сверки источников');
 for(const failAt of [1,3]){
  let calls=0;
  const run=researcher({readSource:async item=>({...loaded,link:item.link,sourceProof:{kind:'article',url:item.link}}),select:async()=>{if(++calls===failAt)throw fail();return decision;}});
  await assert.rejects(()=>run(primary,[candidate,other]),e=>{
   assert.equal(e.name,'ResearchCheckError');assert.equal(e.http,403);assert.equal(e.apiCategory,'permissions');assert.equal(e.articlesRead,failAt===1?2:3);assert.ok(!e.message.includes('конфликт'));return true;
  });
  assert.equal(calls,failAt);
 }
});

test('Conflicting contract terms stop publication rather than selecting a convenient year',async()=>{
 const enriched=await researcher({select:async()=>({...decision,conflict:true,issues:['Сроки контракта расходятся']})})(primary,[candidate]);
 assert.equal(enriched.research.status,'conflict');assert.equal(enriched.text,primary.text);assert.match(validateCard(card,enriched),/конфликт источников/);
 let calls=0;const rewrite=createRewriter({ask:async()=>{calls++;return card;},verify:async()=>({supported:true,complete:true})});
 assert.equal((await rewrite(enriched)).skip,true);assert.equal(calls,0);
});

test('Supplementary sources must also agree with each other',async()=>{
 const other={...candidate,source:'РФС',link:'https://www.rfs.ru/news/test-contract'};let calls=0;
 const enriched=await researcher({readSource:async item=>({...loaded,source:item.source,link:item.link,sourceProof:{kind:'article',url:item.link}}),select:async()=>++calls<3?decision:{...decision,conflict:true}})(primary,[candidate,other]);
 assert.equal(calls,3);assert.equal(enriched.research.status,'conflict');assert.equal(enriched.supportingSources,undefined);
});

test('Evidence keeps secondary articles privately and detects changes to their provenance',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'f90-research-test-'));
 try{
  const enriched=await researcher()(primary,[candidate]),proof=saveSourceEvidence('research-test',enriched,dir);
  const saved=readSourceEvidence('research-test',proof,dir);assert.equal(saved.supportingSources[0].text,loaded.text);
  const file=path.join(dir,'research-test.json'),data=JSON.parse(fs.readFileSync(file));data.supportingSources[0].url='https://other.test/';fs.writeFileSync(file,JSON.stringify(data));
  assert.equal(readSourceEvidence('research-test',proof,dir),null);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});

test('Research feed discovery does not fetch arbitrary URLs and returns dated article candidates',async()=>{
 const calls=[];
 const items=await readResearchFeeds({sources:[{name:'not allowed',url:'https://127.0.0.1/private'},{name:'Чемпионат',url:'https://www.championat.com/rss/news/football/'}]},{fetchImpl:async url=>{calls.push(url);if(url.endsWith('/robots.txt'))return new Response('User-agent: *\nAllow: /');return new Response('<rss><channel><item><title>'+candidate.title+'</title><link>'+candidate.link+'</link><description><![CDATA[<p>'+quote+'</p>]]></description><pubDate>'+candidate.date.toUTCString()+'</pubDate><category>Футбол</category></item></channel></rss>');}});
 assert.equal(calls.length,2);assert.equal(items.length,1);assert.equal(items[0].text,quote);assert.equal(+items[0].date,+candidate.date);
});

test('Preview and bot use supplemental evidence in both the draft and independent fact-check',async()=>{
 const requests=[],article={id:'test',title:primary.title,lede:primary.feedText,sourcePublished:primary.date.toISOString(),rubric:primary.rubric,src:{name:primary.source,url:primary.link},sourceSnapshot:{title:primary.title,text:primary.feedText}};
 const options={apiKey:'test-only',researchCandidates:[candidate],fetchImpl:async(url,options)=>{
  if(url.endsWith('/robots.txt'))return new Response('User-agent: *\nAllow: /');
  if(url.includes('sport-express.ru'))return new Response('<h1>'+primary.title+'</h1><div class="se-material-page__content"><p>'+primary.text+' Редакция сообщает о подписании нового соглашения, без дополнительных данных о продолжительности.</p></div>',{headers:{'content-type':'text/html'}});
  if(url.includes('championat.com'))return new Response('<h1>'+candidate.title+'</h1><div class="news-item__content"><p>'+loaded.text+'</p></div>',{headers:{'content-type':'text/html'}});
  requests.push(JSON.parse(options.body));const result=requests.length===1?decision:requests.length===2?card:{supported:true,complete:true,issues:[]};
  return Response.json({stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify(result)}]});
 }};
 const result=await previewRewrite(article,{model:'test-only',research:config},options);
 assert.equal(requests.length,3);assert.equal(result.research.used,1);assert.equal(result.card.skip,false);
 assert.ok(requests[1].messages[0].content.includes(quote));
 const payload=JSON.parse(requests[2].messages[0].content);assert.equal(payload.source.supportingSources[0].url,candidate.link);assert.ok(payload.source.primaryText.includes('Срок соглашения не уточняется'));
 assert.equal(result.sources[0].quotes[0],quote);
});
