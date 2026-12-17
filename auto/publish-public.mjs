import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const TARGET='/var/www/football90';
const ROOT_FILES=new Set(['analytics.js','analytics.css','login.html','login.js','page-route.js','article-url.js','article-links.js','editor-tools.js','site-counter.js','highlights.js','club-matching.js','contacts.html','storage.html','storage.js','sheet-swipe.js','robots.txt','migration.js','index.html','styles.css','news.css','app.js','league-badges.js','features.js','reading.js','related.js','video-media.js','reader.js','engagement.js','clubs.js','club-follow.js','articles.js','tables.js','sw.js','manifest.webmanifest','favicon.svg','credits.html','about.html','advertising.html','sitemap.xml']);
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
export function publishPublic(root=ROOT,target=TARGET){
 if(!fs.existsSync(target))return {skipped:true};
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
 const link=path.join(target,'.current-'+name);
 fs.symlinkSync(process.platform==='win32'?dir:path.join('releases',name),link,process.platform==='win32'?'junction':'dir');
 fs.renameSync(link,path.join(target,'current'));
 // Keep the current and previous release. Never follow symlinks during cleanup.
 const old=fs.readdirSync(releases).filter(n=>/^release-\d+-[a-f0-9]+$/.test(n)).sort().reverse();
 for(const n of old.slice(2)){
  const remove=path.resolve(releases,n);
  if(path.dirname(remove)!==path.resolve(releases))throw Error('Недопустимый путь очистки');
  if(fs.lstatSync(remove).isDirectory()&&!fs.lstatSync(remove).isSymbolicLink())fs.rmSync(remove,{recursive:true,force:true});
 }
 return {files:files.length,release:name};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const result=publishPublic();console.log(result.skipped?'Публичный хостинг Selectel ещё не настроен.':'Публичный сайт Selectel обновлён: '+result.files+' файлов.');
}
