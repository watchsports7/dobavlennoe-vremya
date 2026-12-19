import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const c={};vm.runInNewContext(fs.readFileSync(new URL('../highlights.js',import.meta.url),'utf8'),c);
test('Only explicitly selected, unexpired news enter the editorial selection',()=>{
 const now=Date.parse('2026-12-15T12:00:00Z'),future='2026-12-16T12:00:00Z';
 assert.equal(c.F90Highlights.active({featured:true,featuredUntil:future},now),true);
 for(const a of [{featured:false,featuredUntil:future},{featured:true},{featured:true,featuredUntil:'invalid'},{featured:true,featuredUntil:'2026-12-14T12:00:00Z'}])assert.equal(c.F90Highlights.active(a,now),false);
});

const selection=(items,now)=>JSON.parse(JSON.stringify(c.F90Highlights.selection(items,now)));
const now=Date.parse('2026-12-20T00:00:00Z');
const story=(id,added='2026-12-19T22:00:00Z',extra={})=>({id,title:'Новость '+id,lede:'Событие команды '+id,type:'news',added,...extra});
test('Main tab falls back to at most seven news of the latest Moscow day without relabelling them as editorial choices',()=>{
 const articles=Array.from({length:10},(_,i)=>story(String(i),new Date(now-i*60000).toISOString()));
 const before=JSON.stringify(articles),result=selection(articles,now);
 assert.equal(result.editorial,false);assert.equal(result.items.length,7);assert.deepEqual(result.items.map(a=>a.id),['0','1','2','3','4','5','6']);assert.equal(JSON.stringify(articles),before);
 assert.deepEqual(selection([story('same-day','2026-12-19T21:30:00Z'),story('previous-day','2026-12-19T20:59:00Z')],now).items.map(a=>a.id),['same-day']);
});
test('Manual choices retain priority, expired choices become ordinary news, and fallback never exposes drafts or future stories',()=>{
 const manual=story('selected','2026-12-18T12:00:00Z',{featured:true,featuredUntil:'2026-12-21T00:00:00Z'});
 assert.deepEqual(selection([story('new'),manual],now),{editorial:true,items:[manual]});
 const expired={...manual,featuredUntil:'2026-12-19T00:00:00Z'},latest=story('latest');
 assert.deepEqual(selection([expired,latest,story('draft',undefined,{publicationStatus:'review'}),story('superseded',undefined,{supersededBy:'latest'}),story('future','2026-12-21T00:00:00Z'),story('video',undefined,{type:'telegram'}),story('table',undefined,{type:'table'}),story('invalid','invalid'),{...latest,id:'zz-copy'}],now),{editorial:false,items:[latest]});
 assert.deepEqual(selection([],now),{editorial:false,items:[]});
});
test('Automatic Main selection uses existing editorial priorities within the latest publication day',()=>{
 const recent=Array.from({length:9},(_,i)=>story('recent-'+i,new Date(now-i*60000).toISOString()));
 const important=story('important','2026-12-19T21:00:00Z',{editorialPriority:{importance:3,score:100}});
 const old=story('old','2026-12-18T12:00:00Z',{editorialPriority:{importance:3,score:100}});
 const result=selection([...recent,old,important],now);assert.equal(result.items[0].id,'important');assert.equal(result.items.length,7);assert.ok(!result.items.some(a=>a.id==='old'));
});
