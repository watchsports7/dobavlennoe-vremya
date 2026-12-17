// Supplement an article only with dated, matching articles from the connected news sources.
import {load} from 'cheerio';
import {normalize,excludedReason} from './quality.mjs';
import {requiredFacts} from './required-facts.mjs';
import {sourceHash} from './source-text.mjs';

const FEEDS=new Set(['https://www.championat.com/rss/news/football/','https://www.sport-express.ru/services/materials/news/se/']);
const HOSTS=new Set(['championat.com','sport-express.ru','rfs.ru','fcdynamo.ru']);
const UA='Football90Bot/1.0 (+https://90plus.ru/contacts.html)';
const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
function site(raw){try{const u=new URL(raw);return u.protocol==='https:'&&!u.username&&!u.password&&(!u.port||u.port==='443')&&HOSTS.has(u.hostname.replace(/^www\./,''))?u.hostname.replace(/^www\./,''):null;}catch{return null;}}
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
  const otherKind=requiredFacts(candidate).kind;
  if(kind!=='news'&&otherKind!=='news'&&kind!==otherKind)return [];
  const right=subjects(candidate.title),common=[...left].filter(w=>right.has(w)).length;
  // Normally two subject tokens. A single-player valuation ranking also needs the same event kind and a 24-hour window.
  if(common<2&&!(common===1&&left.size===1&&kind==='ranking'&&otherKind==='ranking'&&Math.abs(time-date)<=24*3600000))return [];
  return [{candidate,score:common/Math.max(left.size,right.size),primary:!!candidate.primary,independent:host!==baseSite}];
 }).sort((a,b)=>Number(b.primary)-Number(a.primary)||Number(b.independent)-Number(a.independent)||b.score-a.score).slice(0,Math.max(0,Math.min(config.maxCandidates??4,4))).map(x=>x.candidate);
}

export async function readResearchFeeds(config,{fetchImpl=fetch,log=()=>{}}={}){
 const items=[];
 for(const source of (config.sources||[]).filter(s=>FEEDS.has(s.url)).slice(0,2)){
  try{
   const response=await fetchImpl(source.url,{headers:{'user-agent':UA},redirect:'error',signal:AbortSignal.timeout(15000)});
   if(!response.ok)throw Error('HTTP '+response.status);
   const reader=response.body.getReader(),chunks=[];let bytes=0;
   try{for(;;){const part=await reader.read();if(part.done)break;bytes+=part.value.length;if(bytes>2000000)throw Error('слишком большая лента');chunks.push(part.value);}}catch(e){await reader.cancel();throw e;}
   const $=load(Buffer.concat(chunks).toString('utf8'),{xmlMode:true});
   $('item').slice(0,1500).each((_,el)=>{const row=$(el),text=name=>clean(load(row.find(name).first().text()).text());const title=text('title'),link=text('link')||text('guid');if(title&&site(link))items.push({source:source.name,title,link,text:text('description'),date:new Date(text('pubDate')),cats:row.find('category').map((_,c)=>clean($(c).text())).get()});});
  }catch(e){log('поиск дополнений:',source.name,'недоступен ('+e.message+')');}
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
   const readUrl=article.sourceProof.url||article.link;if(readUrls.has(readUrl))continue;readUrls.add(readUrl);
   checked++;
   let decision;
   try{decision=await select(item,article);}catch(e){log('дополнение не проверено:',candidate.source,e.message);continue;}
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
    const result=await select({title:item.title,text:supporting[i].quotes.join('\n')},{title:item.title,text:supporting[j].quotes.join('\n')});
    if(result.sameEvent!==true||result.conflict!==false)return {...item,researchConflict:'Дополнительные источники не удалось согласовать',research:{checked,articlesRead:primaryRead+checked,used:0,status:'conflict'}};
   }catch{return {...item,researchConflict:'Проверка согласованности дополнительных источников недоступна',research:{checked,articlesRead:primaryRead+checked,used:0,status:'conflict'}};}
  }
  const result={...item,primaryText:item.text,supportingSources:supporting,research,text:item.text+supporting.map(s=>'\nДополнительные сведения ('+s.source+'):\n'+s.quotes.join('\n')).join('')};
  result.sourceProof={...item.sourceProof,hash:sourceHash(result)};
  return result;
 };
}
