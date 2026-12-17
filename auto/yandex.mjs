import {randomUUID} from 'node:crypto';
import {accessFailure} from './api-errors.mjs';
// Adapt Yandex's native completion API to the model response used by the editor.
export function modelProvider(config, {fetchImpl=fetch, apiKey}={}) {
 const provider=process.env.AI_PROVIDER||config.provider||'anthropic';
 if(!['anthropic','yandex'].includes(provider))throw Error('Неизвестный AI_PROVIDER');
 if(provider==='anthropic')return {fetchImpl,apiKey:apiKey??process.env.ANTHROPIC_API_KEY};
 const key=apiKey??process.env.YANDEX_API_KEY;
 const folder=process.env.YANDEX_FOLDER_ID||config.yandex?.folderId;
 const model=process.env.YANDEX_MODEL||config.yandex?.model||'yandexgpt/latest';
 return {apiKey:key,fetchImpl:async(_url,options)=>{
  if(!key)throw Error('Нет YANDEX_API_KEY');
  if(!/^[a-z0-9]+$/.test(folder||''))throw Error('Нет корректного YANDEX_FOLDER_ID');
  const input=JSON.parse(options.body);
  const body={modelUri:`gpt://${folder}/${model}`,completionOptions:{stream:false,temperature:0.1,maxTokens:String(input.max_tokens)},messages:[{role:'system',text:input.system},...input.messages.map(m=>({role:m.role,text:m.content}))]};
  if(input.output_config)body.jsonSchema={schema:input.output_config.format.schema};
  else body.jsonObject=true;
  const requestId=randomUUID();
  const response=await fetchImpl('https://ai.api.cloud.yandex.net/foundationModels/v1/completion',{method:'POST',headers:{'content-type':'application/json',authorization:'Api-Key '+key,'x-folder-id':folder,'x-client-request-id':requestId},body:JSON.stringify(body),signal:options.signal});
  if(!response.ok){
   // Read locally to classify, but never expose the raw error body.
   let text='';try{text=(await response.text()).slice(0,32768);}catch{}
   const diagnostic=accessFailure(response.status,text);
   const headers={'x-f90-api-category':diagnostic.category,'x-f90-client-request-id':requestId};
   if(response.status===400&&/jsonSchema|schema|unsupported/i.test(text))return new Response('unsupported schema',{status:400,headers});
   return new Response('Yandex API error',{status:response.status,headers});
  }
  const data=await response.json(),result=data.result,alternative=result?.alternatives?.[0];
  if(!alternative)throw Error('Яндекс вернул пустой ответ');
  const status=alternative.status;
  const stop=status==='ALTERNATIVE_STATUS_FINAL'?'end_turn':status==='ALTERNATIVE_STATUS_TRUNCATED_FINAL'?'max_tokens':status==='ALTERNATIVE_STATUS_CONTENT_FILTER'?'refusal':null;
  if(!stop)throw Error('Незавершённый ответ Яндекса');
  return Response.json({stop_reason:stop,content:[{type:'text',text:alternative.message?.text||''}],usage:{input_tokens:Number(result.usage?.inputTextTokens||0),output_tokens:Number(result.usage?.completionTokens||0)}});
 }};
}
