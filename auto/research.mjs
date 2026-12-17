// Supplement an article only with dated, matching articles from the connected news sources.
import {researchCheckError} from './api-errors.mjs';
import {createFeedReader} from './news-feeds.mjs';
import {feedDefinition,articleUrl} from './source-catalog.mjs';
import {normalize,excludedReason} from './quality.mjs';
import {requiredFacts} from './required-facts.mjs';
import {sourceHash} from './source-text.mjs';

const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
function site(raw){return articleUrl(raw)?.hostname.replace(/^www\./,'')||null;}
// An update of the same portal is not necessarily the same ranking.
export function valuationTopic(item){
 const title=normalize(item.title||'');
 if(!/transfermarkt|стоимост|дорог|подешев|подорож|рыночн[а-я]* оцен/u.test(title))return null;
 return {
  metric:/подешев|снижен[а-я]* стоимост|потер[а-я]* в стоимост/u.test(title)?'decrease':/подорож|прирост|вырос[а-я]* в стоимост/u.test(title)?'increase':'value',
  entity:/стоимост[а-я]* (?:состав|клуб)|дорог[а-я]* (?:состав|клуб)|(?:состав|клуб)[\s\S]{0,55}стоимост/u.test(title)?'squads':'players',
  population:/российск[а-я]* (?:футболист|игрок)/u.test(title)?'russian-players':/рпл|российск[а-я]* премьер/u.test(title)?'rpl':null
 };
}
export function differentValuationTopic(left,right){
 const a=valuationTopic(left),b=valuationTopic(right);
 return !!(a&&b&&(a.metric!==b.metric||a.entity!==b.entity||a.population&&b.population&&a.population!==b.population));
}
const generic=/^(продл|контракт|договор|соглаш|подпис|объяв|сообщ|стало|извест|новост|футбол|игрок|команд|клуб|напада|защит|полуза|вратар|сезон|матч|побед|проигр|выезд|гостев|домаш|встреч|чемпио|перв|втор|трет|трансф|стоим|оцен|милли|евро|доллар|рубл|новый|нового|новом|свой|своего|летний|долгос|тренер|назнач|возглав|травм|повреж|рекорд|агент|директор|президент|почему|сегодня|завтра|вчера|может|стали|будет|игра)/u;
// Capitalized names/acronyms, not shared generic phrases such as "есть стабильный интерес".
const subjects=s=>new Set((String(s||'').match(/(?<![\p{L}\p{N}])(?:[А-ЯЁA-Z][а-яёa-z]{3,}|[А-ЯЁA-Z]{2,5})(?![\p{L}\p{N}])/gu)||[]).map(normalize).filter(w=>!generic.test(w)).map(w=>w.slice(0,6)));
export function researchCandidates(item,items,config={},now=Date.now()){
 const baseSite=site(item.link),date=Date.parse(item.date),left=subjects(item.title);
 if(!baseSite||!Number.isFinite(date)||!left.size)return [];
 const kind=requiredFacts(item).kind,seen=new Set();
 return items.flatMap(candidate=>{
  const host=site(candidate.link),time=Date.parse(candidate.date);
  if(!host||candidate.link===item.link||seen.has(candidate.link)||!Number.isFinite(time)||time>now+60000||Math.abs(time-date)>Math.min(config.maxAgeHours??72,168)*3600000||excludedReason(candidate,config.exclude||[]))return [];
  seen.add(candidate.link);
  if(item.rubric&&candidate.rubric&&candidate.rubric!==item.rubric)return [];
  if(differentValuationTopic(item,candidate))return [];
  const otherKind=requiredFacts(candidate).kind;
  if(kind!=='news'&&otherKind!=='news'&&kind!==otherKind)return [];
  const right=subjects(candidate.title),common=[...left].filter(w=>right.has(w)).length;
  // Normally two subject tokens. A single-player valuation ranking also needs the same event kind and a 24-hour window.
  if(common<2&&!(common===1&&left.size===1&&kind==='ranking'&&otherKind==='ranking'&&Math.abs(time-date)<=24*3600000))return [];
  return [{candidate,score:common/Math.max(left.size,right.size),primary:!!candidate.primary,independent:host!==baseSite}];
 }).sort((a,b)=>Number(b.primary)-Number(a.primary)||Number(b.independent)-Number(a.independent)||b.score-a.score).slice(0,Math.max(0,Math.min(config.maxCandidates??4,4))).map(x=>x.candidate);
}

