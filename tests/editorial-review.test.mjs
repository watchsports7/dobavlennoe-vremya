import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewSummary} from '../auto/editorial-review.mjs';
const draft={id:'contract-new',type:'news',cat:'Новости',rubric:'Россия',title:'«Север» продлил контракт с Иваном Петровым до 2030 года',lede:'«Север» продлил договор с Иваном Петровым.',sourcePublished:'2026-12-17T10:00:00Z',body:[],background:[]};
const entry={id:'qtest',kind:'news',reason:'Проверьте условия контракта',draft};

test('Queue guidance separates reasons without turning source availability or a score into proof',()=>{
 assert.equal(reviewSummary({...entry,draft:{...draft,title:'Игрок дисквалифицирован за допинг'}}).category,'sensitive');
 assert.equal(reviewSummary({...entry,reason:'Источники расходятся: срок договора разный'}).category,'conflict');
 assert.equal(reviewSummary({...entry,kind:'video'}).category,'video');
 assert.equal(reviewSummary({...entry,draft:{...draft,lede:''}}).category,'incomplete');
 const feed=reviewSummary({...entry,draft:{...draft,sourceProof:{kind:'feed'}}});assert.match(feed.evidence,/Основной источник получен как анонс/);assert.equal(feed.category,'other');
 assert.match(reviewSummary({...entry,draft:{...draft,sourceProof:{kind:'article'}}}).evidence,/Зафиксировано чтение/);
});

test('Possible existing publications are suggestions only; held stories are excluded and queue data stays intact',()=>{
 const old={...draft,id:'published-contract',title:'«Север» продлил контракт с Иваном Петровым до 2029 года',sourcePublished:'2026-12-17T09:00:00Z'};
 const before=JSON.stringify(entry),published=[old,{...draft,publicationStatus:'review'}];
 const summary=reviewSummary(entry,published,new Set([old.id]));
 assert.equal(summary.related[0].id,old.id);assert.equal(summary.related[0].exact,false);assert.equal(summary.related[0].inFeed,true);assert.equal(summary.related[0].url,'/news/published-contract.html');
 assert.equal(summary.related.length,1);assert.equal(JSON.stringify(entry),before);assert.equal(published[0].title,old.title);
 const archived=reviewSummary(entry,[old]);assert.equal(archived.related[0].inFeed,false);
 assert.deepEqual(reviewSummary({...entry,kind:'video'},[old]).related,[]);
 const exact=reviewSummary({...entry,draft:old},[old],new Set([old.id]));assert.equal(exact.related[0].exact,true);
});
