import fs from 'node:fs';
import path from 'node:path';
import {createHash,randomBytes,randomUUID,timingSafeEqual} from 'node:crypto';
import {editorConfigDir,hashEditorPassword,verifyEditorPassword} from './editor-password.mjs';

const digest=token=>createHash('sha256').update(token).digest('hex');
const tokenFile=directory=>path.join(directory,'editor-recovery.json');
function matches(record,token,now){
 if(!record||!Number.isFinite(record.expiresAt)||record.expiresAt<=now||typeof record.digest!=='string'||!/^[a-f0-9]{64}$/.test(record.digest))return false;
 return timingSafeEqual(Buffer.from(record.digest,'hex'),Buffer.from(digest(token),'hex'));
}
export function issueEditorRecovery({directory=editorConfigDir(),now=Date.now()}={}){
 fs.mkdirSync(directory,{recursive:true,mode:0o700});
 const token=randomBytes(32).toString('base64url');
 const file=tokenFile(directory),temporary=file+'.'+randomUUID();
 fs.writeFileSync(temporary,JSON.stringify({digest:digest(token),expiresAt:now+10*60*1000}),{mode:0o600,flag:'wx'});
 fs.renameSync(temporary,file);
 return token;
}
export async function completeEditorRecovery(token,password,{directory=editorConfigDir(),now=Date.now(),hashImpl=hashEditorPassword}={}){
 if(typeof token!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(token))return {ok:false,error:'recovery invalid'};
 if(typeof password!=='string'||password.length<12||Buffer.byteLength(password)>128||/[\r\n\0]/.test(password))return {ok:false,error:'password requirements'};
 const file=tokenFile(directory);let record;
 try{record=JSON.parse(fs.readFileSync(file,'utf8'));}catch{return {ok:false,error:'recovery invalid'};}
 if(!matches(record,token,now))return {ok:false,error:'recovery invalid'};
 const claim=file+'.claimed-'+randomUUID();
 try{fs.renameSync(file,claim);}catch{return {ok:false,error:'recovery invalid'};}
 let temporary;
 try{
  if(!matches(JSON.parse(fs.readFileSync(claim,'utf8')),token,now))return {ok:false,error:'recovery invalid'};
  const salt=randomBytes(12).toString('hex').slice(0,16),hash=await hashImpl(password,salt);
  if(!hash.startsWith('$6$'+salt+'$')||!/^[a-zA-Z0-9./]+$/.test(hash.slice(4+salt.length)))throw Error('Invalid generated hash');
  const target=path.join(directory,'editor-password.hash');temporary=target+'.'+randomUUID();
  fs.writeFileSync(temporary,'admin:'+hash+'\n',{mode:0o600,flag:'wx'});
  if(!await verifyEditorPassword('admin',password,{file:temporary,hashImpl}))throw Error('Password round trip failed');
  fs.renameSync(temporary,target);temporary=undefined;
  return {ok:true};
 }finally{
  fs.rmSync(claim,{force:true});if(temporary)fs.rmSync(temporary,{force:true});
 }
}
