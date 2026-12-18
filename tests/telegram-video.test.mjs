import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import '../video-media.js';
import {parseTelegramPreview,videoSource,cachedTelegramVideo,cacheTelegramVideo,prepareTelegramVideo} from '../auto/telegram-preview.mjs';
import {articlePage,buildPages} from '../auto/build-pages.mjs';
import {publicFiles} from '../auto/publish-public.mjs';

const post='test_channel/123';
const poster='https://cdn4.telesco.pe/file/cover.jpg';
const stream='https://cdn4.telesco.pe/file/test.mp4?token=synthetic';
const wrap=body=>'<div class="tgme_widget_message" data-post="'+post+'">'+body+'</div>';
const video=wrap('<a class="tgme_widget_message_video_player"><i class="tgme_widget_message_video_thumb" style="background-image:url(\''+poster+'\')"></i><video src="'+stream+'"></video></a>');
const unavailable=wrap('<a class="tgme_widget_message_video_player not_supported"><i class="tgme_widget_message_video_thumb" style="background-image:url(\''+poster+'\')"></i><span>Media is too big</span></a>');
function mp4(){const buffer=Buffer.alloc(1200);buffer.writeUInt32BE(24,0);buffer.write('ftyp',4);return buffer;}

test('Telegram web limits do not become playable clips and neighbouring posts are not substituted',()=>{
 const other=video.replace(post,'test_channel/124');
 const result=parseTelegramPreview(unavailable+other,post);
 assert.equal(result.poster,poster);assert.equal(result.stream,null);assert.equal(result.reason,'telegram-web-limit');
 assert.equal(parseTelegramPreview(other,post).reason,'post-unavailable');
 assert.equal(videoSource('<video><source src="'+stream+'"></video>'),stream);
 assert.equal(videoSource('<video class="blured" src="'+stream+'"></video>'),null);
 assert.equal(F90Video.mediaUrl('https://user:password@cdn4.telesco.pe/file/test.mp4'),null);
 assert.equal(F90Video.mediaUrl('https://telesco.pe.evil.test/file/test.mp4'),null);
});

test('A poster without a video never enters the feed or the video directory',()=>{
 const missing={id:'missing',type:'telegram',tg:post,title:'Нет файла',poster};
 const playable={...missing,id:'playable',clip:'assets/video/telegram-test_channel-123.mp4'};
 assert.equal(F90Video.visible(missing),false);assert.equal(F90Video.visible(playable),true);
 assert.equal(F90Video.visible({...playable,videoUnavailable:true}),false);
 assert.equal(F90Video.visible({id:'news',type:'news'}),true);
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-video-pages-'));
 try{
  fs.writeFileSync(path.join(root,'articles.js'),'window.ARTICLES='+JSON.stringify([missing,playable])+';');buildPages(root);
  const index=fs.readFileSync(path.join(root,'news/index.html'),'utf8');
  assert.ok(!index.includes('news/missing.html'));assert.ok(index.includes('news/net-fayla-2.html'));
  assert.ok(fs.existsSync(path.join(root,'news/missing.html')));
  const original=articlePage(missing);assert.ok(original.includes('Видео доступно в Telegram:'));assert.ok(!original.includes('<video'));
  assert.ok(articlePage(playable).includes('<video controls'));
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});

test('Publication needs a saved MP4; an expiring external link is not enough',async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-video-prepare-'));
 try{
  const calls=[];
  const ready=await prepareTelegramVideo({type:'telegram',tg:post},{root,fetchImpl:async url=>{calls.push(url);return url.startsWith('https://t.me/')?new Response(video):new Response(mp4(),{headers:{'content-type':'video/mp4'}});}});
  assert.equal(calls.length,2);assert.equal(ready.clip,'assets/video/telegram-test_channel-123.mp4');assert.equal(ready.stream,undefined);assert.equal(ready.videoUnavailable,undefined);
  assert.equal(cachedTelegramVideo(post,{root}),ready.clip);
  const cached=await prepareTelegramVideo({...ready,videoUnavailable:true},{root,fetchImpl:async()=>{throw Error('Network should not be needed');}});
  assert.equal(cached.videoUnavailable,undefined);assert.equal(cached.clip,ready.clip);
  fs.writeFileSync(path.join(root,ready.clip),'partial');assert.equal(cachedTelegramVideo(post,{root}),null);
  const limited=await prepareTelegramVideo(ready,{root,fetchImpl:async()=>new Response(unavailable)});
  assert.equal(limited.clip,undefined);assert.equal(limited.videoUnavailable,true);assert.equal(limited.videoIssue,'telegram-web-limit');
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});

test('Failed, invalid and oversized video downloads cannot be published as working clips',async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-video-invalid-'));
 try{
  for(const reply of [()=>new Response('not found',{status:404}),()=>new Response('<html>not a video</html>',{headers:{'content-type':'text/html'}}),()=>new Response(mp4(),{headers:{'content-type':'video/mp4','content-length':'99999999'}}),()=>new Response(Buffer.alloc(1200),{headers:{'content-type':'video/mp4'}})]){
   const ready=await prepareTelegramVideo({tg:post,stream},{root,force:true,fetchImpl:async url=>url.startsWith('https://t.me/')?new Response(video):reply()});
   assert.equal(ready.videoUnavailable,true);assert.equal(ready.clip,undefined);assert.equal(ready.stream,undefined);assert.equal(cachedTelegramVideo(post,{root}),null);
  }
  let calls=0;assert.equal(await cacheTelegramVideo('../outside/123',stream,{root,fetchImpl:async()=>{calls++;}}),null);assert.equal(calls,0);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});

test('Media checks are available before rendering and exported with the site',()=>{
 const index=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const scripts=[...index.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map(m=>new URL(m[1],'https://90plus.ru/').pathname);
 assert.ok(scripts.includes('/video-media.js')&&scripts.includes('/app.js'));
 assert.ok(scripts.indexOf('/video-media.js')<scripts.indexOf('/app.js'));
 assert.ok(publicFiles(fileURLToPath(new URL('../',import.meta.url))).includes('video-media.js'));
});
