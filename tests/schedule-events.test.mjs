import test from 'node:test';import assert from 'node:assert/strict';
import {scheduleEventOf,consolidateSchedules} from '../auto/schedule-events.mjs';
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import vm from 'node:vm';
import {buildPages} from '../auto/build-pages.mjs';
const old={id:'old',type:'news',rubric:'Англия',league:'АПЛ',title:'Расписание матчей 16-го тура АПЛ',lede:'Матчи пройдут с 19 по 21 декабря.',body:['Клуб «Север» сыграет с «Маяком».'],sourcePublished:'2026-12-18T08:00:00Z',added:'2026-12-18T09:00:00Z'};
test('A renamed round announcement with new fixture names and times is the same schedule; genuine other events remain separate',()=>{
 const update={...old,id:'new',title:'16-й тур английской Премьер-лиги стартует 19 декабря',body:['Клуб «Юг» встретится с «Востоком» в 19:00 МСК.'],sourcePublished:'2026-12-19T08:00:00Z'};
 assert.equal(scheduleEventOf(update,[old]),old);
 for(const changes of [{title:'Расписание матчей 17-го тура АПЛ'},{league:'РПЛ',rubric:'Россия',title:'Расписание матчей 16-го тура РПЛ'},{title:'Матч «Севера» и «Маяка» в 16-м туре АПЛ'},{title:'Изменения в расписании 16-го тура АПЛ'},{title:'Расписание матчей 16-го тура женского чемпионата'},{title:'Расписание матчей 16-го тура АПЛ сезона-2027/28',lede:'Сезон 2027/28.',sourcePublished:'2027-12-19'},{sourcePublished:'2026-12-23T12:00:00Z'}])assert.equal(scheduleEventOf({...update,...changes},[old]),null,JSON.stringify(changes));
 assert.equal(scheduleEventOf(update,[{...old,supersededBy:'another'}]),null);
 assert.equal(scheduleEventOf({...update,title:'Расписание матчей 16-го тура Чемпионшипа',league:'Англия',lede:'Матчи пройдут в выходные.'},[old]),null);
 assert.equal(scheduleEventOf({...update,sourcePublished:'invalid',added:'invalid'},[old]),null);
});
test('Manual publication keeps the fullest existing schedule and original dates, preserves legacy records and is idempotent',()=>{
 const full={...old,id:'full',title:'Расписание матчей 16-го тура английской Премьер-лиги',body:['«Север» — «Маяк», «Юг» — «Восток». Матчи пройдут в разные дни. Время начала указано по Москве.'],added:'2026-12-19T12:00:00Z'};
 const other={...old,id:'other',title:'Расписание матчей 17-го тура АПЛ'},items=[old,full,other],before=JSON.stringify(items),result=consolidateSchedules(items);
 assert.equal(result[0].supersededBy,'full');assert.equal(result[0].added,old.added);assert.deepEqual(result[1],full);assert.equal(result[2].supersededBy,undefined);assert.equal(JSON.stringify(items),before);assert.deepEqual(consolidateSchedules(result),result);
});
test('A rebuilt schedule keeps every old URL but removes duplicate versions from the public archive and sitemap',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-schedule-pages-'));
 try{
  const full={...old,id:'full',title:'Расписание матчей 16-го тура английской Премьер-лиги',body:['«Север» — «Маяк», «Юг» — «Восток». Время начала матчей подтверждено организатором.']};
  fs.mkdirSync(path.join(root,'auto'));fs.writeFileSync(path.join(root,'articles.js'),'window.SITE={demo:false};window.ARTICLES='+JSON.stringify([old,full])+';');
  buildPages(root);
  const context={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'articles.js'),'utf8'),context);assert.equal(context.window.ARTICLES.find(a=>a.id==='old').supersededBy,'full');
  const registry=JSON.parse(fs.readFileSync(path.join(root,'auto/article-urls.json'),'utf8'));
  const legacy=fs.readFileSync(path.join(root,'news',registry.old+'.html'),'utf8');assert.ok(legacy.includes('rel="canonical" href="https://90plus.ru/news/'+registry.full+'.html"'));
  const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');assert.ok(!sitemap.includes('/news/'+registry.old+'.html'));assert.ok(sitemap.includes('/news/'+registry.full+'.html'));
  const archive=fs.readFileSync(path.join(root,'news/index.html'),'utf8');assert.ok(!archive.includes('href="news/'+registry.old+'.html"'));
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
