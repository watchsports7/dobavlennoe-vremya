import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {holdPublication} from '../auto/hold-publication.mjs';import {buildPages} from '../auto/build-pages.mjs';import {readArchive} from '../auto/article-archive.mjs';import {readEditorialQueue} from '../auto/editorial-queue.mjs';import {editorialSelection} from '../auto/news-selection.mjs';import {controlCases,runRewriteControl} from '../auto/rewrite-control.mjs';
const sample={id:'review-sample',type:'news',rubric:'Россия',cat:'Новости',title:'Игроку назначено отстранение за нарушение антидопинговых правил',lede:'Сообщение требует проверки первичного решения.',body:['Дополнительные сведения ещё не подтверждены.'],src:{name:'Тест',url:'https://www.soccer.ru/news/123'},added:'2026-12-17T04:00:00Z'};
test('Sensitive allegations wait for review even when a model gives them the highest score',()=>{
 const item={title:sample.title,text:sample.lede,primary:true},rating={id:'n0',importance:3,novelty:2,usefulness:2,event:'decision',action:'publish',reason:'Важное решение'};
 const row=editorialSelection([item],[rating],{reviewSensitive:true})[0];assert.equal(row.assessment.action,'review');assert.match(row.assessment.reason,/Чувствительное/);
 const regular=editorialSelection([{title:'Игрок пропустит матч из-за перебора жёлтых карточек',text:'Дисквалификация на один матч.'}],[rating],{reviewSensitive:true})[0];assert.equal(regular.assessment.action,'publish');
});
test('A withdrawal preserves a review draft and stable URLs while removing claims from every public archive',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-hold-'));
 try{
  fs.writeFileSync(path.join(root,'articles.js'),'window.SITE={demo:false};window.ARTICLES='+JSON.stringify([sample])+';');buildPages(root);
  const slug=JSON.parse(fs.readFileSync(path.join(root,'auto/article-urls.json'),'utf8'))[sample.id];assert.ok(fs.existsSync(path.join(root,'digest/2026-12-17.html')));
  holdPublication(root,sample.id,'Нужна сверка решения',Date.parse('2026-12-17T05:00:00Z'));buildPages(root);
  assert.ok(!fs.readFileSync(path.join(root,'articles.js'),'utf8').includes(sample.id));assert.equal(readArchive(root)[0].publicationStatus,'review');
  const queue=readEditorialQueue(root);assert.equal(queue.length,1);assert.equal(queue[0].draft.id,sample.id);assert.equal(queue[0].draft.publicationStatus,undefined);
  for(const name of [sample.id,slug]){const html=fs.readFileSync(path.join(root,'news',name+'.html'),'utf8');assert.ok(html.includes('noindex, follow'));assert.ok(!html.includes(sample.title));assert.ok(!html.includes(sample.lede));}
  for(const name of ['news/index.html','sections/russia.html','sitemap.xml','digest/index.html'])assert.ok(!fs.readFileSync(path.join(root,name),'utf8').includes(sample.title));
  assert.ok(!fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').includes('/news/'+slug+'.html'));assert.ok(!fs.existsSync(path.join(root,'digest/2026-12-17.html')));
  holdPublication(root,sample.id,'Повторная проверка');assert.equal(readEditorialQueue(root).length,1);
  const approved={...queue[0].draft,origin:'manual'};delete approved.editorialReviewId;fs.writeFileSync(path.join(root,'articles.js'),'window.ARTICLES='+JSON.stringify([approved])+';');buildPages(root);
  assert.ok(fs.readFileSync(path.join(root,'news',slug+'.html'),'utf8').includes(sample.title));assert.equal(readArchive(root)[0].publicationStatus,undefined);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
test('Control selects varied cases, preserves publication files and distinguishes blocked, review and API errors',async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-rewrite-control-'));
 try{
  const articles=[sample,{...sample,id:'ranking',title:'Топ-10 самых дорогих российских футболистов'},{...sample,id:'contract',title:'Зенит продлил контракт с Иваном Петровым'},{...sample,id:'injury',title:'Иван Петров получил травму колена'},{...sample,id:'quote',title:'Иванов объяснил причину замены'}];
  assert.equal(controlCases(articles).length,5);assert.throws(()=>controlCases(articles,6),/от 1 до 5/);
  fs.mkdirSync(path.join(root,'auto'));fs.writeFileSync(path.join(root,'articles.js'),'window.ARTICLES='+JSON.stringify(articles)+';');fs.writeFileSync(path.join(root,'auto/config.json'),'{}');
  const before=fs.readFileSync(path.join(root,'articles.js'),'utf8');
  const report=await runRewriteControl(root,{researchCandidates:[],preview:async a=>{if(a.id==='injury')throw Error('API unavailable');return {sourceKind:'article',card:a.id==='ranking'?{skip:true,reason:'Нет списка'}:{...a,skip:false,background:[]},sources:[],attempts:[]};}});
  assert.equal(report.publicationUnchanged,true);assert.equal(report.results.length,5);assert.equal(report.results.find(r=>r.id===sample.id).status,'review');assert.equal(report.results.find(r=>r.id==='ranking').status,'blocked');assert.equal(report.results.find(r=>r.id==='injury').status,'error');assert.equal(fs.readFileSync(path.join(root,'articles.js'),'utf8'),before);assert.ok(!fs.existsSync(path.join(root,'auto/editorial-queue.json')));
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
