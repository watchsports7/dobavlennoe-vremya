import {load} from 'cheerio';
import robotsParser from 'robots-parser';
import {articleLinks} from './photos.mjs';
import {OFFICIAL_NEWS_SOURCES} from './source-catalog.mjs';
import {articlePublished,extractSourceText} from './source-text.mjs';
const UA='Football90Bot/1.0 (+https://90plus.ru/contacts.html)';
export const OFFICIAL_SOURCES=OFFICIAL_NEWS_SOURCES;
export function parseOfficialArticle(html,url,source){
 const $=load(html),title=$('h1').first().text().replace(/\s+/g,' ').trim();
 const date=articlePublished($,source);
 const root=$(source.body).clone();root.find('script,style,nav,aside,form,button,.related,.recommendations,.comments,.advertisement').remove();
 const paragraphs=root.map((_,p)=>$(p).text().replace(/\s+/g,' ').trim()).get().filter(p=>p.length>30).slice(0,12);
 const text=source.structured?extractSourceText(html,{title,link:url,date}):paragraphs.join('\n').slice(0,6000)||$('meta[property="og:description"]').attr('content')||'';
 if(title.length<12||text.length<35||!Number.isFinite(Date.parse(date)))return null;
 return {title,text,link:url,guid:url,date:new Date(date),source:source.name,primary:true,cats:['Футбол','Россия']};
}
export async function readOfficialSources({fetchImpl=fetch,seen=new Set(),now=Date.now(),maxAgeHours=6,log=()=>{},sources=OFFICIAL_SOURCES}={}){
 const items=[];
 for(const source of sources.filter(s=>OFFICIAL_SOURCES.includes(s))){
  try{
   const origin=new URL(source.url).origin;
   const get=async url=>{const r=await fetchImpl(url,{headers:{'user-agent':UA},signal:AbortSignal.timeout(12000),redirect:'manual'});if(r.status>=300&&r.status<400){const location=r.headers.get('location')||'';await r.body?.cancel();throw Error(/captcha|challenge|tmgrdfrend/i.test(location)?'сайт требует CAPTCHA; автоматическое чтение временно недоступно':'перенаправление HTTP '+r.status);}if(!r.ok){await r.body?.cancel();throw Error('HTTP '+r.status);}const raw=await r.text();if(raw.length>2000000)throw Error('слишком большая страница');if(/<title[^>]*>[^<]*(?:captcha|are you (?:not )?a robot|проверка|подтвердите)/i.test(raw)&&!/<h1[^>]*>[^<]{12,}/i.test(raw))throw Error('сайт требует CAPTCHA; автоматическое чтение временно недоступно');return raw;};
   const robot=robotsParser(origin+'/robots.txt',await get(origin+'/robots.txt'));
   const allowed=url=>robot.isAllowed(url,'Football90Bot')!==false;
   if(!allowed(source.url)){log(source.name+': сбор закрыт robots.txt');continue;}
   const list=load(await get(source.url));if(source.links)list('a[href]').not(source.links).remove();
   const links=articleLinks(list.html(),source.url).filter(a=>!new URL(a.url).search&&(!source.articlePath||source.articlePath.test(new URL(a.url).pathname))&&!seen.has(a.url)&&allowed(a.url)).slice(0,3);
   for(const link of links){const item=parseOfficialArticle(await get(link.url),link.url,source);if(item&&+item.date>now-maxAgeHours*3600000&&+item.date<=now+60000)items.push(item);}
   log(source.name+': свежих первоисточников '+items.filter(i=>i.source===source.name).length);
  }catch(e){log(source.name+': первоисточник недоступен ('+e.message+'), остальные источники продолжают работать');}
 }
 return items;
}
