import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {checkPublicRelease} from '../auto/check-public-release.mjs';
test('Public release check detects an older app, missing media and HTML responses masquerading as MP4',async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-release-check-'));
 try{
  const clip='assets/video/telegram-test_channel-123.mp4',video={id:'video',type:'telegram',tg:'test_channel/123',clip};
  const articles=[{id:'news',type:'news',title:'Команда выиграла матч',lede:'Команды и счёт.',added:'2026-12-19T12:00:00Z'},video];
  const files={'index.html':'<html>release</html>','app.js':'// current','highlights.js':'// selection','reading.js':'// reading','league-badges.js':'// leagues','articles.js':'window.ARTICLES='+JSON.stringify(articles)+';','styles.css':'/* current */','sw.js':"const CACHE='f90-app-v39';"};
  for(const [file,data] of Object.entries(files))fs.writeFileSync(path.join(root,file),data);
  fs.mkdirSync(path.join(root,'assets/video'),{recursive:true});const bytes=Buffer.alloc(1200);bytes.write('ftyp',4);fs.writeFileSync(path.join(root,clip),bytes);
  let mode='ok',requests=[];const fetchImpl=async(url,options)=>{
   const file=new URL(url).pathname.slice(1);requests.push({file,options});
   if(file===clip){if(mode==='missing')return new Response('missing',{status:404});if(mode==='html')return new Response('<html>not video</html>');return new Response(bytes.subarray(0,32),{status:206});}
   return new Response(file==='app.js'&&mode==='old'?'// older':files[file]);
  };
  const run=()=>checkPublicRelease({root,fetchImpl,now:Date.parse('2026-12-19T13:00:00Z'),log:()=>{}});
  const report=await run();assert.equal(report.ok,true);assert.equal(report.highlights,1);assert.equal(report.videos,1);assert.equal(report.appVersion,'f90-app-v39');assert.equal(requests.find(r=>r.file===clip).options.headers.Range,'bytes=0-31');
  mode='old';assert.match((await run()).issues.join(' '),/app.js/);
  mode='missing';assert.match((await run()).issues.join(' '),/HTTP 404/);
  mode='html';assert.match((await run()).issues.join(' '),/MP4/);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
