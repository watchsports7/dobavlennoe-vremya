import test from 'node:test';import assert from 'node:assert/strict';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {prepareIndexNow,notifyIndexNow,indexNowStatus,searchSnapshot,isPublicSearchUrl,INDEXNOW_ENDPOINT} from '../auto/indexnow.mjs';
import {publishPublic,publishAndNotify,publicFiles} from '../auto/publish-public.mjs';
const BASE='https://90plus.ru/',NOW=Date.parse('2026-12-18T10:00:00Z');
function fixture(){
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'f90-indexnow-')),source=path.join(tmp,'source'),target=path.join(tmp,'public'),stateDir=path.join(tmp,'private');
 fs.mkdirSync(source);fs.mkdirSync(target);
 const write=(file,text)=>{fs.mkdirSync(path.dirname(path.join(source,file)),{recursive:true});fs.writeFileSync(path.join(source,file),text);};
 const page=(url,text='Содержание',extra='')=>`<!doctype html><html lang="ru"><head><link rel="canonical" href="${url}">${extra}</head><body><h1>${text}</h1></body></html>`;
 const map=urls=>write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+u+'</loc></url>').join('')+'</urlset>');
 write('index.html',page(BASE));write('news/a.html',page(BASE+'news/a.html'));map([BASE,BASE+'news/a.html']);
 return {tmp,source,target,stateDir,write,page,map,clean:()=>fs.rmSync(tmp,{recursive:true,force:true})};
}
function engine(f,code=200,headers={}){
 const calls=[];
 return {calls,fetchImpl:async(url,options={})=>{
  calls.push({url,options});
  if(url!==INDEXNOW_ENDPOINT){const file=path.join(f.target,'current',new URL(url).pathname.slice(1));return new Response(fs.existsSync(file)?fs.readFileSync(file,'utf8'):'not found',{status:fs.existsSync(file)?200:404});}
  return new Response('',{status:code,headers});
 }};
}
function publish(f,key){return publishPublic(f.source,f.target,{indexNowKey:key});}
test('Only canonical public HTML URLs enter the snapshot; indexability failures never look like deleting the site',()=>{
 const f=fixture();try{
  const good=BASE+'news/a.html',alias=BASE+'news/alias.html',held=BASE+'news/held.html';
  f.write('news/alias.html',f.page(good));f.write('news/held.html',f.page(held,'Проверка','<meta name="robots" content="noindex,follow">'));
  f.map([BASE,good,alias,held,BASE+'admin/index.html',BASE+'auto/config.html','https://other.example/news/a.html',good+'?token=private']);
  assert.deepEqual(Object.keys(searchSnapshot(f.source)).sort(),[BASE,good]);
  for(const u of [BASE+'admin/index.html',BASE+'api/news/',good+'#test',good+'?token=private','http://90plus.ru/news/a.html','https://www.90plus.ru/news/a.html','https://other.example/'])assert.equal(isPublicSearchUrl(u),false,u);
  f.write('index.html',f.page(BASE,'Нет индексации','<meta name="robots" content="noindex">'));assert.throws(()=>searchSnapshot(f.source),/HOME_NOT_INDEXABLE/);
 }finally{f.clean();}
});
test('An initial existing release is a baseline; the key is private, stable and exported only as its opaque verification file',async()=>{
 const f=fixture();try{
  publish(f);const setup=prepareIndexNow(f);const again=prepareIndexNow(f);assert.equal(setup.key,again.key);
  publish(f,setup.key);const api=engine(f);
  const result=await notifyIndexNow({...f,releaseRoot:path.join(f.target,'current'),fetchImpl:api.fetchImpl,now:NOW});
  assert.equal(result.result,'unchanged');assert.equal(api.calls.length,0);
  assert.ok(!publicFiles(f.source).some(x=>x.includes(setup.key)||x.includes('state.json')));
  assert.equal(fs.readFileSync(path.join(f.target,'current',setup.key+'.txt'),'utf8'),setup.key);
  if(process.platform!=='win32'){assert.equal(fs.statSync(path.join(f.stateDir,'key')).mode&0o777,0o600);assert.equal(fs.statSync(f.stateDir).mode&0o777,0o700);}
  assert.ok(!JSON.stringify(indexNowStatus(f)).includes(setup.key));
  assert.throws(()=>prepareIndexNow({target:f.target,stateDir:path.join(f.target,'private')}),/PRIVATE_STATE_LOCATION/);
 }finally{f.clean();}
});
test('Changed and new pages are sent after publication; unchanged pages are never resubmitted',async()=>{
 const f=fixture();try{
  publish(f);const {key}=prepareIndexNow(f);
  f.write('news/a.html',f.page(BASE+'news/a.html','Изменено'));f.write('news/b.html',f.page(BASE+'news/b.html','Новое'));f.map([BASE,BASE+'news/a.html',BASE+'news/b.html']);
  publish(f,key);const api=engine(f);
  const result=await notifyIndexNow({...f,releaseRoot:path.join(f.target,'current'),fetchImpl:api.fetchImpl,now:NOW});
  assert.equal(result.http,200);assert.equal(result.submitted,2);assert.equal(result.pending,0);
  const body=JSON.parse(api.calls[1].options.body);assert.deepEqual(body.urlList,[BASE+'news/a.html',BASE+'news/b.html']);assert.equal(body.host,'90plus.ru');
  assert.equal(api.calls[0].url,body.keyLocation);assert.equal(api.calls[1].url,INDEXNOW_ENDPOINT);
  assert.equal(api.calls[1].options.redirect,'error');
  const count=api.calls.length;await notifyIndexNow({...f,releaseRoot:path.join(f.target,'current'),fetchImpl:api.fetchImpl,now:NOW+1});assert.equal(api.calls.length,count);
 }finally{f.clean();}
});
test('A dropped sitemap entry is retained while its page is valid; deletion and editorial noindex are notified',async()=>{
 const f=fixture();try{
  publish(f);const {key}=prepareIndexNow(f);f.map([BASE]);publish(f,key);const api=engine(f);
  assert.equal((await notifyIndexNow({...f,releaseRoot:path.join(f.target,'current'),fetchImpl:api.fetchImpl,now:NOW})).result,'unchanged');
  f.write('news/a.html',f.page(BASE+'news/a.html','На проверке','<meta name="robots" content="noindex">'));publish(f,key);
  const result=await notifyIndexNow({...f,releaseRoot:path.join(f.target,'current'),fetchImpl:api.fetchImpl,now:NOW+1});
  assert.equal(result.submitted,1);assert.deepEqual(JSON.parse(api.calls.at(-1).options.body).urlList,[BASE+'news/a.html']);
  assert.ok(!JSON.parse(fs.readFileSync(path.join(f.stateDir,'state.json'),'utf8')).pages[BASE+'news/a.html']);
 }finally{f.clean();}
});
test('Rate limits retain pending content and honor a bounded retry pause without blocking publication',async()=>{
 const f=fixture();try{
  publish(f);const {key}=prepareIndexNow(f);f.write('news/a.html',f.page(BASE+'news/a.html','Изменено'));publish(f,key);
  const limited=engine(f,429,{'retry-after':'1800'});const first=await notifyIndexNow({...f,releaseRoot:path.join(f.target,'current'),fetchImpl:limited.fetchImpl,now:NOW});
  assert.equal(first.result,'retry');assert.equal(first.nextAttemptAt,NOW+1800000);assert.equal(first.pending,1);
  const calls=limited.calls.length;assert.equal((await notifyIndexNow({...f,releaseRoot:path.join(f.target,'current'),fetchImpl:limited.fetchImpl,now:NOW+1})).result,'waiting');assert.equal(limited.calls.length,calls);
  const ok=engine(f);assert.equal((await notifyIndexNow({...f,releaseRoot:path.join(f.target,'current'),fetchImpl:ok.fetchImpl,now:first.nextAttemptAt})).result,'received');
 }finally{f.clean();}
});
test('Verification failures do not send payloads; 202 is recorded as awaiting key verification, not indexing',async()=>{
 const f=fixture();try{
  publish(f);const {key}=prepareIndexNow(f);f.write('news/a.html',f.page(BASE+'news/a.html','Изменено'));publish(f,key);
  let calls=0;const missing=await notifyIndexNow({...f,releaseRoot:path.join(f.target,'current'),now:NOW,fetchImpl:async()=>{calls++;return new Response('not found',{status:404});}});
  assert.equal(calls,1);assert.equal(missing.error,'KEY_FILE');
  const api=engine(f,202);const result=await notifyIndexNow({...f,releaseRoot:path.join(f.target,'current'),fetchImpl:api.fetchImpl,now:missing.nextAttemptAt});
  assert.equal(result.result,'pending-key-verification');assert.equal(indexNowStatus(f).lastConfirmedAt,null);
  assert.equal(indexNowStatus(f).lastHttp,202);
 }finally{f.clean();}
});
test('Publication survives an engine outage and logs no key, payload or raw network exception',async()=>{
 const f=fixture();try{
  publish(f);const {key}=prepareIndexNow(f);f.write('news/a.html',f.page(BASE+'news/a.html','Изменено'));
  const logs=[],api=engine(f);const result=await publishAndNotify({...f,root:f.source,fetchImpl:async(url,options)=>{if(url===INDEXNOW_ENDPOINT)throw Error(key+' private network detail');return api.fetchImpl(url,options);},now:NOW,log:s=>logs.push(s)});
  assert.ok(fs.readFileSync(path.join(f.target,'current/news/a.html'),'utf8').includes('Изменено'));assert.equal(result.notice.result,'retry');
  assert.ok(!logs.join(' ').includes(key));assert.ok(!logs.join(' ').includes('private network detail'));
  assert.equal(indexNowStatus(f).pending,1);
 }finally{f.clean();}
});
test('A bounded batch retains remaining changes and physically removed pages are still notified',async()=>{
 const f=fixture();try{
  publish(f);const {key}=prepareIndexNow(f);
  f.write('news/b.html',f.page(BASE+'news/b.html'));f.write('news/c.html',f.page(BASE+'news/c.html'));
  fs.unlinkSync(path.join(f.source,'news/a.html'));f.map([BASE,BASE+'news/b.html',BASE+'news/c.html']);publish(f,key);
  const api=engine(f),options={...f,releaseRoot:path.join(f.target,'current'),fetchImpl:api.fetchImpl,maxUrls:2};
  const first=await notifyIndexNow({...options,now:NOW});assert.equal(first.submitted,2);assert.equal(first.pending,1);
  assert.ok(JSON.parse(api.calls[1].options.body).urlList.includes(BASE+'news/a.html'));
  const second=await notifyIndexNow({...options,now:NOW+1});assert.equal(second.submitted,1);assert.equal(second.pending,0);
  assert.equal(indexNowStatus(f).pending,0);
 }finally{f.clean();}
});
test('Corrupt notification state cannot block publication or trigger a full archive resend',async()=>{
 const f=fixture();try{
  publish(f);prepareIndexNow(f);fs.writeFileSync(path.join(f.stateDir,'state.json'),'{broken');
  f.write('news/a.html',f.page(BASE+'news/a.html','Сохранено'));
  let calls=0;const logs=[];
  const result=await publishAndNotify({...f,root:f.source,fetchImpl:async()=>{calls++;throw Error('Unexpected fetch');},log:s=>logs.push(s)});
  assert.equal(calls,0);assert.ok(!result.publication.skipped);
  assert.ok(fs.readFileSync(path.join(f.target,'current/news/a.html'),'utf8').includes('Сохранено'));
  assert.match(logs[0],/подготовка уведомлений недоступна/);
 }finally{f.clean();}
});
