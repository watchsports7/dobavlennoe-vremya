import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createRewriter} from '../auto/rewrite.mjs';
import {createSourceReader,extractSourceText} from '../auto/source-text.mjs';
import {publicSourceSnapshot,saveSourceEvidence,readSourceEvidence} from '../auto/source-evidence.mjs';
import {validateCard} from '../auto/quality.mjs';
import {articlePage} from '../auto/build-pages.mjs';
import {previewRewrite} from '../auto/preview-rewrite.mjs';
import '../reading.js';

test('A promised list without names stops before drafting; a source-confirmed named answer survives the rewrite',async()=>{
 const source={title:'Клуб рассматривает двух кандидатов',text:'Кандидаты клуба — Иван Петров и Павел Иванов.'};
 const answer={available:true,question:'Каких кандидатов рассматривает клуб?',answer:'Клуб рассматривает Ивана Петрова и Павла Иванова.',evidence:source.text,reason:''};
 let asks=0;
 const make=planAnswer=>createRewriter({planAnswer,ask:async()=>{asks++;return {skip:false,type:'news',cat:'Новости',title:'Клуб рассматривает Петрова и Иванова',lede:answer.answer,body:[],background:[]};},verify:async()=>({supported:true,complete:true})});
 const blocked=await make(async()=>({available:false,reason:'Имена не указаны'}))(source);assert.equal(blocked.skip,true);assert.equal(asks,0);
 const ready=await make(async()=>answer)(source);assert.equal(ready.skip,false);assert.equal(ready.lede,answer.answer);assert.equal(asks,1);
});

test('A historical transfer in contract body must be separated before an approving fact-check can accept the draft',async()=>{
 const history='Иван Петров перешёл в клуб из «Севера» летом 2023 года.';
 const current='В этом сезоне Петров провёл 12 матчей.';
 const source={title:'Клуб продлил контракт с Иваном Петровым до 2030 года',date:'2026-12-17',text:'Клуб продлил контракт с Иваном Петровым до 2030 года. '+history+' '+current};
 const base={skip:false,type:'news',cat:'Новости',title:source.title,lede:'Клуб продлил контракт с Иваном Петровым до 2030 года.',body:[history,current],background:[]};
 assert.match(validateCard(base,source),/историю прежнего перехода/);
 let calls=0,checks=0;const notes=[];
 const rewrite=createRewriter({ask:async input=>{notes.push(input.note);return ++calls===1?structuredClone(base):{...base,body:[current],background:[history]};},verify:async()=>{checks++;return {supported:true,complete:true};}});
 const out=await rewrite(source);assert.equal(out.skip,false);assert.deepEqual(out.body,[current]);assert.deepEqual(out.background,[history]);assert.equal(calls,2);assert.equal(checks,1);assert.match(notes[1],/перенеси из body в background/);
 // A transfer in the actual event year is not automatically a historical one.
 assert.ok(!validateCard({...base,body:[history.replace('2023','2026')]},{...source,text:source.text+' 2026.'}).includes('историю прежнего перехода'));
});

test('An unrelated live league table in an injury draft cannot pass solely on model approval',async()=>{
 const table='Клуб занимает второе место в турнирной таблице с 40 очками.';
 const source={title:'Иван Петров получил травму колена',text:'Иван Петров получил растяжение связки колена. Обследование подтвердило травму. '+table};
 const base={skip:false,type:'injury',cat:'Травма',title:source.title,lede:'Иван Петров получил растяжение связки колена.',body:['Обследование подтвердило травму.'],background:[table]};
 assert.match(validateCard(base,source),/турнирную таблицу/);
 assert.match(validateCard({...base,body:[table],background:[]},source),/турнирную таблицу/);
 let checks=0;
 const rewrite=createRewriter({ask:async()=>structuredClone(base),verify:async()=>{checks++;return {supported:true,complete:true};}});
 const result=await rewrite(source);assert.equal(result.skip,true);assert.equal(checks,0);assert.match(result.reason,/турнирную таблицу/);
 const history='Ранее Петров восстанавливался после повреждения колена.';
 assert.equal(validateCard({...base,background:[history]},{...source,text:source.text+' '+history}),'');
 assert.equal(validateCard({...base,background:[]},source),'');
});

const item={title:'Зенит продлил контракт с Иваном Петровым до 2029 года',text:'Зенит продлил контракт с Иваном Петровым до 2029 года. Прежний договор истекал в 2027 году. Петров выступает за Зенит с 2024 года.',source:'Тест',link:'https://www.sport-express.ru/football/news/test-contract-12345/'};
const draft={skip:false,type:'news',cat:'Новости',league:'РПЛ',title:item.title,lede:'Иван Петров подписал новый контракт с Зенитом до 2029 года.',body:['Прежний договор истекал в 2027 году.'],background:['Петров выступает за Зенит с 2024 года.']};

