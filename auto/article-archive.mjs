import fs from 'node:fs';
import path from 'node:path';
const valid=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]+$/.test(id);
export function readArchive(root){
 const file=path.join(root,'auto/article-archive.json');
 if(!fs.existsSync(file))return [];
 const value=JSON.parse(fs.readFileSync(file,'utf8'));
 if(!Array.isArray(value)||value.some(a=>!valid(a.id)))throw Error('Некорректный архив новостей');
 return value;
}
export function updateArchive(root,articles,{remove=[]}={}){
 const entries=new Map(readArchive(root).map(a=>[a.id,a]));
 for(const a of articles){if(!valid(a.id))throw Error('Некорректный ID новости');entries.set(a.id,a);}
 for(const id of remove)entries.delete(id);
 const all=[...entries.values()].sort((a,b)=>(Date.parse(b.added)||0)-(Date.parse(a.added)||0)||a.id.localeCompare(b.id));
 const file=path.join(root,'auto/article-archive.json');fs.mkdirSync(path.dirname(file),{recursive:true});
 const data=JSON.stringify(all,null,2)+'\n';
 if(!fs.existsSync(file)||fs.readFileSync(file,'utf8')!==data){fs.writeFileSync(file+'.tmp',data);fs.renameSync(file+'.tmp',file);}
 return all;
}
