import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source=fs.readFileSync(new URL('../site-counter.js',import.meta.url),'utf8');
async function check({marker=null,tools=null,status=401,origin='https://90plus.ru',storageFails=false}={}){
 let requests=0,mounted=0;const handlers={};
 vm.runInNewContext(source,{
  location:{origin},localStorage:{getItem(key){if(storageFails)throw Error('blocked');return key==='f90-analytics-excluded'?marker:tools;}},
  document:{querySelector(){return {};},hidden:false,addEventListener(name,fn){handlers[name]=fn;},createElement(){mounted++;throw Error('Private UI must not be created');}},
  window:{addEventListener(name,fn){handlers[name]=fn;}},setInterval(){},Date,
  fetch:async(url,options)=>{requests++;assert.equal(url,'/api/analytics?period=today');assert.equal(options.credentials,'same-origin');assert.equal(options.cache,'no-store');return {status,ok:false};}
 });
 await new Promise(setImmediate);return {requests,mounted};
}
test('Public readers and blocked storage never request or mount the private site counter',async()=>{
 for(const options of [{},{storageFails:true},{origin:'http://localhost:5180',marker:'1'}])assert.deepEqual(await check(options),{requests:0,mounted:0});
});
test('An owner marker never substitutes for authentication: denied requests create no widget',async()=>{
 for(const status of [401,403,500])assert.deepEqual(await check({marker:'1',status}),{requests:1,mounted:0});
 assert.deepEqual(await check({tools:'off',status:401}),{requests:1,mounted:0});
});
