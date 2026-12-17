import {duplicateOf,contractUpdateOf,injuryUpdateOf} from './quality.mjs';
import {sensitiveReason} from './news-selection.mjs';

// Presentation metadata only: never modifies drafts, queue revisions or publications.
export function reviewSummary(entry,published=[],activeIds=new Set()){
 const draft=entry.draft||{},reason=String(entry.reason||''),source={title:draft.sourceSnapshot?.title||draft.title||'',text:draft.sourceSnapshot?.text||draft.lede||''};
 let category='other',label='Проверить текст',priority=40,action='Сверьте главный факт, числа, атрибуцию и относящуюся к событию предысторию.';
 if(sensitiveReason(source)||/чувствительное|первичное решение об отстранении/iu.test(reason)){
  category='sensitive';label='Спорное сообщение';priority=0;action='Прочитайте первичное решение или заявление. Сверьте основания, срок и точную формулировку перед публикацией.';
 }else if(/источники расходятся|конфликт источников|разные события|не удалось согласовать/iu.test(reason)){
  category='conflict';label='Расхождение источников';priority=10;action='Сопоставьте расходящиеся факты и найдите подтверждение. Не выбирайте удобную версию без проверки.';
 }else if(entry.kind==='video'){
  category='video';label='Видео';priority=20;action='Просмотрите ролик, сверьте подпись с содержанием и проверьте основание использования.';
 }else if(!draft.lede?.trim()||/нужно проверить и дописать|нет (?:полного списка|конкретного ответа|главного ответа)|пропущен обязательный факт/iu.test(reason)){
  category='incomplete';label='Нужно дополнить';priority=30;action='Прочитайте полный источник и допишите главный ответ. Проверьте, что заголовок раскрыт в тексте.';
 }
 const proof=draft.sourceProof?.kind;
 const evidence=proof==='article'?'Зафиксировано чтение основной статьи':proof==='editorial-check'?'Есть запись прежней редакторской сверки':proof==='feed'?'Основной источник получен как анонс':'Чтение основной статьи не зафиксировано';
 const pool=published.filter(a=>a.publicationStatus!=='review'&&!a.supersededBy&&(entry.kind==='video'?['video','telegram'].includes(a.type):!['video','telegram'].includes(a.type))),matches=[];
 const same=pool.find(a=>a.id===draft.id);if(same)matches.push({article:same,exact:true});
 for(const article of [contractUpdateOf(draft,pool),injuryUpdateOf(draft,pool),duplicateOf(draft,pool)])if(article&&!matches.some(m=>m.article.id===article.id))matches.push({article,exact:false});
 return {category,label,priority,action,evidence,related:matches.slice(0,3).filter(m=>/^[a-zA-Z0-9_-]+$/.test(m.article.id||'')).map(m=>({id:m.article.id,title:m.article.title,url:'/news/'+m.article.id+'.html',exact:m.exact,inFeed:activeIds.has(m.article.id)}))};
}