test('Rewrite retains event details and verified background through rendering',async()=>{
 let verified;
 const rewrite=createRewriter({ask:async()=>structuredClone(draft),verify:async card=>{verified=card;return {supported:true,complete:true,issues:[]};}});
 const card=await rewrite(item,[]);assert.equal(card.skip,false);assert.equal(verified.background[0],draft.background[0]);
 const html=articlePage({...card,id:'rewrite-test'});assert.ok(html.indexOf(draft.body[0])<html.indexOf(draft.background[0]));
 assert.equal(validateCard(card,item),'');
});

test('An invented background year is rejected before the model fact-check and can be repaired',async()=>{
 let calls=0,checks=0;const notes=[];
 const rewrite=createRewriter({ask:async input=>{notes.push(input.note);return {...structuredClone(draft),background:++calls===1?['Петров выступает за клуб с 2001 года.']:draft.background};},verify:async()=>{checks++;return {supported:true,complete:true,issues:[]};}});
 const card=await rewrite(item);assert.equal(card.skip,false);assert.equal(calls,2);assert.equal(checks,1);assert.match(notes[1],/2001/);
});

test('Rejected drafts are available for diagnosis and never returned as publishable cards',async()=>{
 const attempts=[];let checks=0;
 const invalid={...structuredClone(draft),background:['Петров выступает за клуб с 2001 года.']};
 const rewrite=createRewriter({ask:async()=>structuredClone(invalid),verify:async()=>{checks++;return {supported:true,complete:true};},onAttempt:entry=>attempts.push(entry)});
 const card=await rewrite(item);
 assert.equal(card.skip,true);assert.equal(checks,0);assert.equal(attempts.length,2);
 assert.deepEqual(attempts.map(a=>a.attempt),[1,2]);assert.match(attempts[1].issue,/2001/);
 assert.deepEqual(attempts[1].draft,invalid);attempts[0].draft.title='Изменено';assert.equal(attempts[1].draft.title,draft.title);
 assert.equal(card.title,undefined);
});

test('A player record remains news even when the source also contains a match score',async()=>{
 const source={title:'Джексон первым с 2006 года оформил выездной хет-трик за Астон Виллу',text:'Николас Джексон забил три гола за Астон Виллу в гостевом матче с Ковентри (6:0). Последний такой хет-трик был в 2006 году.'};
 const card={skip:false,type:'news',cat:'Новости',title:'Джексон оформил первый с 2006 года выездной хет-трик за Астон Виллу',lede:'Николас Джексон забил три мяча за Астон Виллу во встрече с Ковентри (6:0).',body:[],background:[]};
 let checks=0;const rewrite=createRewriter({ask:async()=>structuredClone(card),verify:async()=>{checks++;return {supported:true,complete:true,issues:[]};}});
 const result=await rewrite(source);assert.equal(result.type,'news');assert.equal(result.match,undefined);assert.equal(checks,1);
});

test('A short source never forces invented context; clickbait and long headlines are rejected',async()=>{
 const rewrite=createRewriter({ask:async()=>({...structuredClone(draft),background:[]}),verify:async()=>({supported:true,complete:true,issues:[]})});
 assert.deepEqual((await rewrite(item)).background,[]);
 assert.match(validateCard({...draft,title:'Стало известно имя нового игрока'},item),/скрывает событие/);
 assert.match(validateCard({...draft,title:'А'.repeat(81)},item),/заголовок/);
 assert.match(validateCard({...draft,background:'не массив'},item),/бэкграунд/);
});

test('Historical valuation figures do not replace the current record or have to fill the lede',()=>{
 const source={title:'Петров установил рекорд стоимости в 250 млн евро',text:'Стоимость Петрова достигла 250 млн евро. Ранее его оценивали в 180 млн евро.'};
 const card={...draft,title:source.title,lede:'Рыночная оценка Петрова достигла 250 млн евро.',body:[],background:['Ранее Петрова оценивали в 180 млн евро.']};
 assert.equal(validateCard(card,source),'');
 assert.match(validateCard({...card,lede:'Петров стал самым дорогим игроком.',title:'Петров установил рекорд стоимости'},source),/сумма/);
});

test('Repeated lede and event details are not copied into the background',()=>{
 const sections=F90Reading.sections({...draft,body:[draft.lede,...draft.body],background:[draft.body[0],...draft.background]});
 assert.equal(sections.body.length,1);assert.equal(sections.background.length,1);
 assert.equal(F90Reading.details({...draft,body:[],background:draft.background}).length,1);
});

