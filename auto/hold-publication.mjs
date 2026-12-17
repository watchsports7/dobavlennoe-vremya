import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';
import {readArchive,updateArchive} from './article-archive.mjs';
import {readEditorialQueue,saveEditorialQueue,queueEntry} from './editorial-queue.mjs';
// Reversible editorial withdrawal: preserve the original privately and reuse its URL on approval.
export function holdPublication(root,id,reason,now=Date.now()){
 const file=path.join(root,'articles.js'),raw=fs.readFileSync(file,'utf8'),ctx={window:{}};vm.runInNewContext(raw,ctx,{timeout:1000});
 const articles=ctx.window.ARTICLES||[],article=articles.find(a=>a.id===id)||readArchive(root).find(a=>a.id===id);if(!article)throw Error('Новость не найдена');
 const pending=readEditorialQueue(root),existing=pending.find(q=>q.draft.id===id);if(!existing&&pending.length>=60)throw Error('Очередь переполнена: материал не изменён');
 const draft={...article};delete draft.publicationStatus;delete draft.editorialHold;
 const item={guid:article.src?.url||id,link:article.src?.url,source:article.src?.name,date:article.sourcePublished||article.added,text:article.sourceSnapshot?.text||article.lede};
 const entry=existing||queueEntry(item,draft,reason,undefined,now);if(!existing)pending.unshift(entry);
 updateArchive(root,[{...article,publicationStatus:'review',editorialHold:{at:new Date(now).toISOString(),reason}}]);
 saveEditorialQueue(root,pending);
 const head=raw.split('window.SITE')[0];fs.writeFileSync(file,head+'window.SITE = '+JSON.stringify(ctx.window.SITE||{})+';\nwindow.ARTICLES = '+JSON.stringify(articles.filter(a=>a.id!==id),null,2)+';\n');
 return entry.id;
}
