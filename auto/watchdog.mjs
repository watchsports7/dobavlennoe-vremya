// Резервный запуск использует сохранённый вход GitHub. Ключ Claude остаётся только в Actions.
import {execFile} from 'node:child_process';
const ROOT=new URL('..',import.meta.url);
const BASE='https://api.github.com/repos/watchsports7/dobavlennoe-vremya';
const headers={accept:'application/vnd.github+json','user-agent':'Football90-watchdog'};
async function get(endpoint){let last;for(let i=0;i<3;i++){try{const r=await fetch(BASE+endpoint,{headers,signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error('GitHub '+r.status);return await r.json();}catch(e){last=e;if(i<2)await new Promise(r=>setTimeout(r,1000));}}throw last;}
const settings=await get('/contents/auto/config.json?ref=main');
const config=JSON.parse(Buffer.from(settings.content.replace(/\s/g,''),'base64').toString('utf8'));
if(!config.enabled){console.log(JSON.stringify({action:'paused',message:'Публикация выключена владельцем'}));process.exit(0);}
const data=await get('/actions/workflows/auto-news.yml/runs?per_page=30');
const runs=data.workflow_runs||[],scheduled=runs.filter(r=>r.event==='schedule').slice(0,3);
const healthy=scheduled.length===3&&scheduled.every(r=>r.conclusion==='success'&&Date.now()-Date.parse(r.created_at)<24*3600000);
if(healthy){console.log(JSON.stringify({action:'healthy',scheduleHealthy:true,message:'Три последних плановых запуска успешны, резерв больше не требуется'}));process.exit(0);}
const active=runs.find(r=>['queued','in_progress','waiting','requested','pending'].includes(r.status));
if(active){console.log(JSON.stringify({action:'busy',run:active.id,message:'Сборщик уже запущен или находится в очереди'}));process.exit(0);}
const last=runs.find(r=>r.conclusion==='success');
if(last&&Date.now()-Date.parse(last.created_at)<45*60000){console.log(JSON.stringify({action:'fresh',run:last.id,message:'Недавний успешный запуск есть'}));process.exit(0);}
if(!process.argv.includes('--dispatch')){console.log(JSON.stringify({action:'would-dispatch',scheduleHealthy:false,message:'Нужен резервный запуск'}));process.exit(0);}
const credential=await new Promise((resolve,reject)=>{
 const child=execFile('git',['credential','fill'],{cwd:ROOT,env:{...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'Never'},timeout:15000},(e,s)=>{if(e)return reject(Error('Не найдена сохранённая авторизация GitHub'));resolve(Object.fromEntries(s.trim().split('\n').map(l=>{const p=l.indexOf('=');return [l.slice(0,p),l.slice(p+1).trim()];})));});
 child.stdin.on('error',()=>{});child.stdin.end('protocol=https\nhost=github.com\n\n');
});
const r=await fetch(BASE+'/actions/workflows/auto-news.yml/dispatches',{method:'POST',headers:{...headers,authorization:'Basic '+Buffer.from(credential.username+':'+credential.password).toString('base64'),'content-type':'application/json'},body:JSON.stringify({ref:'main'}),signal:AbortSignal.timeout(20000)});
if(r.status!==204)throw Error('Не удалось запустить сборщик: GitHub '+r.status);
console.log(JSON.stringify({action:'dispatched',scheduleHealthy:false,message:'Резервный запуск отправлен'}));
