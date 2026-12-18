import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {createHash,randomBytes} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {load} from 'cheerio';

export const INDEXNOW_ENDPOINT='https://yandex.com/indexnow';
const HOST='90plus.ru',BASE='https://'+HOST+'/';
const stateHome=()=>path.join(os.homedir(),'.local/state/football90/indexnow');
const validKey=k=>typeof k==='string'&&/^[A-Za-z0-9-]{8,128}$/.test(k);
function fail(code){throw Object.assign(new Error(code),{code});}
export function isPublicSearchUrl(raw){
 try{
  const u=new URL(raw);
  return u.href===raw&&u.origin===BASE.slice(0,-1)&&!u.search&&!u.hash&&!u.username&&!u.password&&(
   u.pathname==='/'||/^\/(?:about|contacts|storage|advertising)\.html$/.test(u.pathname)||
   /^\/(?:news|teams|sections|guides|insights|digest)\/(?:[a-zA-Z0-9_-]+\.html)?$/.test(u.pathname));
 }catch{return false;}
}
export function searchSnapshot(root,knownUrls=[]){
 const sitemap=path.join(root,'sitemap.xml');
 if(!fs.existsSync(sitemap))fail('INDEXNOW_SITEMAP_UNAVAILABLE');
 const xml=load(fs.readFileSync(sitemap,'utf8'),{xml:true});
 if(!xml('urlset').length)fail('INDEXNOW_SITEMAP_INVALID');
 const urls=xml('urlset > url > loc').map((_,el)=>xml(el).text()).get();
 if(!urls.includes(BASE))fail('INDEXNOW_SITEMAP_INVALID');
 const pages={};
 for(const url of new Set(urls.concat(knownUrls))){
  if(!isPublicSearchUrl(url))continue;
  const pathname=new URL(url).pathname;
  const file=path.join(root,pathname.slice(1)+(pathname.endsWith('/')?'index.html':''));
  if(!fs.existsSync(file)||!fs.lstatSync(file).isFile()||fs.lstatSync(file).isSymbolicLink())continue;
  const html=fs.readFileSync(file,'utf8'),$=load(html);
  if($('link[rel=canonical]').attr('href')!==url||$('meta[name=robots]').toArray().some(el=>/\bnoindex\b/i.test($(el).attr('content')||'')))continue;
  pages[url]=createHash('sha256').update(html).digest('hex');
 }
 // A broken/disabled release must not look like deletion of the entire website.
 if(!pages[BASE])fail('INDEXNOW_HOME_NOT_INDEXABLE');
 return pages;
}
function stateFile(dir){return path.join(dir,'state.json');}
function readState(dir){
 const file=stateFile(dir);
 if(!fs.existsSync(file))return null;
 let value;try{value=JSON.parse(fs.readFileSync(file,'utf8'));}catch{fail('INDEXNOW_STATE_INVALID');}
 if(value.version!==1||value.host!==HOST||!value.pages||Array.isArray(value.pages)||typeof value.pages!=='object'||Object.entries(value.pages).some(([url,hash])=>!isPublicSearchUrl(url)||typeof hash!=='string'||!/^[a-f0-9]{64}$/.test(hash)))fail('INDEXNOW_STATE_INVALID');
 return value;
}
function writeState(dir,value){
 const file=stateFile(dir),tmp=file+'.tmp';
 if(fs.existsSync(tmp)&&fs.lstatSync(tmp).isSymbolicLink())fail('INDEXNOW_STATE_INVALID');
 fs.writeFileSync(tmp,JSON.stringify(value,null,2)+'\n',{mode:0o600});fs.chmodSync(tmp,0o600);fs.renameSync(tmp,file);
}
function readKey(dir){
 const file=path.join(dir,'key');
 if(!fs.existsSync(file)||!fs.lstatSync(file).isFile()||fs.lstatSync(file).isSymbolicLink())fail('INDEXNOW_KEY_INVALID');
 const key=fs.readFileSync(file,'utf8').trim();if(!validKey(key))fail('INDEXNOW_KEY_INVALID');return key;
}
export function prepareIndexNow({target,stateDir=stateHome()}={}){
 const absolute=path.resolve(stateDir),publicRoot=path.resolve(target);
 if(absolute===publicRoot||absolute.startsWith(publicRoot+path.sep))fail('INDEXNOW_PRIVATE_STATE_LOCATION');
 fs.mkdirSync(stateDir,{recursive:true,mode:0o700});
 if(fs.lstatSync(stateDir).isSymbolicLink())fail('INDEXNOW_PRIVATE_STATE_LOCATION');
 fs.chmodSync(stateDir,0o700);
 const keyFile=path.join(stateDir,'key');
 if(!fs.existsSync(keyFile))fs.writeFileSync(keyFile,randomBytes(16).toString('hex'),{mode:0o600,flag:'wx'});
 const key=readKey(stateDir);fs.chmodSync(keyFile,0o600);
 if(!readState(stateDir)){
  const previous=path.join(target,'current');
  // Existing unchanged pages are a baseline, never an initial bulk submission.
  const pages=fs.existsSync(previous)?searchSnapshot(previous):{};
  writeState(stateDir,{version:1,host:HOST,pages,result:'ready',pending:0,failures:0,nextAttemptAt:0});
 }
 return {key,stateDir};
}
const changedUrls=(before,after)=>[...new Set(Object.keys(after).concat(Object.keys(before)))].filter(url=>before[url]!==after[url]).sort();
export async function notifyIndexNow({releaseRoot,stateDir=stateHome(),fetchImpl=fetch,now=Date.now(),maxUrls=1000}={}){
 if(!Number.isInteger(maxUrls)||maxUrls<1||maxUrls>10000)fail('INDEXNOW_BATCH_INVALID');
 const key=readKey(stateDir),state=readState(stateDir);if(!state)fail('INDEXNOW_STATE_INVALID');
 const current=searchSnapshot(releaseRoot,Object.keys(state.pages)),pending=changedUrls(state.pages,current);
 state.pending=pending.length;
 if(!pending.length){state.result='unchanged';writeState(stateDir,state);return {result:'unchanged',pending:0};}
 if(Number(state.nextAttemptAt)>now){writeState(stateDir,state);return {result:'waiting',pending:pending.length,nextAttemptAt:state.nextAttemptAt};}
 state.lastAttemptAt=new Date(now).toISOString();
 const keyLocation=BASE+key+'.txt',urls=pending.slice(0,maxUrls);
 let code='NETWORK',retryAfter=0;
 try{
  const check=await fetchImpl(keyLocation,{redirect:'error',signal:AbortSignal.timeout(5000)});
  code='KEY_FILE';
  if(check.status!==200||Number(check.headers.get('content-length')||0)>1024||(await check.text()).trim()!==key)throw Error();
  code='NETWORK';
  const response=await fetchImpl(INDEXNOW_ENDPOINT,{method:'POST',redirect:'error',headers:{'content-type':'application/json; charset=utf-8'},body:JSON.stringify({host:HOST,key,keyLocation,urlList:urls}),signal:AbortSignal.timeout(10000)});
  code=response.status;
  if(code===200||code===202){
   for(const url of urls){if(current[url])state.pages[url]=current[url];else delete state.pages[url];}
   state.lastAcceptedAt=new Date(now).toISOString();if(code===200)state.lastConfirmedAt=state.lastAcceptedAt;
   state.lastHttp=code;delete state.error;state.result=code===200?'received':'pending-key-verification';state.pending=pending.length-urls.length;state.failures=0;state.nextAttemptAt=0;
   writeState(stateDir,state);return {result:state.result,http:code,submitted:urls.length,pending:state.pending};
  }
  const retry=response.headers.get('retry-after');
  retryAfter=retry&&/^\d+$/.test(retry)?Number(retry)*1000:Math.max(0,Date.parse(retry)-now)||0;
 }catch{/* Never put keys, payloads, response bodies or raw network errors into logs. */}
 state.failures=Math.min(20,(Number(state.failures)||0)+1);
 const delay=[900000,3600000,21600000,86400000][Math.min(3,state.failures-1)];
 state.lastHttp=typeof code==='number'?code:null;state.error=String(code);state.result='retry';
 state.nextAttemptAt=now+Math.min(86400000,Math.max(delay,retryAfter));
 writeState(stateDir,state);return {result:'retry',http:state.lastHttp,error:state.error,pending:pending.length,nextAttemptAt:state.nextAttemptAt};
}
export function indexNowStatus({stateDir=stateHome()}={}){
 const state=readState(stateDir);
 if(!state)return {configured:false};
 return {configured:true,result:state.result,pending:state.pending||0,lastHttp:state.lastHttp||null,lastAttemptAt:state.lastAttemptAt||null,lastAcceptedAt:state.lastAcceptedAt||null,lastConfirmedAt:state.lastConfirmedAt||null,nextAttemptAt:state.nextAttemptAt?new Date(state.nextAttemptAt).toISOString():null};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 if(process.argv.includes('--status')){try{console.log(JSON.stringify(indexNowStatus(),null,2));}catch{console.log('IndexNow: не удалось прочитать состояние. Проверьте журнал публикации.');process.exitCode=1;}}
 else console.log('IndexNow работает после публикации сайта. Проверка состояния: node auto/indexnow.mjs --status');
}
