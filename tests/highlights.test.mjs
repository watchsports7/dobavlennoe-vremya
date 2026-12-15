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
