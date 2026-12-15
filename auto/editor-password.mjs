import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawn} from 'node:child_process';
import {timingSafeEqual} from 'node:crypto';
export async function verifyEditorPassword(username,password,{file=path.join(os.homedir(),'.config/football90/editor-password.hash'),hashImpl}={}){
 if(username!=='admin'||typeof password!=='string'||!password||Buffer.byteLength(password)>512||/[\r\n\0]/.test(password))return false;
 let saved;try{saved=fs.readFileSync(file,'utf8').trim();}catch{throw Error('Проверка пароля ещё не настроена');}
 if(!saved.startsWith('admin:'))throw Error('Неверный формат файла пароля');
 const stored=saved.slice(6),match=stored.match(/^\$6\$([a-zA-Z0-9./]{1,16})\$[a-zA-Z0-9./]+$/);
 if(!match)throw Error('Неверный формат хеша пароля');
 const hash=hashImpl?await hashImpl(password,match[1]):await new Promise((resolve,reject)=>{
  const child=spawn('openssl',['passwd','-6','-salt',match[1],'-stdin'],{stdio:['pipe','pipe','ignore']});let output='';
  const timer=setTimeout(()=>{child.kill();reject(Error('Проверка пароля заняла слишком много времени'));},10000);
  child.on('error',()=>{clearTimeout(timer);reject(Error('Проверка пароля недоступна'));});
  child.stdout.on('data',b=>output+=b.toString());
  child.on('close',code=>{clearTimeout(timer);code===0?resolve(output.trim()):reject(Error('Ошибка проверки пароля'));});
  child.stdin.on('error',()=>{});child.stdin.end(password+'\n');
 });
 const a=Buffer.from(stored),b=Buffer.from(hash);return a.length===b.length&&timingSafeEqual(a,b);
}
