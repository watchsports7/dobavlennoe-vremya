import {execFile,spawn} from 'node:child_process';
import {promisify} from 'node:util';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
const exec=promisify(execFile);
export async function editorLock(){
 const dir=path.join(os.homedir(),'.local/state/football90');fs.mkdirSync(dir,{recursive:true});
 return new Promise((resolve,reject)=>{
  const child=spawn('flock',['-n',path.join(dir,'run.lock'),'sh','-c','echo LOCKED; cat >/dev/null'],{stdio:['pipe','pipe','ignore']});
  let acquired=false;
  child.stdin.on('error',()=>{});
  child.once('error',reject);
  child.stdout.once('data',()=>{acquired=true;resolve(()=>{child.stdin.end();});});
  child.once('exit',()=>{if(!acquired)reject(Object.assign(Error('Бот сейчас обновляет сайт. Попробуйте сохранить через несколько минут.'),{status:409}));});
 });
}
async function git(root,args){return (await exec('git',args,{cwd:root,timeout:90000,env:{...process.env,GIT_TERMINAL_PROMPT:'0',GIT_SSH_COMMAND:'ssh -o BatchMode=yes -o ConnectTimeout=15'}})).stdout.trim();}
export async function syncEditor(root){
 try{await git(root,['pull','--rebase','origin','main']);}
 catch{throw Error('Не удалось синхронизировать GitHub. Правки из формы не записаны; проверьте журнал редактора.');}
}
export async function publishEditor(root){
 await exec(process.execPath,['auto/build-pages.mjs'],{cwd:root,timeout:30000});
 const files=['article-links.js','auto/article-urls.json','articles.js','auto/config.json','auto/article-archive.json','auto/editorial-queue.json','assets/img','assets/news','assets/video','news','sections','teams','guides','insights','digest','sitemap.xml'].filter(f=>fs.existsSync(path.join(root,f)));
 try{
  await git(root,['add','-A','--',...files]);
  if(await git(root,['diff','--cached','--name-only']))await git(root,['commit','-m','Редактор: обновить новости']);
  await git(root,['pull','--rebase','origin','main']);
  await git(root,['push','origin','main']);
  await exec(process.execPath,['auto/publish-public.mjs'],{cwd:root,timeout:90000});
 }catch{throw Error('Изменения сохранены на сервере, но публикация или проверка сайта не завершилась. Проверьте журнал перед повторным сохранением.');}
}
