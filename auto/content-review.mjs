// Offline inventory, never changes published articles or asserts ownership.
import fs from 'node:fs';
import {readSourceEvidence} from './source-evidence.mjs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {duplicateOf,validateCard,editorialPlacementIssue} from './quality.mjs';
import '../reading.js';
export function reviewContent(articles,{readEvidence=readSourceEvidence}={}){
 return articles.map((a,i)=>{
  const duplicate=duplicateOf(a,articles.slice(0,i).filter(old=>!old.supersededBy)),media=!!(a.img||a.photo||a.poster||a.clip||a.stream||a.video);
  const rights=media?(a.rights?.basis&&a.rights.basis!=='unknown'&&a.rights.checked&&a.rights.editor?'recorded-needs-evidence':'needs-evidence'):'no-media';
  const issues=[],warnings=[];let evidenceStatus='not-checked';
  if(!a.supersededBy&&a.publicationStatus!=='review'){
   if(duplicate)issues.push('Возможный дубль: '+duplicate.id);
   if(a.body?.length&&!globalThis.F90Reading.details(a).length)warnings.push('Повтор продолжения уже скрыт при показе новости');
   const placement=editorialPlacementIssue(a,{title:a.sourceSnapshot?.title||a.title,date:a.sourcePublished||a.added,text:a.sourceSnapshot?.text||a.lede});if(placement)issues.push(placement);
   if(a.origin==='auto'&&!['telegram','video'].includes(a.type)){
    const evidence=a.sourceProof?readEvidence(a.id,a.sourceProof):a.sourceSnapshot;
    evidenceStatus=evidence?(a.sourceProof?'available':'snapshot'):(a.sourceProof?'unavailable':'missing');
    if(evidence){const issue=validateCard({...a,skip:false},evidence);if(issue&&!issues.includes(issue))issues.push(issue);}
    else if(a.sourceProof)warnings.push('Полный текст источника недоступен в этом окружении. Это не установленная ошибка новости; сверка не выполнена.');
   }
   if(!a.src?.url&&!a.tg)issues.push('Нет ссылки на первоисточник');
  }
  return {id:a.id,title:a.title,source:a.src?.name||(a.tg?'Telegram':''),primary:a.primarySource===true,media,rights,issues,warnings,evidenceStatus,...(a.supersededBy?{supersededBy:a.supersededBy}:{})};
 });
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),ctx={window:{}};
 vm.runInNewContext(fs.readFileSync(path.join(root,'articles.js'),'utf8'),ctx,{timeout:1000});
 const report={checkedAt:new Date().toISOString(),note:'Основания использования требуют подтверждающих документов владельца. Наличие поля не доказывает права.',items:reviewContent(ctx.window.ARTICLES||[])};
 fs.mkdirSync(path.join(root,'docs'),{recursive:true});fs.writeFileSync(path.join(root,'docs/content-review.json'),JSON.stringify(report,null,2)+'\n');
 console.log('Проверено:',report.items.filter(i=>!i.supersededBy).length,'С замечаниями:',report.items.filter(i=>i.issues.length).length,'Без полного текста для сверки:',report.items.filter(i=>i.evidenceStatus==='unavailable').length,'Медиа требуют подтверждения:',report.items.filter(i=>!i.supersededBy&&i.rights==='needs-evidence').length);
}
