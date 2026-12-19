import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {prepareIndexNow,notifyIndexNow} from './indexnow.mjs';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const TARGET='/var/www/football90';
const ROOT_FILES=new Set(['analytics.js','analytics.css','login.html','login.js','page-route.js','article-url.js','article-links.js','editor-tools.js','site-counter.js','highlights.js','club-matching.js','contacts.html','storage.html','storage.js','sheet-swipe.js','robots.txt','migration.js','index.html','styles.css','news.css','app.js','league-badges.js','features.js','reading.js','reader-text.js','reader-text.css','related.js','video-media.js','video-player.js','video-player.css','reader.js','engagement.js','clubs.js','club-follow.js','articles.js','tables.js','sw.js','manifest.webmanifest','favicon.svg','credits.html','about.html','advertising.html','sitemap.xml']);
export function publicFiles(root){
 const files=[];
 const queueFile=path.join(root,'auto/editorial-queue.json');
 const held=new Set(fs.existsSync(queueFile)?JSON.parse(fs.readFileSync(queueFile,'utf8')).map(q=>q.draft?.clip).filter(Boolean):[]);
 function walk(dir,rel=''){
  for(const e of fs.readdirSync(dir,{withFileTypes:true})){
   const name=rel?rel+'/'+e.name:e.name;
   if(held.has(name))continue;
   if(e.name.startsWith('.')||e.isSymbolicLink())continue;
   if(e.isDirectory()){
    if(name==='news'||name==='sections'||name==='teams'||name==='guides'||name==='insights'||name==='digest'||name==='assets'||name.startsWith('assets/'))walk(path.join(dir,e.name),name);
   }else if(e.isFile()&&(ROOT_FILES.has(name)||/^(news|sections|teams|guides|insights|digest)\/[a-zA-Z0-9_-]+\.html$/.test(name)||/^assets\/[a-zA-Z0-9_./-]+\.(webp|png|jpg|jpeg|svg|ico|woff2|mp4|webm|css)$/.test(name)||name==='assets/img/credits.json'))files.push(name);
  }
 }
 walk(root);return files;
}
export function publishPublic(root=ROOT,target=TARGET,{indexNowKey}={}){
 if(!fs.existsSync(target))return {skipped:true};
 if(indexNowKey!==undefined&&(typeof indexNowKey!=='string'||!/^[A-Za-z0-9-]{8,128}$/.test(indexNowKey)))throw Error('Неверный ключ IndexNow');
 if(fs.lstatSync(target).isSymbolicLink())throw Error('Публичная папка не должна быть символьной ссылкой');
 const publicRoot=path.resolve(target),prepared=new Set();
 function publicDirectory(dir){
  const absolute=path.resolve(dir);
  if(absolute!==publicRoot&&!absolute.startsWith(publicRoot+path.sep))throw Error('Каталог вне публичного выпуска');
  if(prepared.has(absolute))return;
  if(absolute!==publicRoot)publicDirectory(path.dirname(absolute));
  if(fs.existsSync(absolute)){const info=fs.lstatSync(absolute);if(!info.isDirectory()||info.isSymbolicLink())throw Error('Недопустимый публичный каталог');}
  else fs.mkdirSync(absolute,{mode:0o755});
  // The editor service deliberately keeps umask 0077. Public directories still need
  // explicit traversal permissions for nginx; do not relax the service's private defaults.
  fs.chmodSync(absolute,0o755);prepared.add(absolute);
 }
 const releases=path.join(target,'releases');
 publicDirectory(releases);
 if(fs.lstatSync(releases).isSymbolicLink())throw Error('Недопустимая папка выпусков');
 const name='release-'+Date.now()+'-'+Math.random().toString(16).slice(2,8),dir=path.join(releases,name);
 publicDirectory(dir);
 const files=publicFiles(root);
 if(!files.includes('index.html'))throw Error('Не найдена главная страница');
 for(const file of files){const out=path.join(dir,file);publicDirectory(path.dirname(out));fs.copyFileSync(path.join(root,file),out);fs.chmodSync(out,0o644);}
 if(indexNowKey){const keyFile=path.join(dir,indexNowKey+'.txt');fs.writeFileSync(keyFile,indexNowKey,{mode:0o644});fs.chmodSync(keyFile,0o644);}
 const link=path.join(target,'.current-'+name);
 fs.symlinkSync(process.platform==='win32'?dir:path.join('releases',name),link,process.platform==='win32'?'junction':'dir');
 const current=path.join(target,'current');
 if(process.platform==='win32'&&fs.existsSync(current)){
  // Windows cannot rename a junction over an existing junction. Move only the
  // checked link, retain it for rollback, and never delete its target directory.
  if(!fs.lstatSync(current).isSymbolicLink()||!fs.realpathSync(current).startsWith(path.resolve(releases)+path.sep))throw Error('Недопустимая ссылка текущего выпуска');
  const previous=path.join(target,'.previous-'+name);
  fs.renameSync(current,previous);
  try{fs.renameSync(link,current);}catch(error){fs.renameSync(previous,current);throw error;}
  fs.unlinkSync(previous);
 }else fs.renameSync(link,current);
 // Keep the current and previous release. Never follow symlinks during cleanup.
 const old=fs.readdirSync(releases).filter(n=>/^release-\d+-[a-f0-9]+$/.test(n)).sort().reverse();
 for(const n of old.slice(2)){
  const remove=path.resolve(releases,n);
  if(path.dirname(remove)!==path.resolve(releases))throw Error('Недопустимый путь очистки');
  if(fs.lstatSync(remove).isDirectory()&&!fs.lstatSync(remove).isSymbolicLink())fs.rmSync(remove,{recursive:true,force:true});
 }
 return {files:files.length+(indexNowKey?1:0),release:name};
}
export async function publishAndNotify({root=ROOT,target=TARGET,stateDir,fetchImpl=fetch,now=Date.now(),log=console.log}={}){
 let setup;
 if(fs.existsSync(target))try{setup=prepareIndexNow({target,stateDir});}catch{log('IndexNow: подготовка уведомлений недоступна; публикация сайта продолжается.');}
 const publication=publishPublic(root,target,{indexNowKey:setup?.key});
 log(publication.skipped?'Публичный хостинг Selectel ещё не настроен.':'Публичный сайт Selectel обновлён: '+publication.files+' файлов.');
 let notice;
 if(!publication.skipped&&setup)try{
  notice=await notifyIndexNow({releaseRoot:path.join(target,'releases',publication.release),stateDir:setup.stateDir,fetchImpl,now});
  if(notice.result==='unchanged')log('IndexNow: новых изменений для отправки нет.');
  else if(notice.result==='received')log('IndexNow: Яндекс получил адресов: '+notice.submitted+' (HTTP 200). Это не подтверждение индексации.');
  else if(notice.result==='pending-key-verification')log('IndexNow: адресов принято: '+notice.submitted+' (HTTP 202), ключ ожидает проверки.');
  else log('IndexNow: ожидают отправки '+notice.pending+' адресов; повтор — при следующей публикации после паузы.');
 }catch{log('IndexNow: уведомление не отправлено; опубликованный сайт сохранён.');}
 return {publication,notice};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const result=await publishAndNotify();
 if(!result.publication.skipped){
  const {checkPublicRelease}=await import('./check-public-release.mjs');
  const report=await checkPublicRelease();
  if(!report.ok)process.exitCode=1;
 }
}
