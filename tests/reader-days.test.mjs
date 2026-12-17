import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const context={Date,localStorage:{getItem(){return null;},setItem(){}}};vm.runInNewContext(fs.readFileSync(new URL('../reader.js',import.meta.url),'utf8'),context);const reader=context.F90Reader;
test('Daily feed switches at Moscow midnight and uses site publication date rather than source age',()=>{
 const before=Date.parse('2026-12-16T20:59:59Z'),after=before+1000;
 const cards=[{id:'old',added:'2026-12-15T21:10:00Z'},{id:'today',added:'2026-12-16T20:59:58Z',sourcePublished:'2026-12-15T10:00:00Z'},{id:'next',added:'2026-12-16T21:00:00Z'},{id:'unknown'},{id:'fallback',added:'invalid',sourcePublished:'2026-12-16T18:00:00Z'}];
 assert.deepEqual(Array.from(reader.dayItems(cards,'today',before),a=>a.id),['old','today','fallback']);
 assert.deepEqual(Array.from(reader.dayItems(cards,'today',after),a=>a.id),['next']);
 assert.deepEqual(Array.from(reader.dayItems(cards,'yesterday',after),a=>a.id),['old','today','fallback']);
 assert.equal(reader.nextDay(before),after);assert.equal(reader.nextDay(after),after+86400000);
 assert.equal(reader.dayItems(cards,'archive',after),cards);
});
