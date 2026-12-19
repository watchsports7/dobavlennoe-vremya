import test from 'node:test';import assert from 'node:assert/strict';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {fileURLToPath} from 'node:url';import {execFile} from 'node:child_process';import {promisify} from 'node:util';
import vm from 'node:vm';
import {publicFiles} from '../auto/publish-public.mjs';
const exec=promisify(execFile),project=fileURLToPath(new URL('../',import.meta.url));
test('A full collector run holds a renamed schedule with new times instead of publishing a second round announcement',async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-schedule-run-'));
 try{
  fs.mkdirSync(path.join(root,'auto'));for(const name of fs.readdirSync(path.join(project,'auto')).filter(n=>n.endsWith('.mjs')))fs.copyFileSync(path.join(project,'auto',name),path.join(root,'auto',name));
  for(const name of ['reading.js','video-media.js','league-badges.js'])fs.copyFileSync(path.join(project,name),path.join(root,name));
  fs.symlinkSync(path.join(project,'node_modules'),path.join(root,'node_modules'),'junction');
  const existing={id:'original',type:'news',title:'16-й тур АПЛ стартует в выходные',league:'АПЛ',rubric:'Англия',lede:'Первые встречи состоятся в субботу.',body:[],added:new Date().toISOString()};
  fs.writeFileSync(path.join(root,'articles.js'),'window.SITE={demo:false};window.ARTICLES='+JSON.stringify([existing])+';');
  fs.writeFileSync(path.join(root,'auto/seen.json'),'[]');fs.writeFileSync(path.join(root,'auto/editorial-queue.json'),'[]');
  fs.writeFileSync(path.join(root,'auto/config.json'),JSON.stringify({enabled:true,maxPerRun:2,maxPerHour:3,maxAgeHours:6,maxAttempts:4,keepCards:120,sources:[{name:'Спорт-Экспресс',url:'https://www.sport-express.ru/services/materials/news/se/'}],exclude:[],photos:{enabled:false},rubrics:{enabled:['Англия']},research:{enabled:false},editorial:{enabled:false,maxDraftsPerRun:3},telegram:{enabled:false}}));
  fs.writeFileSync(path.join(root,'mock.mjs'),`
   import os from 'node:os';os.homedir=()=>process.cwd();
   globalThis.fetch=async(url)=>{
    if(url==='https://www.sport-express.ru/services/materials/news/se/')return new Response('<rss><channel><item><title>Расписание матчей 16-го тура АПЛ</title><description>Матчи 16-го тура АПЛ пройдут в выходные. Начало встречи Севера с Маяком — 19:00 МСК.</description><link>https://www.sport-express.ru/test/schedule</link><guid>schedule-update</guid><category>Футбол</category><category>Англия</category><pubDate>'+new Date().toUTCString()+'</pubDate></item></channel></rss>');
    if(url.endsWith('robots.txt'))return new Response('User-agent: *\\nDisallow: /\\nAllow: /services/materials/news/se/');
    if(url.startsWith('https://www.sports.ru/'))return new Response('<html></html>');
    throw Error('Unexpected request: '+url);
   };
  `);
  const result=await exec(process.execPath,['--import','./mock.mjs','auto/run.mjs'],{cwd:root,env:{...process.env,AUTO_MOCK:'1'},timeout:15000});
  const pending=JSON.parse(fs.readFileSync(path.join(root,'auto/editorial-queue.json'),'utf8'));assert.equal(pending.length,1);assert.match(pending[0].reason,/Уточнение уже опубликованного расписания/);assert.ok(pending[0].draft.lede.includes('19:00'));
  const context={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'articles.js'),'utf8'),context);assert.equal(context.window.ARTICLES.filter(a=>!a.supersededBy).length,1);assert.match(result.stdout,/на проверку:/);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
