// Offline inventory, never changes published articles or asserts ownership.
import fs from 'node:fs';
import {readSourceEvidence} from './source-evidence.mjs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {duplicateOf,validateCard} from './quality.mjs';
import '../reading.js';
export function reviewContent(articles){
 return articles.map((a,i)=>{
  const duplicate=duplicateOf(a,articles.slice(0,i)),media=!!(a.img||a.photo||a.poster||a.clip||a.stream||a.video);
  const rights=media?(a.rights?.basis&&a.rights.basis!=='unknown'&&a.rights.checked&&a.rights.editor?'recorded-needs-evidence':'needs-evidence'):'no-media';
  const issues=[];
  if(duplicate)issues.push('Возможный дубль: '+duplicate.id);
  if(a.body?.length&&!globalThis.F90Reading.details(a).length)issues.push('Продолжение повторяет краткую карточку');
  if(a.origin==='auto'&&!['telegram','video'].includes(a.type)){const evidence=a.sourceProof?readSourceEvidence(a.id,a.sourceProof):a.sourceSnapshot;if(evidence){const issue=validateCard({...a,skip:false},evidence);if(issue)issues.push(issue);}else if(a.sourceProof)issues.push('Сохранённый текст для проверки недоступен: требуется повторная сверка источника');}
  if(!a.src?.url&&!a.tg)issues.push('Нет ссылки на первоисточник');
  return {id:a.id,title:a.title,source:a.src?.name||(a.tg?'Telegram':''),primary:a.primarySource===true,media,rights,issues};
 });
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),ctx={window:{}};
 vm.runInNewContext(fs.readFileSync(path.join(root,'articles.js'),'utf8'),ctx,{timeout:1000});
 const report={checkedAt:new Date().toISOString(),note:'Основания использования требуют подтверждающих документов владельца. Наличие поля не доказывает права.',items:reviewContent(ctx.window.ARTICLES||[])};
 fs.mkdirSync(path.join(root,'docs'),{recursive:true});fs.writeFileSync(path.join(root,'docs/content-review.json'),JSON.stringify(report,null,2)+'\n');
 console.log('Проверено:',report.items.length,'С замечаниями:',report.items.filter(i=>i.issues.length).length,'Медиа требуют подтверждения:',report.items.filter(i=>i.rights==='needs-evidence').length);
}
