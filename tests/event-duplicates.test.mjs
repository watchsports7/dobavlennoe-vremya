import test from 'node:test';
import assert from 'node:assert/strict';
import {duplicateOf} from '../auto/quality.mjs';
test('Different spellings of Alexander-Arnold do not create two cards',()=>{
 const old={type:'news',title:'Александер-Арнолд может покинуть «Реал»'};
 assert.equal(duplicateOf({type:'news',title:'Александер-Арнольд может покинуть «Реал»'},[old]),old);
});
test('New numerical detail, a new date or a different event is not discarded',()=>{
 const old={type:'news',title:'Петров продлил контракт с клубом',lede:'Договор подписан.',added:'2026-12-01T12:00:00Z'};
 assert.equal(duplicateOf({...old,lede:'Договор до 2029 года.'},[old]),null);
 assert.equal(duplicateOf({...old,added:'2026-12-15T12:00:00Z'},[old]),null);
 assert.equal(duplicateOf({type:'injury',title:'Петров получил травму'},[old]),null);
});
