import {load} from 'cheerio';
import robotsParser from 'robots-parser';
import {createHash} from 'node:crypto';

const UA='Football90Bot/1.0 (+https://90plus.ru/contacts.html)';
const HOSTS=new Set(['championat.com','www.championat.com','sport-express.ru','www.sport-express.ru','rfs.ru','www.rfs.ru','fcdynamo.ru']);
const SELECTORS=['[itemprop="articleBody"]','.se-material-page__content','.news-item__content','.news-item__content-text','.imperavi-content','article .article-content'];
const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
const tokens=s=>new Set((clean(s).toLowerCase().replace(/ё/g,'е').match(/[а-яa-z0-9]{4,}/gu)||[]).map(w=>w.slice(0,6)));
function matchesTitle(a,b){const left=tokens(a),right=tokens(b),common=[...left].filter(w=>right.has(w)).length;return common>=2&&common/Math.max(1,Math.min(left.size,right.size))>=0.4;}
function safeUrl(raw){try{const u=new URL(raw);return u.protocol==='https:'&&!u.username&&!u.password&&(!u.port||u.port==='443')&&HOSTS.has(u.hostname)?u:null;}catch{return null;}}
export const sourceHash=item=>createHash('sha256').update(String(item.title)+'\n'+String(item.text)).digest('hex');

export function extractSourceText(html,item){
 const $=load(html),heading=clean($('h1').first().text());
 if(!heading||!matchesTitle(item.title,heading))return '';
 const published=$('meta[property="article:published_time"]').attr('content')||$('[itemprop="datePublished"]').first().attr('content');
 if(Number.isFinite(Date.parse(published))&&Number.isFinite(Date.parse(item.date))&&Math.abs(Date.parse(published)-Date.parse(item.date))>4*86400000)return '';
 const blocks=[];
 $('script[type="application/ld+json"]').each((_,el)=>{
  try{
   function scan(value,depth=0){
    if(!value||depth>5)return;
    if(Array.isArray(value))return value.forEach(x=>scan(x,depth+1));
    if(typeof value!=='object')return;
    const types=[].concat(value['@type']||[]);
    if(types.some(t=>/^(NewsArticle|Article|ReportageNewsArticle)$/.test(t))&&typeof value.articleBody==='string'&&matchesTitle(item.title,value.headline||heading))blocks.push(load(value.articleBody).text());
    if(value['@graph'])scan(value['@graph'],depth+1);
   }
   scan(JSON.parse($(el).text()));
  }catch{}
 });
 if(!blocks.length){
  for(const selector of SELECTORS){
   const root=$(selector).first().clone();if(!root.length)continue;
   root.find('script,style,nav,aside,form,button,.related,.recommendations,.comments,.advertisement').remove();
   const paragraphs=root.find('p,li,tr').filter((_,el)=>!$(el).parents('li,tr').length).map((_,el)=>clean($(el).text())).get().filter(p=>p.length>=5);
   const text=paragraphs.length?paragraphs.join('\n'):clean(root.text());
   if(text.length>=120){blocks.push(text);break;}
  }
 }
 // The official Dynamo site uses a bare article element.
 if(!blocks.length&&new URL(item.link).hostname==='fcdynamo.ru'){
  const root=$('article').first().clone();root.find('nav,aside,script,style,form,button').remove();
  blocks.push(root.find('p').map((_,p)=>clean($(p).text())).get().filter(p=>p.length>=20).join('\n'));
 }
 const text=blocks.map(clean).find(t=>t.length>=120)||'';
 return text.slice(0,6000);
}

export function createSourceReader({fetchImpl=fetch,log=()=>{}}={}){
 const robots=new Map(),pages=new Map();
 async function bounded(response,limit){
  if(Number(response.headers.get('content-length'))>limit)throw Error('page too large');
  const reader=response.body.getReader(),chunks=[];let total=0;
  try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>limit)throw Error('page too large');chunks.push(value);}}
  catch(e){await reader.cancel();throw e;}
  return Buffer.concat(chunks).toString('utf8');
 }
 async function policy(url){
  const origin=url.origin;if(!robots.has(origin))robots.set(origin,(async()=>{
   let u=new URL('/robots.txt',origin);
   for(let n=0;n<3;n++){
    const r=await fetchImpl(u.href,{headers:{'user-agent':UA},redirect:'manual',signal:AbortSignal.timeout(10000)});
    if([301,302,303,307,308].includes(r.status)){const next=safeUrl(new URL(r.headers.get('location')||'',u).href);await r.body?.cancel();if(!next||next.hostname.replace(/^www\./,'')!==url.hostname.replace(/^www\./,''))return null;u=next;continue;}
    if(r.status===404){await r.body?.cancel();return true;}
    if(!r.ok){await r.body?.cancel();return null;}
    return robotsParser(u.href,await bounded(r,250000));
   }
   return null;
  })().catch(()=>null));
  const p=await robots.get(origin);return p===true||!!p&&p.isAllowed(url.href,'Football90Bot')!==false;
 }
 return async function read(item){
  const fallback={...item,feedText:item.text};
  let url=safeUrl(item.link);if(!url)return fallback;
  const key=url.href;
  if(!pages.has(key))pages.set(key,(async()=>{
   for(let n=0;n<3;n++){
    if(!await policy(url))return null;
    const r=await fetchImpl(url.href,{headers:{'user-agent':UA},redirect:'manual',signal:AbortSignal.timeout(12000)});
    if([301,302,303,307,308].includes(r.status)){const next=safeUrl(new URL(r.headers.get('location')||'',url).href);await r.body?.cancel();if(!next||next.hostname.replace(/^www\./,'')!==url.hostname.replace(/^www\./,''))return null;url=next;continue;}
    if(!r.ok||!/text\/html/i.test(r.headers.get('content-type')||'')){await r.body?.cancel();return null;}
    const text=extractSourceText(await bounded(r,2000000),item);return text?{text,url:url.href}:null;
   }
   return null;
  })().catch(()=>null));
  const page=await pages.get(key);
  const result=page?{...fallback,text:clean(item.text)+'\n'+page.text}:fallback;
  result.sourceProof={kind:page?'article':item.primary?'official-excerpt':'feed',url:page?.url||item.link,checkedAt:new Date().toISOString(),hash:sourceHash(result)};
  log('текст источника:',item.source,'→',page?'статья':'доступное описание');
  return result;
 };
}
