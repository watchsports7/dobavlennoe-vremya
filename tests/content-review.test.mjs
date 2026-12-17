import test from 'node:test';import assert from 'node:assert/strict';
import {reviewContent} from '../auto/content-review.mjs';
const article={id:'article',origin:'auto',type:'news',cat:'Новости',title:'Клуб назначил тренера',lede:'Иван Петров стал тренером клуба.',body:[],src:{name:'Источник',url:'https://example.org/news'},sourceProof:{hash:'stored'}};
test('Unavailable private evidence is a check limitation, not a proven content error',()=>{
 const [row]=reviewContent([article],{readEvidence:()=>null});assert.deepEqual(row.issues,[]);assert.equal(row.warnings.length,1);assert.equal(row.evidenceStatus,'unavailable');
 const [checked]=reviewContent([{...article,lede:'Тренер подписал договор до 2029 года.'}],{readEvidence:()=>({title:article.title,text:article.lede})});
 assert.equal(checked.evidenceStatus,'available');assert.ok(checked.issues.some(s=>s.includes('2029')));
});
test('Superseded pages leave the active audit and suppressed restatements are reported separately',()=>{
 const old={...article,id:'old',supersededBy:'article',src:null,sourceProof:undefined};
 const [retired,active]=reviewContent([old,{...article,body:[article.lede]}],{readEvidence:()=>null});
 assert.equal(retired.supersededBy,'article');assert.deepEqual(retired.issues,[]);assert.deepEqual(retired.warnings,[]);
 assert.deepEqual(active.issues,[]);assert.ok(active.warnings.some(s=>s.includes('скрыт')));
});

test('Visible structure is audited even when the private evidence is unavailable; held pages stay outside active findings',()=>{
 const misplaced={...article,title:'Клуб продлил контракт с Иваном Петровым до 2030 года',sourcePublished:'2026-12-17',body:['Иван Петров перешёл в клуб летом 2023 года.']};
 const [row,held]=reviewContent([misplaced,{...misplaced,id:'held',publicationStatus:'review'}],{readEvidence:()=>null});
 assert.ok(row.issues.some(s=>s.includes('историю прежнего перехода')));assert.equal(row.evidenceStatus,'unavailable');assert.deepEqual(held.issues,[]);
});
