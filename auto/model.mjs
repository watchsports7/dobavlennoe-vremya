import {CARD_SCHEMA,parseModelJson} from './quality.mjs';
export function createCardModel(config,system,{fetchImpl=fetch,apiKey=process.env.ANTHROPIC_API_KEY,onUsage=()=>{}}={}){
 return async function ask(item,recent){
  const prompt='Источник: '+item.source+'\nРубрика: '+item.rubric+'\nЗаголовок: '+item.title+'\nОписание: '+item.text+(item.note?'\n'+item.note:'')+'\nУже опубликованные заголовки (повтор события нужно пропустить):\n'+recent.slice(0,40).map(t=>'- '+t).join('\n');
  let schema=true,lastError;
  for(let attempt=0;attempt<2;attempt++){
   const body={model:config.model,max_tokens:attempt?3600:1800,system,messages:[{role:'user',content:prompt}]};
   if(schema)body.output_config={format:{type:'json_schema',schema:CARD_SCHEMA}};
   const r=await fetchImpl('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':apiKey,'anthropic-version':'2023-06-01'},body:JSON.stringify(body),signal:AbortSignal.timeout(90000)});
   if(!r.ok){const text=await r.text();if(attempt===0&&r.status===400&&/output_config|schema|format|unsupported/i.test(text)){schema=false;continue;}if(attempt===0&&[429,500,502,503,529].includes(r.status)){await new Promise(resolve=>setTimeout(resolve,1000));continue;}throw Error('API '+r.status);}
   const result=await r.json();onUsage({inputTokens:result.usage?.input_tokens||0,outputTokens:result.usage?.output_tokens||0,stop:result.stop_reason,attempt:attempt+1});
   if(result.stop_reason==='refusal')return {skip:true,reason:'отказ модели'};
   try{if(result.stop_reason==='max_tokens')throw Error('ответ обрезан по лимиту токенов');const text=(result.content||[]).filter(c=>c.type==='text'||c.text).map(c=>c.text||'').join('');return parseModelJson(text);}catch(e){lastError=e;}
  }
  throw Error('ответ модели не принят: '+lastError?.message);
 };
}
