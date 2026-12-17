import test from 'node:test';
import assert from 'node:assert/strict';
import {accessFailure,checkModelAccess} from '../auto/model-access.mjs';
import {createCardModel} from '../auto/model.mjs';

test('Access diagnostics classify failures without exposing service bodies, credentials or echoed text',()=>{
 for(const [status,message,category] of [[403,'Billing account is inactive','billing'],[403,'API key expired','credentials'],[403,'Insufficient scope','scope'],[403,'Permission denied','permissions'],[403,'Request not allowed','access-denied'],[429,'Too many requests','rate-limit'],[503,'Unavailable','service']]){
  const result=accessFailure(status,JSON.stringify({error:{message:message+' private-secret private-article'}}));
  assert.equal(result.category,category);assert.ok(!JSON.stringify(result).includes('private-'));
 }
});

test('A successful preflight does not hide a later 403; real requests retain safe diagnostics and a support ID',async()=>{
 const names=['AI_PROVIDER','YANDEX_API_KEY','YANDEX_FOLDER_ID'],saved=names.map(k=>process.env[k]);
 try{
  Object.assign(process.env,{AI_PROVIDER:'yandex',YANDEX_API_KEY:'secret-not-to-print',YANDEX_FOLDER_ID:'b1gtest'});
  let calls=0,lastRequestId;
  const fetchImpl=async(_url,options)=>{
   lastRequestId=options.headers['x-client-request-id'];
   if(++calls===1)return Response.json({result:{alternatives:[{status:'ALTERNATIVE_STATUS_FINAL',message:{text:'{"ok":true}'}}],usage:{}}});
   return Response.json({error:{message:'scope denied secret-not-to-print private-article'}},{status:403});
  };
  assert.equal((await checkModelAccess({}, {fetchImpl})).ok,true);
  const ask=createCardModel({},'Test',{fetchImpl});
  await assert.rejects(()=>ask({title:'A synthetic event',text:'Fictional facts'},[]),e=>{
   assert.equal(e.http,403);assert.equal(e.apiCategory,'scope');assert.equal(e.clientRequestId,lastRequestId);assert.match(e.message,/API 403/);
   assert.ok(!JSON.stringify(e).includes('secret-not-to-print'));assert.ok(!e.message.includes('private-article'));return true;
  });
  assert.equal(calls,2);
  assert.equal(accessFailure(403,'<!DOCTYPE html><html>Forbidden secret-not-to-print</html>').category,'gateway');
 }finally{names.forEach((k,i)=>{if(saved[i]===undefined)delete process.env[k];else process.env[k]=saved[i];});}
});

test('Access check uses the effective Yandex provider and one tiny request; denial is not a passed rewrite',async()=>{
 const names=['AI_PROVIDER','YANDEX_API_KEY','YANDEX_FOLDER_ID'],saved=names.map(k=>process.env[k]);
 try{
  Object.assign(process.env,{AI_PROVIDER:'yandex',YANDEX_API_KEY:'private-test-key',YANDEX_FOLDER_ID:'b1gtest'});
  let calls=0;
  const denied=await checkModelAccess({model:'anthropic-config'}, {fetchImpl:async(url,options)=>{
   calls++;assert.equal(url,'https://ai.api.cloud.yandex.net/foundationModels/v1/completion');assert.equal(options.headers.authorization,'Api-Key private-test-key');
   const body=JSON.parse(options.body);assert.equal(body.completionOptions.maxTokens,'64');assert.equal(body.modelUri,'gpt://b1gtest/yandexgpt/latest');
   return Response.json({message:'Billing account inactive private-test-key'},{status:403});
  }});
  assert.equal(calls,1);assert.equal(denied.ok,false);assert.equal(denied.category,'billing');assert.equal(denied.provider,'yandex');assert.ok(!JSON.stringify(denied).includes('private-test-key'));
  const ok=await checkModelAccess({}, {fetchImpl:async()=>Response.json({result:{alternatives:[{status:'ALTERNATIVE_STATUS_FINAL',message:{text:'{"ok":true}'}}],usage:{}}})});assert.equal(ok.ok,true);
  delete process.env.YANDEX_API_KEY;
  const missing=await checkModelAccess({}, {fetchImpl:async()=>{throw Error('must not call');}});assert.equal(missing.category,'configuration');
 }finally{names.forEach((k,i)=>{if(saved[i]===undefined)delete process.env[k];else process.env[k]=saved[i];});}
});