for(const reviewVideos of [true,false])test(reviewVideos?'A full bot run queues a sensitive story and video when video review is enabled':'A full bot run publishes a checked video automatically while sensitive news still require review',async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-editorial-run-'));
 try{
  fs.mkdirSync(path.join(root,'auto'));
  for(const name of fs.readdirSync(path.join(project,'auto')).filter(n=>n.endsWith('.mjs')))fs.copyFileSync(path.join(project,'auto',name),path.join(root,'auto',name));
  for(const name of ['reading.js','video-media.js','league-badges.js'])fs.copyFileSync(path.join(project,name),path.join(root,name));
  fs.symlinkSync(path.join(project,'node_modules'),path.join(root,'node_modules'),'junction');
  const existing=[1,2].map(n=>({id:'existing-'+n,type:'news',title:'Ранее опубликованный материал '+n,lede:'Сведения.',body:[],origin:'auto',added:new Date().toISOString()}));
  Object.assign(existing[0],{title:'«Монако» продлил контракт с Бруннером',lede:'Парис Бруннер продлил контракт с «Монако».',rubric:'Франция'});
  Object.assign(existing[1],{rubric:'Россия',title:'Transfermarkt: стоимость состава Ростова выросла'});
  fs.writeFileSync(path.join(root,'articles.js'),'window.SITE={demo:false};window.ARTICLES='+JSON.stringify(existing)+';');
  fs.writeFileSync(path.join(root,'auto/seen.json'),'[]');fs.writeFileSync(path.join(root,'auto/editorial-queue.json'),'[]');
  fs.writeFileSync(path.join(root,'auto/config.json'),JSON.stringify({enabled:true,model:'synthetic-test',maxPerRun:2,maxPerHour:3,maxAgeHours:6,maxAttempts:8,keepCards:120,sources:[{name:'Спорт-Экспресс',url:'https://www.sport-express.ru/services/materials/news/se/'}],exclude:[],photos:{enabled:false},rubrics:{enabled:['Россия']},research:{enabled:false},editorial:{enabled:true,maxCandidates:24,minScore:60,reviewSensitive:true,reviewVideos,maxDraftsPerRun:3,valuationCoverage:{enabled:true,windowHours:6,maxPerRubric:1}},telegram:{enabled:true,maxPerRun:1,maxPerDay:1,maxAgeHours:72,maxAttempts:8,channels:[{name:'Test',user:'test_channel'}]}}));
  fs.writeFileSync(path.join(root,'mock.mjs'),`
   import os from 'node:os';os.homedir=()=>process.cwd();
   const now=new Date().toISOString();
   const video='<div class="tgme_widget_message_wrap"><div class="tgme_widget_message" data-post="test_channel/123"><a class="tgme_widget_message_video_player"><i class="tgme_widget_message_video_thumb" style="background-image:url(https://cdn4.telesco.pe/file/cover.jpg)"></i><div class="tgme_widget_message_video_wrap" style="padding-top:56.25%"></div><video src="https://cdn4.telesco.pe/file/test.mp4"></video></a><div class="tgme_widget_message_text">Игроки Зенита провели тренировку перед матчем РПЛ.</div><time datetime="'+now+'"></time></div></div>';
   globalThis.fetch=async(url,options={})=>{
    if(url==='https://www.sport-express.ru/services/materials/news/se/')return new Response('<rss><channel>'+['Тренер Зенита рассказал о переговорах','Вратарь Зенита поделился привычками','Зенит продлил контракт с Петровым до 2029 года','Зенит продлил контракт с Ивановым до 2029 года','Кисляк возглавил список самых подорожавших игроков РПЛ по версии Transfermarkt','Вендел возглавил список самых подешевевших игроков РПЛ по версии Transfermarkt','Парис Бруннер продлил контракт с «Монако» до 2030 года'].map((title,i)=>'<item><title>'+title+'</title><description>'+title+'</description><link>https://www.sport-express.ru/test/'+i+'</link><guid>source-'+i+'</guid><category>Футбол</category><category>РПЛ</category><pubDate>'+now+'</pubDate></item>').join('')+'</channel></rss>');
    if(url.endsWith('robots.txt'))return new Response('User-agent: *\\nDisallow: /\\nAllow: /services/materials/news/se/');
    if(url.startsWith('https://t.me/'))return new Response(video);
    if(url.startsWith('https://cdn4.telesco.pe/')){const data=Buffer.alloc(1200);data.write('ftyp',4);return new Response(data,{headers:{'content-type':'video/mp4'}});}
    if(url.startsWith('https://www.sports.ru/'))return new Response('<html></html>');
    if(url==='https://api.anthropic.com/v1/messages'){
     const request=JSON.parse(options.body);let payload;try{payload=JSON.parse(request.messages[0].content);}catch{}
     let result;
     if(payload?.candidates)result={items:payload.candidates.map(row=>({id:row.id,importance:row.title.includes('переговорах')?3:/контракт|Transfermarkt/.test(row.title)?2:1,novelty:2,usefulness:2,event:/контракт|Transfermarkt/.test(row.title)?'decision':'interview',action:/контракт|Transfermarkt/.test(row.title)?'publish':'review',reason:'Проверенный редакционный отбор'}))};
     else if(payload?.card)result={supported:true,complete:true,issues:[]};
     else if(payload?.requirements)result={available:false,question:'Что именно сообщил тренер?',answer:'',evidence:'',reason:'В анонсе нет ответа'};
     else if(request.messages[0].content.includes('контракт')){const title=request.messages[0].content.match(/Заголовок: (.+)/)[1];result={skip:false,type:'news',cat:'Новости',title,lede:title,body:[],background:[]};}
     else result={skip:false,type:'news',cat:'Новости',title:'Зенит провёл тренировку',lede:'Игроки Зенита провели тренировку перед матчем.',body:[],background:[]};
     return Response.json({stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify(result)}]});
    }
    throw Error('Unexpected network request: '+url);
   };
  `);
  const result=await exec(process.execPath,['--import','./mock.mjs','auto/run.mjs'],{cwd:root,env:{...process.env,AI_PROVIDER:'anthropic',ANTHROPIC_API_KEY:'synthetic-test-only',AUTO_MOCK:''},timeout:15000});
  assert.match(result.stdout,/на проверку:/);assert.match(result.stdout,/редакционный отбор/);
  assert.match(result.stdout,/отложено: Кисляк/);assert.match(result.stdout,/отложено: Вендел/);
  const selection=JSON.parse(result.stdout.split('\n').find(line=>line.startsWith('[auto] отбор: ')).slice('[auto] отбор: '.length));assert.equal(selection.filter(row=>row.action==='defer').length,2);
  const seen=JSON.parse(fs.readFileSync(path.join(root,'auto/seen.json')));assert.ok(!seen.includes('source-4'));assert.ok(!seen.includes('source-5'));
  const queue=JSON.parse(fs.readFileSync(path.join(root,'auto/editorial-queue.json')));assert.equal(queue.length,reviewVideos?3:2);assert.equal(queue.some(q=>q.kind==='video'&&q.draft.clip),reviewVideos);assert.ok(queue.some(q=>q.kind==='news'&&q.draft.lede===''));assert.ok(queue.some(q=>q.draft.title.includes('Бруннер')&&q.draft.lede.includes('2030')));
  const published=fs.readFileSync(path.join(root,'articles.js'),'utf8');assert.ok(!published.includes('Тренер Зенита рассказал'));assert.equal(published.includes('test_channel/123'),!reviewVideos);assert.equal((published.match(/"origin": "auto"/g)||[]).length,reviewVideos?3:4);assert.match(published,/продлил контракт/);assert.ok(!published.includes('2030'));
  const context={window:{}};vm.runInNewContext(published,context);assert.ok(context.window.ARTICLES.every(a=>a.competitionId));assert.ok(context.window.ARTICLES.some(a=>a.competitionId==='rpl'));
  if(reviewVideos){
  const queuedVideo=queue.find(q=>q.kind==='video').draft,clip=queuedVideo.clip;assert.equal(queuedVideo.mediaPending,true);assert.ok(fs.existsSync(path.join(root,'.editorial-media',clip)));assert.ok(!fs.existsSync(path.join(root,clip)));assert.ok(!publicFiles(root).includes(clip));
  }else{
   const video=context.window.ARTICLES.find(a=>a.type==='telegram');assert.ok(video);assert.equal(video.mediaPending,undefined);assert.ok(fs.existsSync(path.join(root,video.clip)));assert.ok(publicFiles(root).includes(video.clip));assert.equal(queue.filter(q=>q.kind==='video').length,0);
   const config=JSON.parse(fs.readFileSync(path.join(root,'auto/config.json')));assert.equal(config.telegram.maxPerDay,1);
   const mockFile=path.join(root,'mock.mjs');fs.writeFileSync(mockFile,fs.readFileSync(mockFile,'utf8').replaceAll('test_channel/123','test_channel/124'));
   const second=await exec(process.execPath,['--import','./mock.mjs','auto/run.mjs'],{cwd:root,env:{...process.env,AI_PROVIDER:'anthropic',ANTHROPIC_API_KEY:'synthetic-test-only',AUTO_MOCK:''},timeout:15000});assert.match(second.stdout,/лимит видео за день по Москве достигнут/);
   const next={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'articles.js'),'utf8'),next);assert.equal(next.window.ARTICLES.filter(a=>a.type==='telegram').length,1);
  }
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
