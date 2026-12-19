import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import '../highlights.js';
import '../video-media.js';
const ROOT=fileURLToPath(new URL('../',import.meta.url));
const FILES=['index.html','app.js','highlights.js','reading.js','league-badges.js','articles.js','styles.css','sw.js'];

async function prefix(response,length){
 const reader=response.body.getReader(),chunks=[];let size=0;
 try{while(size<length){const {value,done}=await reader.read();if(done)break;const part=Buffer.from(value).subarray(0,length-size);chunks.push(part);size+=part.length;}}
 finally{await reader.cancel();}
 return Buffer.concat(chunks);
}
// Check the actual public response, rather than treating a successful file copy
// or nginx reload as proof that readers have received this release.
export async function checkPublicRelease({root=ROOT,baseUrl='https://90plus.ru/',fetchImpl=fetch,now=Date.now(),log=console.log}={}){
 const context={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'articles.js'),'utf8'),context,{timeout:1000});
 const published=(context.window.ARTICLES||[]).filter(globalThis.F90Video.visible);
 const highlights=globalThis.F90Highlights.selection(published,now),videos=published.filter(a=>['telegram','video'].includes(a.type)),issues=[];
 const request=async (file,headers={})=>{
  const url=new URL(file,baseUrl);url.searchParams.set('f90_test','1');url.searchParams.set('f90_release_check',String(now));
  return fetchImpl(url,{headers:{'Cache-Control':'no-cache',...headers},signal:AbortSignal.timeout(15000),redirect:'error'});
 };
 const checks=await Promise.allSettled(FILES.map(async file=>{
  const response=await request(file);
  if(!response.ok){await response.body?.cancel();throw Error(file+': HTTP '+response.status);}
  const actual=Buffer.from(await response.arrayBuffer()),expected=fs.readFileSync(path.join(root,file));
  if(!actual.equals(expected))throw Error(file+': публичный файл отличается от подготовленного выпуска');
 }));
 for(const result of checks)if(result.status==='rejected')issues.push(result.reason.message);
 const mediaChecks=await Promise.allSettled(videos.map(async a=>{
  const clip=a.type==='telegram'?globalThis.F90Video.telegramSource(a):a.video?.src;
  if(!/^assets\/video\/[A-Za-z0-9_-]+\.mp4$/.test(clip||''))throw Error('Видео '+a.id+': нет проверяемого локального файла');
  try{
   const response=await request(clip,{Range:'bytes=0-31'});
   if(![200,206].includes(response.status)){await response.body?.cancel();throw Error('HTTP '+response.status);}
   const head=await prefix(response,32),local=fs.readFileSync(path.join(root,clip)).subarray(0,32);
   if(head.length<8||head.subarray(4,8).toString()!=='ftyp'||!head.equals(local))throw Error('сервер не отдал ожидаемый MP4');
  }catch(error){throw Error('Видео '+a.id+': '+error.message);}
 }));
 for(const result of mediaChecks)if(result.status==='rejected')issues.push(result.reason.message);
 if(published.some(a=>!['telegram','video','table','tour'].includes(a.type))&&!highlights.items.length)issues.push('Вкладка «Главное» пуста при наличии новостей');
 const appVersion=fs.readFileSync(path.join(root,'sw.js'),'utf8').match(/f90-app-v\d+/)?.[0]||'unknown';
 const report={ok:!issues.length,appVersion,articles:published.length,highlights:highlights.items.length,videos:videos.length,issues};
 log('Публичный выпуск: '+appVersion+' · новости '+report.articles+' · Главное '+report.highlights+' · Видео '+report.videos);
 for(const issue of issues)log('Проверка выпуска: '+issue);
 if(report.ok)log('Файлы публичного сайта совпадают с выпуском; доступность опубликованных видео проверена.');
 return report;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{const report=await checkPublicRelease();if(!report.ok)process.exitCode=1;}
 catch(error){console.error('Проверка публичного выпуска не завершена: '+error.message);process.exitCode=1;}
}
