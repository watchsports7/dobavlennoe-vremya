// Локальная панель управления. Авторизация используется из Git Credential Manager.
import {execFile} from 'node:child_process';
const REPO='watchsports7/dobavlennoe-vremya';const BASE='https://api.github.com/repos/'+REPO;
async function github(url,options={}){const response=await fetch(BASE+url,{...options,headers:{accept:'application/vnd.github+json','user-agent':'Football90-Editor','cache-control':'no-cache',...options.headers},signal:AbortSignal.timeout(20000)});if(!response.ok){const e=new Error(response.status===401||response.status===403?'Нет доступа GitHub. Войдите в аккаунт при следующем git push.':'GitHub вернул '+response.status);e.status=response.status;throw e;}return response.json();}
async function content(file){const d=await github('/contents/'+file+'?ref=main');return {sha:d.sha,data:JSON.parse(Buffer.from(d.content.replace(/\s/g,''),'base64').toString('utf8'))};}
export async function botStatus(){const [config,runs,report]=await Promise.all([content('auto/config.json'),github('/actions/workflows/auto-news.yml/runs?per_page=30'),content('auto/status.json').catch(()=>({data:null}))]);return {enabled:config.data.enabled,report:report.data,scheduleConfirmed:(runs.workflow_runs||[]).some(r=>r.event==='schedule'),runs:(runs.workflow_runs||[]).map(r=>({name:r.name,status:r.status,result:r.conclusion,event:r.event,date:r.created_at,url:r.html_url})),url:'https://github.com/'+REPO+'/actions/workflows/auto-news.yml'};}
let busy=false;
export async function setBotEnabled(root,enabled){
 if(typeof enabled!=='boolean')throw Error('Нужно указать enabled: true или false');if(busy)throw Error('Предыдущее изменение ещё сохраняется');busy=true;
 try{
  const c=await content('auto/config.json');if(c.data.enabled===enabled)return {ok:true,enabled};
  // execFile has no stdin option: use a pipe without writing credentials to disk.
  const credentials=await new Promise((resolve,reject)=>{
   const child=execFile('git',['credential','fill'],{cwd:root,env:{...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'Never'},timeout:15000},(err,stdout)=>{if(err)return reject(Error('Не найдена сохранённая авторизация GitHub. Выполните git push и войдите в аккаунт.'));resolve(Object.fromEntries(stdout.trim().split('\n').map(line=>{const i=line.indexOf('=');return [line.slice(0,i),line.slice(i+1).trim()];})));});
   child.stdin.on('error',()=>{});
   child.stdin.end('protocol=https\nhost=github.com\n\n');
  });
  if(!credentials.password)throw Error('Не найдена сохранённая авторизация GitHub');
  c.data.enabled=enabled;
  await github('/contents/auto/config.json',{method:'PUT',headers:{authorization:'Basic '+Buffer.from((credentials.username||'git')+':'+credentials.password).toString('base64'),'content-type':'application/json'},body:JSON.stringify({message:enabled?'Включить автопубликацию из редактора':'Приостановить автопубликацию из редактора',content:Buffer.from(JSON.stringify(c.data,null,2)+'\n').toString('base64'),sha:c.sha,branch:'main'})});
  return {ok:true,enabled};
 }finally{busy=false;}
}