test('Sources use only article content, respecting robots and rejecting unrelated headings',async()=>{
 const html='<h1>'+item.title+'</h1><nav><p>Неверное меню</p></nav><div class="se-material-page__content"><p>'+item.text+'</p><aside>Другой клуб подписал игрока</aside></div>';
 assert.ok(extractSourceText(html,item).includes('2024'));assert.ok(!extractSourceText(html,item).includes('Неверное меню'));
 assert.equal(extractSourceText(html.replace(item.title,'Билеты на концерт'),item),'');
 assert.equal(extractSourceText('<meta property="article:published_time" content="2020-01-01">'+html,{...item,date:'2026-12-16'}),'');
 const calls=[];
 const reader=createSourceReader({fetchImpl:async url=>{calls.push(url);return url.endsWith('robots.txt')?new Response('User-agent: *\nAllow: /'):new Response(html,{headers:{'content-type':'text/html'}});}});
 const read=await reader({...item,text:'Клуб продлил договор.'});assert.equal(read.sourceProof.kind,'article');assert.ok(read.text.includes('2024'));
 await reader({...item,text:'Клуб продлил договор.'});assert.equal(calls.length,2);
 const denied=[];const blocked=createSourceReader({fetchImpl:async url=>{denied.push(url);return new Response('User-agent: *\nDisallow: /');}});
 assert.equal((await blocked(item)).sourceProof.kind,'feed');assert.equal(denied.length,1);
 await blocked({...item,link:'https://127.0.0.1/private'});assert.equal(denied.length,1);
});

test('Preview reads the article, drafts and fact-checks the background without mutating the publication',async()=>{
 const article={id:'existing',title:item.title,lede:'Короткая карточка',rubric:'Россия',src:{name:item.source,url:item.link},sourceSnapshot:{title:item.title,text:'Клуб продлил договор.'}},before=JSON.stringify(article),requests=[];
 const fetchImpl=async(url,options)=>{
  if(url.endsWith('robots.txt'))return new Response('User-agent: *\nAllow: /');
  if(url.includes('sport-express.ru'))return new Response('<h1>'+item.title+'</h1><div class="se-material-page__content"><p>'+item.text+'</p></div>',{headers:{'content-type':'text/html'}});
  requests.push(JSON.parse(options.body));return Response.json({stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify(requests.length===1?draft:{supported:true,complete:true,issues:[]})}]});
 };
 const result=await previewRewrite(article,{provider:'anthropic',model:'test-only'},{apiKey:'test-only',fetchImpl});
 assert.equal(result.sourceKind,'article');assert.equal(result.card.background[0],draft.background[0]);assert.equal(JSON.stringify(article),before);
 const verification=JSON.parse(requests[1].messages[0].content);assert.ok(verification.source.text.includes('2024'));assert.deepEqual(verification.card.background,draft.background);
});

test('Unavailable or oversized articles fall back to the supplied facts, without bypasses',async()=>{
 let count=0;
 const reader=createSourceReader({fetchImpl:async url=>{count++;return url.endsWith('robots.txt')?new Response('User-agent: *\nAllow: /'):new Response('blocked',{status:403});}});
 const read=await reader(item);assert.equal(read.text,item.text);assert.equal(read.sourceProof.kind,'feed');assert.equal(count,2);
 const huge=createSourceReader({fetchImpl:async url=>url.endsWith('robots.txt')?new Response('User-agent: *\nAllow: /'):new Response('too big',{headers:{'content-type':'text/html','content-length':'9999999'}})});
 assert.equal((await huge(item)).text,item.text);
});

test('Source evidence is separate from the short public snapshot and detects tampering',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'f90-source-evidence-'));
 try{
  const original={...item,text:item.text+' '.repeat(10)+'Проверенные подробности. '.repeat(100),feedText:'Короткий RSS-анонс.'};
  const proof=saveSourceEvidence('test',original,dir);assert.equal(readSourceEvidence('test',proof,dir).text,original.text);
  assert.equal(publicSourceSnapshot(original).text,'Короткий RSS-анонс.');assert.equal(publicSourceSnapshot(original).text.includes('подробности'),false);
  const record=JSON.parse(fs.readFileSync(path.join(dir,'test.json'),'utf8'));record.text='Подмена';fs.writeFileSync(path.join(dir,'test.json'),JSON.stringify(record));
  assert.equal(readSourceEvidence('test',proof,dir),null);assert.throws(()=>saveSourceEvidence('../outside',item,dir),/ID/);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