export async function readResearchFeeds(config,{fetchImpl=fetch,log=()=>{}}={}){
 const items=[],readFeed=createFeedReader({fetchImpl});
 for(const source of (config.sources||[]).filter(feedDefinition)){
  try{items.push(...await readFeed(source));}
  catch(e){log('поиск дополнений:',source.name,'недоступен ('+e.message+')');}
 }
 return items;
}

export function createResearcher({readSource,select,config={},log=()=>{},now=()=>Date.now()}){
 return async function supplement(item,items){
  if(config.enabled!==true||item.tg)return item;
  const maxArticles=Math.max(1,Math.min(Number(config.maxArticles)||4,4)),primaryRead=item.sourceProof?.kind==='article'?1:0;
  const candidates=researchCandidates(item,items,config,now()).slice(0,maxArticles-primaryRead),supporting=[];
  const readUrls=new Set(primaryRead?[item.sourceProof.url||item.link]:[]);
  let checked=0;
  for(const candidate of candidates){
   let article;
   try{article=await readSource(candidate);}catch(e){log('дополнительная статья недоступна:',candidate.source,e.message);continue;}
   // A search/RSS snippet is a discovery hint, never evidence for a new fact.
   if(article.sourceProof?.kind!=='article')continue;
   if(differentValuationTopic(item,article))continue;
   const readUrl=article.sourceProof.url||article.link;if(readUrls.has(readUrl))continue;readUrls.add(readUrl);
   checked++;
   let decision;
   try{decision=await select(item,article);}catch(e){throw researchCheckError(e,primaryRead+checked,item.sourceProof?.kind||'feed');}
   if(decision.sameEvent!==true)continue;
   if(decision.conflict===true){
    const reason='Источники расходятся: '+(decision.issues?.join('; ')||'противоречащие сведения о событии');
    log('дополнение отклонено:',reason);
    return {...item,researchConflict:reason,research:{checked,articlesRead:primaryRead+checked,used:0,status:'conflict'}};
   }
   const articleBody=article.feedText&&article.text.startsWith(clean(article.feedText))?article.text.slice(clean(article.feedText).length):article.text;
   const quotes=[...new Set((decision.quotes||[]).filter(q=>typeof q==='string').map(clean))].filter(q=>q.length>=20&&q.length<=700&&clean(articleBody).includes(q)&&!clean(item.text).includes(q)).slice(0,3);
   if(!quotes.length)continue;
   supporting.push({source:article.source,title:article.title,url:readUrl,date:new Date(article.date).toISOString(),text:article.text,quotes});
   log('найдены дополнительные сведения:',article.source,'—',article.title);
  }
  log('исследование новости:',primaryRead+checked,'прочитанных статей,',supporting.length,'подтверждённых дополнений');
  const research={checked,articlesRead:primaryRead+checked,used:supporting.length,status:supporting.length?'supplemented':candidates.length?'not-confirmed':'not-found'};
  if(!supporting.length)return {...item,research};
  // Also compare supplementary articles to each other; do not silently combine conflicting terms.
  for(let i=0;i<supporting.length;i++)for(let j=i+1;j<supporting.length;j++){
   try{
    const a=supporting[i],b=supporting[j];
    const result=await select({title:a.title,text:a.quotes.join('\n'),date:a.date,link:a.url},{title:b.title,text:b.quotes.join('\n'),date:b.date,link:b.url});
    if(result.sameEvent!==true||result.conflict!==false)return {...item,researchConflict:(result.sameEvent!==true?'Подобраны разные события':'Дополнительные источники расходятся')+(result.issues?.length?': '+result.issues.join('; '):''),research:{checked,articlesRead:primaryRead+checked,used:0,status:'conflict'}};
   }catch(e){throw researchCheckError(e,primaryRead+checked,item.sourceProof?.kind||'feed');}
  }
  const result={...item,primaryText:item.text,supportingSources:supporting,research,text:item.text+supporting.map(s=>'\nДополнительные сведения ('+s.source+'):\n'+s.quotes.join('\n')).join('')};
  result.sourceProof={...item.sourceProof,hash:sourceHash(result)};
  return result;
 };
}
