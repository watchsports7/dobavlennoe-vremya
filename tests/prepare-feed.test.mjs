import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import vm from 'node:vm';
import {prepareFeed} from '../auto/prepare-feed.mjs';
test('Manual build restores only already published playable archive clips without changing dates, feed limit or site settings',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-prepare-feed-'));
 try{
  fs.mkdirSync(path.join(root,'auto'));fs.mkdirSync(path.join(root,'assets/video'),{recursive:true});
  const bytes=Buffer.alloc(1200);bytes.write('ftyp',4);const clip='assets/video/telegram-test_channel-123.mp4';fs.writeFileSync(path.join(root,clip),bytes);
  const news=Array.from({length:5},(_,i)=>({id:'news-'+i,type:'news'})),video={id:'video',type:'telegram',tg:'test_channel/123',clip,added:'2026-12-14T12:00:00Z'};
  fs.writeFileSync(path.join(root,'articles.js'),'// Existing header\nwindow.SITE={demo:false,name:"Original"};\nwindow.ARTICLES='+JSON.stringify(news)+';\n');
  fs.writeFileSync(path.join(root,'auto/config.json'),JSON.stringify({keepCards:5}));
  fs.writeFileSync(path.join(root,'auto/article-archive.json'),JSON.stringify([video,{...video,id:'draft',publicationStatus:'review'},{...video,id:'withdrawn',videoUnavailable:true}]));
  const result=prepareFeed(root);assert.equal(result.length,5);assert.deepEqual(result.find(a=>a.id==='video'),video);assert.ok(!result.some(a=>['draft','withdrawn'].includes(a.id)));
  const output=fs.readFileSync(path.join(root,'articles.js'),'utf8'),ctx={window:{}};vm.runInNewContext(output,ctx);assert.equal(ctx.window.SITE.name,'Original');assert.ok(output.startsWith('// Existing header\n'));
  prepareFeed(root);assert.equal(fs.readFileSync(path.join(root,'articles.js'),'utf8'),output,'A second publication must not rewrite unchanged feed data');
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
