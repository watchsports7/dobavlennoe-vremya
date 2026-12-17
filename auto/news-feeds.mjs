import {load} from 'cheerio';
import robotsParser from 'robots-parser';
import {feedDefinition,articleUrl} from './source-catalog.mjs';
const UA='Football90Bot/1.0 (+https://90plus.ru/contacts.html)';
const clean=s=>load(String(s||'')).text().replace(/\s+/g,' ').trim();
export function parseNewsFeed(xml,source){
 const spec=feedDefinition(source);if(!spec)throw Error('Лента не включена в каталог источников');
 const $=load(xml,{xmlMode:true}),items=[];
 $('item').slice(0,1500).each((_,e)=>{
  const row=$(e),get=name=>clean(row.find(name).first().text());
  const title=get('title'),raw=get('link')||get('guid'),url=articleUrl(raw);if(!title||!url||url.hostname.replace(/^www\./,'')!==spec.host)return;
  const cats=row.find('category').map((_,c)=>clean($(c).text())).get();
  const football=spec.footballOnly||spec.footballPath?.test(url.pathname);
  // Sports.ru is a mixed feed: a hockey headline mentioning a football club is not football news.
  if(spec.footballPath&&!football)return;
  if(football&&!cats.some(c=>/футбол/i.test(c)))cats.push('Футбол');
  items.push({source:source.name,title,text:get('description'),link:url.href,guid:get('guid')||url.href,date:new Date(get('pubDate')),cats});
 });
 return items;
}
export function createFeedReader({fetchImpl=fetch}={}){
 const policies=new Map();
 async function body(response,max){
  if(Number(response.headers.get('content-length'))>max){await response.body?.cancel();throw Error('слишком большая лента');}
  const reader=response.body.getReader(),chunks=[];let total=0;
  try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>max)throw Error('слишком большая лента');chunks.push(value);}}catch(e){await reader.cancel();throw e;}
  return Buffer.concat(chunks).toString('utf8');
 }
 return async function readFeed(source){
  if(!feedDefinition(source))throw Error('Лента не включена в каталог источников');
  const origin=new URL(source.url).origin;
  if(!policies.has(origin))policies.set(origin,(async()=>{const r=await fetchImpl(origin+'/robots.txt',{headers:{'user-agent':UA},redirect:'error',signal:AbortSignal.timeout(10000)});if(r.status===404){await r.body?.cancel();return true;}if(!r.ok){await r.body?.cancel();return null;}return robotsParser(origin+'/robots.txt',await body(r,250000));})().catch(()=>null));
  const robot=await policies.get(origin);if(!robot||robot!==true&&robot.isAllowed(source.url,'Football90Bot')===false)throw Error('сбор ленты закрыт robots.txt или правила недоступны');
  const r=await fetchImpl(source.url,{headers:{'user-agent':UA},redirect:'error',signal:AbortSignal.timeout(15000)});if(!r.ok){await r.body?.cancel();throw Error('HTTP '+r.status);}
  const items=parseNewsFeed(await body(r,2000000),source);if(!items.length)throw Error('в ленте нет распознанных материалов');return items;
 };
}
export function inferClubRubric(item,clubs=[]){
 const title=String(item.title||'').toLowerCase().replace(/ё/g,'е').replace(/[«»"“”]/g,'');
 const rubrics=new Set();
 for(const c of clubs){
  const aliases=(c.aliases||[c.name]).filter(alias=>!['динамо','париж'].includes(String(alias).toLowerCase())&&(c.name!=='Динамо'||/моск/u.test(alias)));
  if(c.name==='Арсенал'&&/арсенал[а-я]*\s+тула|тульск[а-я]*\s+арсенал/u.test(title))continue;
  if(c.name==='Спартак'&&/спартак[а-я]*\s+(?:суботица|трнава|юрмала)/u.test(title))continue;
  if(c.name==='Атлетико'&&/атлетико\s+(?:минейро|паранаэнсе|насьональ|тукуман|сан-луис)/u.test(title))continue;
  if(aliases.some(alias=>new RegExp('(^|[^а-яa-z0-9])'+String(alias).toLowerCase().replace(/ё/g,'е').replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'[а-я]{0,4}(?=$|[^а-яa-z0-9])','u').test(title)))rubrics.add(c.rubric);
 }
 return rubrics.size===1?[...rubrics][0]:null;
}
