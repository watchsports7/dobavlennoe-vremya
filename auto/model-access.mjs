import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {modelProvider} from './yandex.mjs';

// Return fixed diagnostic labels only. API errors can echo credentials or requests.
export function accessFailure(status,raw=''){
 let value;try{value=JSON.parse(raw);}catch{}
 const message=String(value?.error?.message??value?.message??raw).toLowerCase();
 if(status===402||/billing|payment|insufficient (?:funds|balance|credit)|balance.*(?:low|zero|insufficient)|плат[её]ж|недостаточно средств/.test(message))return {category:'billing',hint:'Ответ API указывает на оплату: проверьте активность платёжного аккаунта и доступные средства.'};
 if(/expired|revoked|invalid.*(?:api.?key|token)|api.?key.*invalid|ист[её]к|отозван/.test(message)||status===401)return {category:'credentials',hint:'Проверьте срок действия ключа и его актуальность. Ключ вводится только на сервере.'};
 if(/scope/.test(message))return {category:'scope',hint:'Проверьте область действия API-ключа: для генерации Яндекса нужна yc.ai.foundationModels.execute.'};
 if(/permission|access denied|not authorized|role|forbidden/.test(message)&&status===403)return {category:'permissions',hint:'Ответ API указывает на отказ в правах. Для Яндекса проверьте роль ai.languageModels.user сервисного аккаунта в каталоге модели.'};
 if(status===403)return {category:'access-denied',hint:'API запретил запрос, но точную причину установить не удалось. Нужна проверка доступа в кабинете провайдера.'};
 if(status===429)return {category:'rate-limit',hint:'API ограничил частоту запросов или квоту.'};
 if(status>=500)return {category:'service',hint:'Ошибка сервиса провайдера. Повторите проверку позже.'};
 return {category:'request',hint:'API отклонил запрос. Нужно проверить настройки модели и доступ к ней.'};
}

export async function checkModelAccess(config,{fetchImpl=fetch}={}){
 const provider=process.env.AI_PROVIDER||config.provider||'anthropic';
 if(!['yandex','anthropic'].includes(provider))return {provider:'unknown',ok:false,category:'configuration',hint:'Неизвестный AI_PROVIDER.'};
 const key=provider==='yandex'?process.env.YANDEX_API_KEY:process.env.ANTHROPIC_API_KEY;
 const base={provider,credentialPresent:!!key};
 if(!key)return {...base,ok:false,category:'configuration',hint:'Для выбранного провайдера не загружен API-ключ.'};
 if(provider==='yandex'&&!/^[a-z0-9]+$/.test(process.env.YANDEX_FOLDER_ID||config.yandex?.folderId||''))return {...base,ok:false,category:'configuration',hint:'Не задан корректный YANDEX_FOLDER_ID.'};
 let failure,http;
 const adapter=modelProvider(config,{fetchImpl:async(url,options)=>{
  const r=await fetchImpl(url,options);http=r.status;
  if(!r.ok){let raw='';try{raw=(await r.clone().text()).slice(0,32768);}catch{}failure=accessFailure(r.status,raw);}
  return r;
 }});
 try{
  const r=await adapter.fetchImpl('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':adapter.apiKey,'anthropic-version':'2023-06-01'},body:JSON.stringify({model:config.model,max_tokens:64,system:'Верни только JSON: {"ok":true}.',messages:[{role:'user',content:'Проверка доступа к API.'}]}),signal:AbortSignal.timeout(30000)});
  if(!r.ok)return {...base,ok:false,http,...failure};
  const result=await r.json();
  if(result.stop_reason!=='end_turn')return {...base,ok:false,http,category:'incomplete',hint:'Доступ к API есть, но проверочный ответ не завершён.'};
  return {...base,ok:true,http,category:'ok',hint:'Доступ к модели подтверждён. Новости и очередь не изменены.'};
 }catch{return {...base,ok:false,...(http?{http}:{}),category:'connection-or-response',hint:'Не удалось завершить соединение или прочитать ответ провайдера.'};}
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const config=JSON.parse(fs.readFileSync(new URL('./config.json',import.meta.url),'utf8'));
 const r=await checkModelAccess(config);
 console.log('Провайдер: '+r.provider+'\nКлюч загружен: '+(r.credentialPresent?'да':'нет')+'\nHTTP: '+(r.http??'запрос не завершён')+'\nДиагностика: '+r.category+'\n'+r.hint);
 if(!r.ok)process.exitCode=2;
}
