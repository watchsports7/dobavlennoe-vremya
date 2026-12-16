import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import net from 'node:net';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
test('Editor: stale drafts cannot overwrite news; private files and foreign hosts are blocked',async()=>{
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'f90-editor-test-'));
 const free=net.createServer();free.listen(0,'127.0.0.1');await once(free,'listening');const port=free.address().port;await new Promise(r=>free.close(r));
 for(const file of ['auto/source-evidence.mjs','reading.js','video-media.js','auto/quality.mjs','auto/required-facts.mjs','auto/content-review.mjs','auto/article-archive.mjs','server.mjs','auto/editor-publish.mjs','auto/editor-session.mjs','auto/editor-password.mjs','auto/editor-recovery.mjs','auto/dashboard.mjs','auto/telegram-preview.mjs']){
  await fs.mkdir(path.dirname(path.join(root,file)),{recursive:true});await fs.copyFile(new URL('../'+file,import.meta.url),path.join(root,file));
 }
 await fs.symlink(fileURLToPath(new URL('../node_modules',import.meta.url)),path.join(root,'node_modules'),'junction');
 await fs.writeFile(path.join(root,'articles.js'),'window.SITE={demo:false};window.ARTICLES=[{id:"one",title:"Initial"}];');
 const child=spawn(process.execPath,['server.mjs'],{cwd:root,env:{...process.env,PORT:String(port),SELECTEL_EDITOR:'0'},stdio:['ignore','pipe','pipe']});
 try{
  await Promise.race([once(child.stdout,'data'),new Promise((_,reject)=>setTimeout(()=>reject(Error('server start timeout')),5000).unref())]);
  const url='http://127.0.0.1:'+port;
  const headers={'x-admin':'1','content-type':'application/json'};
  assert.equal((await fetch(url+'/api/data')).status,403);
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
 }finally{if(child.exitCode===null){child.kill();await once(child,'exit');}await fs.rm(root,{recursive:true,force:true});}
});
