import test from 'node:test';
import assert from 'node:assert/strict';
import {modelProvider} from '../auto/yandex.mjs';
import {createCardModel,createFactVerifier,createEvidenceSelector} from '../auto/model.mjs';
const config={provider:'yandex',yandex:{folderId:'b1gtest',model:'yandexgpt/latest'}};
function response(value,status='ALTERNATIVE_STATUS_FINAL'){
 return Response.json({result:{alternatives:[{status,message:{text:JSON.stringify(value)}}],usage:{inputTextTokens:'12',completionTokens:'7'}}});
}
test('Yandex: drafting and fact checking use native API, schema and token accounting',async()=>{
 const requests=[],usage=[];
 const fetchImpl=async(url,options)=>{requests.push({url,...options,body:JSON.parse(options.body)});return response(requests.length===1?{skip:true,reason:'мнение'}:{supported:false,complete:true,issues:['нет факта']});};
 const options={apiKey:'test-only',fetchImpl,onUsage:u=>usage.push(u)};
 const ask=createCardModel(config,'system',options);
 assert.equal((await ask({source:'test',title:'title',text:'text'},[])).skip,true);
 const verify=createFactVerifier(config,options);
 assert.equal((await verify({title:'draft'},{title:'source'})).supported,false);
 assert.equal(requests[0].url,'https://ai.api.cloud.yandex.net/foundationModels/v1/completion');
 assert.equal(requests[0].body.modelUri,'gpt://b1gtest/yandexgpt/latest');
 assert.equal(requests[0].headers.authorization,'Api-Key test-only');
 assert.equal(requests[0].body.messages[0].text,'system');
 assert.ok(requests[1].body.jsonSchema.schema.properties.supported);
 assert.equal(usage[0].inputTokens,12);assert.equal(usage[1].outputTokens,7);
});
test('Yandex: supplemental source comparison uses the existing provider and fails closed on filtering',async()=>{
 let request;
 const select=createEvidenceSelector(config,{apiKey:'test-only',fetchImpl:async(_url,options)=>{request=JSON.parse(options.body);return response({sameEvent:true,conflict:false,issues:[],quotes:['Подтверждённый фрагмент статьи.']});}});
 const result=await select({title:'Первичный заголовок',text:'Первичная статья'},{title:'Другая статья',text:'Подтверждённый фрагмент статьи.'});
 assert.equal(result.sameEvent,true);assert.equal(request.jsonSchema.schema.properties.conflict.type,'boolean');assert.equal(JSON.parse(request.messages[1].text).candidate.text,result.quotes[0]);
 const blocked=createEvidenceSelector(config,{apiKey:'test-only',fetchImpl:async()=>response({},'ALTERNATIVE_STATUS_CONTENT_FILTER')});
 await assert.rejects(()=>blocked({},{}),/не завершена/);
});

test('Yandex: truncated response is retried; filtered fact-check fails closed',async()=>{
 let calls=0;
 const ask=createCardModel(config,'system',{apiKey:'test-only',fetchImpl:async()=>response({skip:true,reason:'skip'},++calls===1?'ALTERNATIVE_STATUS_TRUNCATED_FINAL':'ALTERNATIVE_STATUS_FINAL')});
 assert.equal((await ask({title:'test'},[])).skip,true);assert.equal(calls,2);
 const verify=createFactVerifier(config,{apiKey:'test-only',fetchImpl:async()=>response({},'ALTERNATIVE_STATUS_CONTENT_FILTER')});
 await assert.rejects(()=>verify({},{}),/не завершён/);
});
test('Yandex: access failure remains an error without exposing key',async()=>{
 const adapter=modelProvider(config,{apiKey:'secret-test',fetchImpl:async()=>new Response('private details',{status:403})});
 const r=await adapter.fetchImpl('',{body:JSON.stringify({max_tokens:10,system:'s',messages:[]})});
 assert.equal(r.status,403);assert.equal(await r.text(),'Yandex API error');
});
