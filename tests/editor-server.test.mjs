import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import net from 'node:net';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
import {queueEntry} from '../auto/editorial-queue.mjs';
import {publicFiles} from '../auto/publish-public.mjs';
test('Editor: stale drafts cannot overwrite news; private files and foreign hosts are blocked',async()=>{
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'f90-editor-test-'));
 const free=net.createServer();free.listen(0,'127.0.0.1');await once(free,'listening');const port=free.address().port;await new Promise(r=>free.close(r));
 for(const file of ['auto/competition.mjs','auto/video-plan.mjs','league-badges.js','auto/metrika-stats.mjs','auto/source-evidence.mjs','reading.js','video-media.js','auto/quality.mjs','auto/required-facts.mjs','auto/ranking.mjs','auto/content-review.mjs','auto/article-archive.mjs','auto/editorial-queue.mjs','auto/editorial-review.mjs','auto/article-dates.mjs','auto/news-selection.mjs','server.mjs','auto/editor-publish.mjs','auto/editor-session.mjs','auto/editor-password.mjs','auto/editor-recovery.mjs','auto/dashboard.mjs','auto/telegram-preview.mjs']){
  await fs.mkdir(path.dirname(path.join(root,file)),{recursive:true});await fs.copyFile(new URL('../'+file,import.meta.url),path.join(root,file));
 }
 await fs.symlink(fileURLToPath(new URL('../node_modules',import.meta.url)),path.join(root,'node_modules'),'junction');
 await fs.writeFile(path.join(root,'articles.js'),'window.SITE={demo:false};window.ARTICLES=[{id:"one",title:"Initial"}];');
 await fs.writeFile(path.join(root,'auto/config.json'),JSON.stringify({telegram:{maxPerDay:1}}));
 const child=spawn(process.execPath,['server.mjs'],{cwd:root,env:{...process.env,PORT:String(port),SELECTEL_EDITOR:'0'},stdio:['ignore','pipe','pipe']});
 try{
  await Promise.race([once(child.stdout,'data'),new Promise((_,reject)=>setTimeout(()=>reject(Error('server start timeout')),5000).unref())]);
  const url='http://127.0.0.1:'+port;
  const headers={'x-admin':'1','content-type':'application/json'};
  assert.equal((await fetch(url+'/api/data')).status,403);
  assert.equal((await fetch(url+'/api/analytics',{headers})).status,401);
  assert.equal((await fetch(url+'/api/analytics')).status,403);
  const denied=await fetch(url+'/api/login',{method:'POST',headers,body:JSON.stringify({username:'invalid-user',password:'synthetic-test-only',client:'web-form-v3'})});
  assert.equal(denied.status,401);const failure=await denied.json();assert.match(failure.incident,/^[a-f0-9-]{36}$/);assert.equal(failure.error,'invalid credentials');assert.ok(!JSON.stringify(failure).includes('synthetic-test-only'));

  assert.equal((await fetch(url+'/auto/config.json')).status,404);
  assert.equal((await fetch(url+'/server.mjs')).status,404);
  const data=await(await fetch(url+'/api/data',{headers})).json();
  const invalidVideo=await fetch(url+'/api/save',{method:'POST',headers,body:JSON.stringify({...data,articles:[...data.articles,{id:'missing-video',type:'telegram',tg:'invalid'}]})});
  assert.equal(invalidVideo.status,400);assert.match((await invalidVideo.json()).error,/Видео недоступно/);
  assert.equal((await fetch(url+'/video-media.js')).status,200);
  const save=await fetch(url+'/api/save',{method:'POST',headers,body:JSON.stringify({...data,articles:[{id:'one',title:'Edited'}]})});
  assert.equal(save.status,200);const saved=await save.json();assert.notEqual(saved.revision,data.revision);
  const stale=await fetch(url+'/api/save',{method:'POST',headers,body:JSON.stringify(data)});assert.equal(stale.status,409);
  assert.match(await fs.readFile(path.join(root,'articles.js'),'utf8'),/Edited/);
  const foreign=await new Promise((resolve,reject)=>{import('node:http').then(({default:http})=>{http.get(url+'/api/data',{headers:{host:'attacker.test','x-admin':'1'}},res=>{res.resume();resolve(res.statusCode);}).on('error',reject);});});
  assert.equal(foreign,403);
  const draft=queueEntry({guid:'synthetic-editorial',source:'Test',link:'https://www.rfs.ru/news/test',text:'Факт'}, {id:'editorial-news',type:'news',title:'Проверенный факт',lede:'Содержательный ответ',body:[],background:[]},'Проверьте перед публикацией',null);
  const pendingFile=path.join(root,'auto/editorial-queue.json');await fs.writeFile(pendingFile,JSON.stringify([draft]));
  assert.equal((await fetch(url+'/api/editorial')).status,403);
  assert.equal((await fetch(url+'/auto/editorial-queue.json')).status,404);
  const pending=await(await fetch(url+'/api/editorial',{headers})).json();assert.equal(pending.items.length,1);assert.equal(pending.items[0].review.category,'other');assert.equal(await fs.readFile(pendingFile,'utf8'),JSON.stringify([draft]));
  assert.ok(!(await fs.readFile(path.join(root,'articles.js'),'utf8')).includes('editorial-news'));
  assert.equal((await fetch(url+'/api/editorial',{method:'POST',headers,body:JSON.stringify({action:'dismiss',id:draft.id,revision:'stale'})})).status,409);
  let current=await(await fetch(url+'/api/data',{headers})).json();
  const blankApproval=await fetch(url+'/api/save',{method:'POST',headers,body:JSON.stringify({...current,articles:current.articles.concat({...draft.draft,lede:''})})});assert.equal(blankApproval.status,400);
  assert.equal(JSON.parse(await fs.readFile(pendingFile)).length,1);
  const approved=await fetch(url+'/api/save',{method:'POST',headers,body:JSON.stringify({...current,articles:current.articles.concat(draft.draft)})});assert.equal(approved.status,200);assert.deepEqual((await approved.json()).resolvedReviews,[draft.id]);
  current=await(await fetch(url+'/api/data',{headers})).json();const published=current.articles.find(a=>a.id==='editorial-news');assert.equal(published.origin,'manual');assert.equal(published.editorialReviewId,undefined);assert.equal(JSON.parse(await fs.readFile(pendingFile)).length,0);
  const clip='assets/video/telegram-test_channel-123.mp4',clipFile=path.join(root,'.editorial-media',clip),bytes=Buffer.alloc(1200);bytes.write('ftyp',4);await fs.mkdir(path.dirname(clipFile),{recursive:true});await fs.writeFile(clipFile,bytes);
  const video=queueEntry({guid:'tg:test_channel/123',tg:'test_channel/123',source:'Test',link:'https://t.me/test_channel/123',text:'Видео'}, {id:'editorial-video',type:'telegram',tg:'test_channel/123',clip,mediaPending:true,poster:'https://cdn4.telesco.pe/file/test.jpg',posterUpdated:new Date().toISOString(),title:'Проверенный ролик',lede:'Событие в видео',body:[]},'Просмотрите видео',null);
  await fs.writeFile(pendingFile,JSON.stringify([video]));assert.ok(!publicFiles(root).includes(clip));
  assert.equal((await fetch(url+'/api/editorial-media?id='+video.id)).status,403);const media=await fetch(url+'/api/editorial-media?id='+video.id,{headers});assert.equal(media.status,200);assert.equal((await media.arrayBuffer()).byteLength,1200);
  const videoApproval=await fetch(url+'/api/save',{method:'POST',headers,body:JSON.stringify({...current,articles:current.articles.concat(video.draft)})});assert.equal(videoApproval.status,200);assert.ok(publicFiles(root).includes(clip));
  current=await(await fetch(url+'/api/data',{headers})).json();
  const secondVideo=await fetch(url+'/api/save',{method:'POST',headers,body:JSON.stringify({...current,articles:current.articles.concat({id:'second-video',type:'video',video:{src:clip},title:'Второе видео',lede:'Подпись',added:'2000-01-01T00:00:00Z'})})});assert.equal(secondVideo.status,400);assert.match((await secondVideo.json()).error,/Лимит видео/);
  const editVideo=await fetch(url+'/api/save',{method:'POST',headers,body:JSON.stringify({...current,articles:current.articles.map(a=>a.id==='editorial-video'?{...a,title:'Уточнённый заголовок видео'}:a)})});assert.equal(editVideo.status,200);
 }finally{if(child.exitCode===null){child.kill();await once(child,'exit');}await fs.rm(root,{recursive:true,force:true});}
});
