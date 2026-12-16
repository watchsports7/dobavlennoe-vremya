import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';

export const COUNTER=115109079;
export const settingsFile=()=>path.join(os.homedir(),'.config/football90/metrika-report.json');
export const moscowDate=(now=new Date())=>new Date(now.getTime()+3*3600000).toISOString().slice(0,10);
export const shiftDate=(date,days)=>new Date(Date.parse(date+'T12:00:00Z')+days*86400000).toISOString().slice(0,10);
export function validSettings(value){
 return value&&/^[A-Za-z0-9_.-]{20,512}$/.test(value.token||'')&&/^\d{4}-\d{2}-\d{2}$/.test(value.since||'')&&Number.isFinite(Date.parse(value.since+'T00:00:00Z'));
}
export function readSettings(){
 try{const file=settingsFile();if(fs.lstatSync(file).isSymbolicLink()||fs.statSync(file).size>8192)return null;const value=JSON.parse(fs.readFileSync(file,'utf8'));return validSettings(value)?value:null;}catch{return null;}
}
export function reportUrl(from,to){
 const url=new URL('https://api-metrika.yandex.net/stat/v1/data');
 url.search=new URLSearchParams({ids:String(COUNTER),date1:from,date2:to,metrics:'ym:s:users,ym:s:visits,ym:s:pageviews',filters:"ym:s:isRobot=='No'",accuracy:'full',lang:'ru'}).toString();return url;
}
function safeError(status){
 return status===401||status===403?'Метрика не разрешила чтение. Проверьте токен с правом metrika:read и доступ к счётчику.':status===429?'Метрика временно ограничила частоту запросов. Повторите позже.':'Метрика временно недоступна. Повторите позже.';
}
export async function fetchTotals(token,from,to,{fetchImpl=fetch}={}){
 let response;try{response=await fetchImpl(reportUrl(from,to),{headers:{Authorization:'OAuth '+token},redirect:'error',signal:AbortSignal.timeout(15000)});}catch{throw Error(safeError());}
 if(!response.ok)throw Error(safeError(response.status));
 let data;try{data=await response.json();}catch{throw Error('Метрика вернула неполный ответ. Повторите позже.');}
 if(data.contains_sensitive_data===true)return {state:'restricted',totals:null,sampled:Boolean(data.sampled)};
 if(!Array.isArray(data.totals)||data.totals.length!==3||data.totals.some(x=>typeof x!=='number'||!Number.isFinite(x)||x<0))throw Error('Метрика вернула неполный ответ. Повторите позже.');
 const [visitors,visits,views]=data.totals.map(Math.round);
 return {state:'ready',totals:{visitors,visits,views},sampled:Boolean(data.sampled)};
}
export function createStats({getSettings=readSettings,fetchImpl=fetch,now=()=>new Date()}={}){
 const cache=new Map(),pending=new Map();
 return async function stats(period='today'){
  if(!['today','yesterday','week','month'].includes(period))return {state:'invalid_period',totals:null};
  const settings=getSettings();if(!validSettings(settings))return {state:'not_configured',totals:null};
  const current=now(),today=moscowDate(current),to=period==='yesterday'?shiftDate(today,-1):today;
  const requestedFrom=period==='week'?shiftDate(today,-6):period==='month'?shiftDate(today,-29):to;
  const from=requestedFrom<settings.since?settings.since:requestedFrom;
  const meta={counter:COUNTER,period,timezone:'Europe/Moscow',since:settings.since,from,to,requestedFrom,robotsExcluded:true};
  if(from>to)return {...meta,state:'before_start',totals:null};
  const key=createHash('sha256').update(settings.token+'|'+settings.since+'|'+from+'|'+to).digest('hex');
  const saved=cache.get(key);if(saved&&current.getTime()-saved.at<300000)return {...saved.result,period,requestedFrom,cached:true};
  if(pending.has(key))return {...await pending.get(key),period,requestedFrom,cached:true};
  const task=(async()=>{
   try{const totals=await fetchTotals(settings.token,from,to,{fetchImpl});const result={...meta,...totals,updatedAt:now().toISOString(),cached:false};cache.set(key,{at:now().getTime(),result});while(cache.size>4)cache.delete(cache.keys().next().value);return result;}
   catch(error){return {...meta,state:'unavailable',totals:null,error:error.message};}
  })();
  pending.set(key,task);try{return await task;}finally{pending.delete(key);}
 };
}
