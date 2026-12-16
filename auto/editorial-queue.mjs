import fs from 'node:fs';import path from 'node:path';import {createHash} from 'node:crypto';
const file=root=>path.join(root,'auto/editorial-queue.json');
export function editorialMediaFile(root,draft){
 if(!/^assets\/video\/telegram-[A-Za-z0-9_-]+-\d+\.mp4$/.test(draft.clip||''))return null;
 return path.join(root,draft.mediaPending?'.editorial-media':'',draft.clip);
}
export function readEditorialQueue(root){
 if(!fs.existsSync(file(root)))return [];
 const data=JSON.parse(fs.readFileSync(file(root),'utf8'));if(!Array.isArray(data)||data.some(q=>!/^q[a-f0-9]{20}$/.test(q.id||'')||!/^[a-zA-Z0-9_-]+$/.test(q.draft?.id||'')))throw Error('Некорректная очередь редактора');return data;
}
export function queueRevision(items){return createHash('sha256').update(JSON.stringify(items)).digest('hex');}
export function queueEntry(item,draft,reason,assessment,now=Date.now()){
 const id='q'+createHash('sha256').update(item.guid||item.link).digest('hex').slice(0,20);
 return {id,receivedAt:new Date(now).toISOString(),kind:item.tg?'video':'news',source:{name:item.source,url:item.link,published:Number.isFinite(Date.parse(item.date))?new Date(item.date).toISOString():null},teaser:String(item.feedText||item.text||'').slice(0,450),reason:String(reason).slice(0,300),assessment,draft:{...draft,editorialReviewId:id}};
}
export function saveEditorialQueue(root,items){
 const data=JSON.stringify(items.slice(0,60),null,2)+'\n',target=file(root);fs.mkdirSync(path.dirname(target),{recursive:true});if(fs.existsSync(target)&&fs.readFileSync(target,'utf8')===data)return;fs.writeFileSync(target+'.tmp',data);fs.renameSync(target+'.tmp',target);
}
export function expireQueue(items,now=Date.now()){return items.filter(q=>now-Date.parse(q.receivedAt)<7*86400000);}
