// Editorial value is assessed before rewriting; a high score is not fact verification.
import {requiredFacts,needsAnswer} from './required-facts.mjs';
import {normalize,duplicateOf} from './quality.mjs';
const rumor=text=>/по данным|источник|может перейти|интересует|переговор|не исключает переход/u.test(normalize(text));
export function shortlistNews(items,recent=[],config={}){
 const unique=[];
 for(const item of items){
  const kind=requiredFacts(item).kind;
  const candidate={title:item.title,lede:item.text,src:{url:item.link},sourcePublished:item.date,type:kind==='result'?'match':'news',cat:rumor(item.title+' '+item.text)?'Слух':'Новости'};
  if(duplicateOf(candidate,recent)||unique.some(x=>x.item.link===item.link))continue;
  const keywords=/официальн|подписал|продлил|возглавил|назначен|дисквалиф|травм|состав|обыграл|победил|финал|рекорд/u.test(normalize(item.title));
  const score=(item.primary?30:0)+(kind!=='news'||keywords?20:0)+(item.rubric===(config.focusRubric||'Россия')?5:0);
  unique.push({item,score});
 }
 const ranked=unique.sort((a,b)=>b.score-a.score||Date.parse(b.item.date)-Date.parse(a.item.date)),limit=Math.min(config.maxCandidates??24,40),selected=[],byRubric=new Map();
 // Keep candidates from every rubric in the assessment pool. Only the assessment decides publication order.
 for(const row of ranked){const key=row.item.rubric||'',count=byRubric.get(key)||0;if(count<2&&selected.length<limit){selected.push(row);byRubric.set(key,count+1);}}
 for(const row of ranked)if(selected.length<limit&&!selected.includes(row))selected.push(row);
 return selected.map(x=>x.item);
}
export function editorialSelection(items,ratings,config={}){
 const known=new Map(items.map((item,i)=>['n'+i,item])),seen=new Set(),rows=[];
 for(const rating of ratings){
  if(!known.has(rating.id)||seen.has(rating.id))throw Error('Неверные идентификаторы редакционного отбора');seen.add(rating.id);
  if(![rating.importance,rating.novelty,rating.usefulness].every(Number.isInteger)||rating.importance<0||rating.importance>3||rating.novelty<0||rating.novelty>2||rating.usefulness<0||rating.usefulness>2||!['publish','review','skip'].includes(rating.action)||!['result','transfer','appointment','injury','lineup','decision','schedule','interview','other'].includes(rating.event)||typeof rating.reason!=='string'||!rating.reason.trim()||rating.reason.length>240)throw Error('Неверная оценка значимости');
  const item=known.get(rating.id),score=rating.importance*20+rating.novelty*10+rating.usefulness*10;
  let action=rating.action;
  if(score<(config.minScore??60)||rating.importance<2||rating.novelty===0||rating.usefulness===0)action='skip';
  else if(action==='publish'&&(rating.event==='interview'||needsAnswer(item)&&!item.primary||rumor(item.title+' '+item.text)))action=config.reviewSensitive===false?'publish':'review';
  const bonus=(item.rubric===(config.focusRubric||'Россия')?(config.focusBonus??8):0)+(item.primary?3:0);
  rows.push({item,assessment:{...rating,score,rank:score+bonus,action}});
 }
 for(const [id,item] of known)if(!seen.has(id))rows.push({item,assessment:{id,importance:0,novelty:0,usefulness:0,score:0,rank:0,event:'other',action:'skip',reason:'Модель не вернула оценку; автоматическая публикация запрещена'}});
 return rows.sort((a,b)=>b.assessment.importance-a.assessment.importance||b.assessment.rank-a.assessment.rank||Date.parse(b.item.date)-Date.parse(a.item.date));
}
