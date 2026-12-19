import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {publicFiles,publishPublic} from '../auto/publish-public.mjs';
test('Public export includes pages and assets, excludes editor, secrets and bot code',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-export-'));
 try{
  const list=['index.html','articles.js','analytics.js','analytics.css','news/a1.html','teams/club-1.html','assets/img/photo.webp','assets/img/credits.json','server.mjs','auto/config.json','admin/index.html','.env','assets/.private/key.webp','assets/img/secret.env'];
  for(const f of list){fs.mkdirSync(path.dirname(path.join(root,f)),{recursive:true});fs.writeFileSync(path.join(root,f),f);}
  fs.mkdirSync(path.join(root,'sections'));for(const name of ['russia.html','private.env','internal.json'])fs.writeFileSync(path.join(root,'sections',name),'fixture');
  fs.writeFileSync(path.join(root,'related.js'),'fixture');
  fs.writeFileSync(path.join(root,'site-counter.js'),'fixture');
  for(const name of ['page-route.js','article-url.js','article-links.js','reader-text.js','reader-text.css','video-player.js','video-player.css'])fs.writeFileSync(path.join(root,name),'fixture');
  for(const f of ['admin/stats.js','auto/metrika-stats.mjs','metrika-report.json']){fs.mkdirSync(path.dirname(path.join(root,f)),{recursive:true});fs.writeFileSync(path.join(root,f),'synthetic private fixture');}
  const files=publicFiles(root);
  assert.deepEqual(files.sort(),list.slice(0,8).concat('sections/russia.html','related.js','site-counter.js','page-route.js','article-url.js','article-links.js','reader-text.js','reader-text.css','video-player.js','video-player.css').sort());
  assert.deepEqual(publishPublic(root,path.join(root,'not-installed')),{skipped:true});
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});

test('Editor publication explicitly grants public traversal under umask 0077 without exposing private sources',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-editor-permissions-')),source=path.join(root,'source'),target=path.join(root,'public');
 fs.mkdirSync(source);fs.mkdirSync(target,{mode:0o700});
 for(const file of ['index.html','articles.js','news/a1.html','assets/fonts/test.woff2','assets/video/test.mp4']){const name=path.join(source,file);fs.mkdirSync(path.dirname(name),{recursive:true});fs.writeFileSync(name,'fixture content');}
 const secret=path.join(source,'private.env');fs.writeFileSync(secret,'synthetic secret',{mode:0o600});
 const original=fs.chmodSync,calls=[],mask=process.umask(0o077),effectiveMask=process.umask();
 fs.chmodSync=function(file,mode){calls.push({file:path.resolve(file),mode});return original(file,mode);};
 try{
  const result=publishPublic(source,target),release=path.join(target,'releases',result.release);
  for(const dir of [target,path.join(target,'releases'),release,path.join(release,'news'),path.join(release,'assets'),path.join(release,'assets/fonts'),path.join(release,'assets/video')]){
   assert.ok(calls.some(call=>call.file===dir&&call.mode===0o755),'Missing explicit public directory permissions: '+dir);
   if(process.platform!=='win32')assert.equal(fs.statSync(dir).mode&0o777,0o755);
  }
  assert.equal(process.umask(),effectiveMask);if(process.platform!=='win32')assert.equal(effectiveMask,0o077);assert.ok(calls.every(call=>call.file.startsWith(target+path.sep)||call.file===target));
  assert.equal(fs.readFileSync(path.join(target,'current/index.html'),'utf8'),'fixture content');assert.equal(fs.existsSync(path.join(release,'private.env')),false);
  if(process.platform!=='win32'){assert.equal(fs.statSync(secret).mode&0o777,0o600);assert.equal(fs.statSync(path.join(release,'index.html')).mode&0o777,0o644);}
 }finally{fs.chmodSync=original;process.umask(mask);fs.rmSync(root,{recursive:true,force:true});}
});
