import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
const defaultDir=()=>path.join(os.homedir(),'.local','state','football90','source-evidence');
const validId=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,160}$/.test(id);
const hash=item=>createHash('sha256').update(String(item.title)+'\n'+String(item.text)+(item.supportingSources?.length?'\n'+JSON.stringify({primaryText:item.primaryText,supportingSources:item.supportingSources}):'')+(item.answerBrief?'\n'+JSON.stringify(item.answerBrief):'')+(item.rankingBrief?'\n'+JSON.stringify(item.rankingBrief):'')).digest('hex');
export function publicSourceSnapshot(item){return {title:item.title,text:String(item.feedText??item.text??'').slice(0,300),cats:item.cats||[]};}
export function saveSourceEvidence(id,item,dir=defaultDir()){
 if(!validId(id))throw Error('Invalid evidence ID');
 const proof={...item.sourceProof,hash:hash(item),url:item.sourceProof?.url||item.link,checkedAt:item.sourceProof?.checkedAt||new Date().toISOString()};
 fs.mkdirSync(dir,{recursive:true,mode:0o700});
 const file=path.join(dir,id+'.json');
 fs.writeFileSync(file+'.tmp',JSON.stringify({title:item.title,text:item.text,cats:item.cats||[],...(item.supportingSources?.length?{primaryText:item.primaryText,supportingSources:item.supportingSources}:{}),...(item.answerBrief?{answerBrief:item.answerBrief}:{}),...(item.rankingBrief?{rankingBrief:item.rankingBrief}:{}),proof}),{mode:0o600});fs.renameSync(file+'.tmp',file);
 // Bound local evidence retention. No originals are committed or exported to the site.
 const cutoff=Date.now()-30*86400000;
 for(const name of fs.readdirSync(dir).filter(n=>/^[a-zA-Z0-9_-]+\.json$/.test(n))){const target=path.resolve(dir,name);if(path.dirname(target)===path.resolve(dir)&&fs.lstatSync(target).isFile()&&fs.statSync(target).mtimeMs<cutoff)fs.unlinkSync(target);}
 return proof;
}
export function readSourceEvidence(id,proof,dir=defaultDir()){
 if(!validId(id)||!proof?.hash)return null;
 try{const saved=JSON.parse(fs.readFileSync(path.join(dir,id+'.json'),'utf8'));return saved.proof?.hash===proof.hash&&hash(saved)===proof.hash?saved:null;}catch{return null;}
}
