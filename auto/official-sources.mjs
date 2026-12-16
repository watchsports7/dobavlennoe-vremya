import {load} from 'cheerio';
import robotsParser from 'robots-parser';
import {articleLinks} from './photos.mjs';
const UA='Football90Bot/1.0 (+https://90plus.ru/contacts.html)';
const MONTHS=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
export const OFFICIAL_SOURCES=[
 {name:'РФС',url:'https://www.rfs.ru/news/index',body:'.imperavi-content p',date:'.article-cont-inner-date'},
 {name:'Динамо Москва — официальный сайт',url:'https://fcdynamo.ru/news/',body:'article p'}
];
export function parseOfficialArticle(html,url,source){
 const $=load(html),title=$('h1').first().text().replace(/\s+/g,' ').trim();
 let date=$('meta[property="article:published_time"]').attr('content')||$('time[datetime]').first().attr('datetime');
 if(!date&&source.date){const m=$(source.date).first().text().trim().match(/(\d{1,2}):(\d{2}),\s*(\d{1,2})\s+([а-я]+)\s+(20\d{2})/u);if(m&&MONTHS.includes(m[4]))date=`${m[5]}-${String(MONTHS.indexOf(m[4])+1).padStart(2,'0')}-${m[3].padStart(2,'0')}T${m[1].padStart(2,'0')}:${m[2]}:00+03:00`;}
 const paragraphs=$(source.body).map((_,p)=>$(p).text().replace(/\s+/g,' ').trim()).get().filter(p=>p.length>30).slice(0,12);
 const text=paragraphs.join('\n').slice(0,6000)||$('meta[property="og:description"]').attr('content')||'';
 if(title.length<12||text.length<35||!Number.isFinite(Date.parse(date)))return null;
 return {title,text,link:url,guid:url,date:new Date(date),source:source.name,primary:true,cats:['Футбол','Россия']};
}
export async function readOfficialSources({fetchImpl=fetch,seen=new Set(),now=Date.now(),maxAgeHours=6,log=()=>{}}={}){
 const items=[];
 for(const source of OFFICIAL_SOURCES){
  try{
   const origin=new URL(source.url).origin;
   const get=async url=>{const r=await fetchImpl(url,{headers:{'user-agent':UA},signal:AbortSignal.timeout(12000),redirect:'error'});if(!r.ok)throw Error('HTTP '+r.status);const raw=await r.text();if(raw.length>2000000)throw Error('слишком большая страница');return raw;};
   const robot=robotsParser(origin+'/robots.txt',await get(origin+'/robots.txt'));
   const allowed=url=>robot.isAllowed(url,'Football90Bot')!==false;
   if(!allowed(source.url)){log(source.name+': сбор закрыт robots.txt');continue;}
   const links=articleLinks(await get(source.url),source.url).filter(a=>!new URL(a.url).search&&!seen.has(a.url)&&allowed(a.url)).slice(0,3);
   for(const link of links){const item=parseOfficialArticle(await get(link.url),link.url,source);if(item&&+item.date>now-maxAgeHours*3600000&&+item.date<=now+60000)items.push(item);}
   log(source.name+': свежих первоисточников '+items.filter(i=>i.source===source.name).length);
  }catch(e){log(source.name+': первоисточник недоступен ('+e.message+'), остальные источники продолжают работать');}
 }
 return items;
}
