import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source=fs.readFileSync(new URL('../login.js',import.meta.url),'utf8');
async function login(ok){
 const handlers={},values=new Map(),elements=new Map();let target;
 for(const id of ['login-form','login-submit','login-status','password-visibility','login-user','login-password'])elements.set(id,{value:id==='login-user'?'admin':'example-only',addEventListener(event,fn){handlers[id+':'+event]=fn;},focus(){}});
 vm.runInNewContext(source,{
  document:{getElementById:id=>elements.get(id)},
  location:{hash:'',search:'',origin:'https://90plus.ru',replace(url){target=url;}},
  fetch:async()=>({ok,status:ok?200:401,json:async()=>({incident:'test'})}),
  localStorage:{setItem:(key,value)=>values.set(key,value)},URL,URLSearchParams
 });
 await handlers['login-form:submit']({preventDefault(){}});
 return {values,target};
}
test('Only successful editor login excludes this browser before leaving the login page',async()=>{
 const denied=await login(false);assert.equal(denied.values.size,0);assert.equal(denied.target,undefined);
 const allowed=await login(true);assert.equal(allowed.values.get('f90-analytics-excluded'),'1');assert.equal(allowed.target,'https://90plus.ru/admin/');
});
