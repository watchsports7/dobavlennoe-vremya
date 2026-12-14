// Запуск сборщика новостей с отчётом для редактора. Ключи в отчёт не попадают.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {spawn} from 'node:child_process';import readline from 'node:readline';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),file=path.join(root,'auto/status.json');
let previous={};try{previous=JSON.parse(fs.readFileSync(file,'utf8'));}catch{}
const config=JSON.parse(fs.readFileSync(path.join(root,'auto/config.json'),'utf8'));
const status={runId:process.env.GITHUB_RUN_ID||null,usage:{inputTokens:0,outputTokens:0},photos:0,started:new Date().toISOString(),lastSuccess:previous.lastSuccess||null,state:'running',published:0,rejected:0,events:[]};
fs.writeFileSync(file,JSON.stringify(status,null,2));
const child=spawn(process.execPath,[path.join(root,'auto/run.mjs')],{cwd:root,env:process.env,stdio:['ignore','pipe','pipe']});
function line(text){console.log(text);const clean=text.replace(/^\[auto\]\s*/,'');if(clean.startsWith('модель: ')){try{const u=JSON.parse(clean.slice(8));status.usage.inputTokens+=u.inputTokens||0;status.usage.outputTokens+=u.outputTokens||0;}catch{}}if(clean.startsWith('фото события:'))status.photos++;if(/^(добавлено:|видео добавлено:)/.test(clean))status.published++;if(/^(отклонено:|видео отклонено:)/.test(clean)){status.rejected++;status.events.push({kind:'skipped',text:clean.slice(0,280)});}if(/^(ошибка|сбой:)/.test(clean))status.events.push({kind:'error',text:clean.replace(/API (\d+):[\s\S]*/,'API $1').slice(0,180)});}
readline.createInterface({input:child.stdout}).on('line',line);readline.createInterface({input:child.stderr}).on('line',line);
child.on('error',()=>{status.state='error';status.finished=new Date().toISOString();status.events.push({kind:'error',text:'Не удалось запустить сборщик'});fs.writeFileSync(file,JSON.stringify(status,null,2));process.exitCode=1;});
child.on('close',code=>{status.state=config.enabled?(code===0?(status.events.some(e=>e.kind==='error')?'warning':'success'):'error'):'paused';status.finished=new Date().toISOString();if(status.state==='success')status.lastSuccess=status.finished;status.events=status.events.slice(-50);fs.writeFileSync(file,JSON.stringify(status,null,2)+'\n');process.exitCode=code===0?0:1;});
