import fs from 'node:fs';
import '../reading.js';
import '../video-media.js';
import {buildDigests} from './digest.mjs';
import {buildInsights} from './insights.mjs';
import {buildGuides} from './guides.mjs';
import {buildSections,sectionsNav,articleBreadcrumb} from './section-pages.mjs';
import {updateArchive} from './article-archive.mjs';
import {buildClubPages,readRussianClubs,matchesClub} from './club-pages.mjs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const BASE='https://90plus.ru/';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const https=s=>{try{return new URL(s).protocol==='https:';}catch{return false;}};
export function articlePage(a,related=[],clubs=[]){
 if(!/^[a-zA-Z0-9_-]+$/.test(a.id))throw Error('Недопустимый ID статьи');
 const url=BASE+'news/'+(/^[a-zA-Z0-9_-]+$/.test(a.supersededBy||'')?a.supersededBy:a.id)+'.html';
 const correction='mailto:jekator@mail.ru?subject='+encodeURIComponent('Ошибка в новости: '+String(a.title).replace(/[\r\n]/g,' '))+'&body='+encodeURIComponent('Ссылка на материал: '+url+'\n\nЧто нужно исправить:\n\nПодтверждающий источник (если есть):');
 const image=a.photo?.src||(a.img?'assets/img/'+a.img+'-960.webp':a.poster);
 const imageUrl=image&&(https(image)?image:/^assets\/[a-zA-Z0-9_./-]+$/.test(image)?new URL(image,BASE).href:null);
 const date=Number.isFinite(Date.parse(a.added))?new Date(a.added).toISOString():null;
 const modified=Number.isFinite(Date.parse(a.modified))&&(!date||Date.parse(a.modified)>=Date.parse(date))?new Date(a.modified).toISOString():null;
 const schema={'@context':'https://schema.org','@type':'NewsArticle',headline:a.title,description:a.lede,mainEntityOfPage:url,inLanguage:'ru',publisher:{'@type':'Organization',name:'Футбол 90+',url:BASE,logo:{'@type':'ImageObject',url:BASE+'assets/brand/icon-192.png'}},articleSection:a.rubric||a.cat||'Футбол',...(a.author?{author:{'@type':'Person',name:a.author}}:{}),...(modified?{dateModified:modified}:{}),...(date?{datePublished:date}:{}),...(imageUrl?{image:[imageUrl]}:{})};
 const paragraphs=globalThis.F90Reading.details(a);
 const clip=a.type==='telegram'?globalThis.F90Video.telegramSource(a):null;
 return `<!-- f90-generated --><!-- f90-article-v6 -->
<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="../"><title>${esc(a.title)} — Футбол 90+</title><meta name="description" content="${esc(a.lede)}"><link rel="canonical" href="${url}"><meta property="og:type" content="article"><meta property="og:url" content="${url}"><meta property="og:title" content="${esc(a.title)}"><meta property="og:description" content="${esc(a.lede)}">${imageUrl?`<meta property="og:image" content="${esc(imageUrl)}">`:''}<meta name="twitter:card" content="${imageUrl?'summary_large_image':'summary'}"><link rel="icon" href="favicon.svg"><link rel="stylesheet" href="news.css"><script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script><script src="migration.js"></script><script src="editor-tools.js" defer></script><link rel="stylesheet" href="analytics.css?v=1"><script src="analytics.js?v=1" defer></script></head><body><header><a class="brand" href="./">Футбол <b>90+</b></a><a href="news/">Все новости</a></header><main>${articleBreadcrumb(a)}<article><p class="meta">${esc(a.rubric||'Футбол')} · ${esc(a.cat||'Новости')}${date?` · <time datetime="${date}">${new Date(date).toLocaleString('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'})} МСК</time>`:''}</p>${a.supersededBy?`<p class="source">Есть <a href="${url}">уточнённая публикация об этом событии</a>. Эта страница сохранена для старых ссылок.</p>`:''}<h1>${esc(a.title)}</h1>${a.author?`<p class="source">Автор: ${esc(a.author)}</p>`:''}<p class="lede">${esc(a.lede)}</p>${clip?`<video controls playsinline preload="metadata" src="${esc(clip)}"${imageUrl?` poster="${esc(imageUrl)}"`:''}></video>`:imageUrl?`<img class="photo" src="${esc(imageUrl)}" alt="${esc(a.alt||a.title)}">`:''}${paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}${a.tg&&/^[a-zA-Z0-9_]+\/\d+$/.test(a.tg)?`<p class="source">${clip?'Видео:':'Видео доступно в Telegram:'} <a href="https://t.me/${esc(a.tg)}" rel="noopener nofollow">Telegram @${esc(a.tg.split('/')[0])}</a></p>`:''}${a.photo?.credit?`<p class="source">Фото: ${https(a.photo.url)?`<a href="${esc(a.photo.url)}">${esc(a.photo.credit)}</a>`:esc(a.photo.credit)}</p>`:''}${clubs.length?`<nav class="article-clubs" aria-label="Клубы в новости">${clubs.map(c=>`<a href="teams/${esc(c.id)}.html">${esc(c.name)}</a>`).join('')}</nav>`:''}<p><a class="editor-edit" href="admin/?edit=${esc(a.id)}" target="_blank" rel="noopener">✎ Править новость</a></p><p class="source"><a href="${esc(correction)}">Сообщить об ошибке</a></p><a class="back" href="./#${esc(a.id)}">Читать в ленте →</a></article>${related.length?`<nav class="related" aria-label="Другие новости"><h2>Ещё по теме</h2>${related.map(x=>`<a href="news/${esc(x.id)}.html">${esc(x.title)}</a>`).join('')}</nav>`:''}</main><footer><a href="contacts.html">Контакты</a> · <a href="storage.html">Cookies и настройки</a> · <a href="about.html">О проекте</a> · <a href="news/">Все новости</a> · <a href="sections/">Рубрики</a> · <a href="guides/">Справочник</a> · <a href="digest/">90 секунд</a> · <a href="insights/">РПЛ в цифрах</a> · <a href="advertising.html">Рекламодателям</a></footer></body></html>`;
}
export function buildPages(root=ROOT){
 const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'articles.js'),'utf8'),ctx,{timeout:1000});
 const articles=updateArchive(root,ctx.window.ARTICLES||[]),dir=path.join(root,'news');fs.mkdirSync(dir,{recursive:true});
 const clubs=readRussianClubs(root);
 const visible=articles.filter(globalThis.F90Video.visible);
 const active=new Set((ctx.window.ARTICLES||[]).map(a=>a.id));
 const relatedByRubric=new Map();
 for(const a of visible){const group=relatedByRubric.get(a.rubric)||[];if(group.length<4)group.push(a);relatedByRubric.set(a.rubric,group);}
 const keep=new Set(['index.html']);
 const pageSize=30,pages=Math.max(1,Math.ceil(visible.length/pageSize));
 for(let page=2;page<=pages;page++)keep.add('page-'+page+'.html');
 for(const a of articles){
  const name=a.id+'.html',file=path.join(dir,name);
  if(active.has(a.id)||!fs.existsSync(file)||!fs.readFileSync(file,'utf8').includes('<!-- f90-article-v6 -->'))fs.writeFileSync(file,articlePage(a,(relatedByRubric.get(a.rubric)||[]).filter(b=>b.id!==a.id).slice(0,3),clubs.filter(c=>matchesClub(a,c))));
  keep.add(name);
 }
 for(const name of fs.readdirSync(dir))if(/^[a-zA-Z0-9_-]+\.html$/.test(name)&&!keep.has(name)&&fs.readFileSync(path.join(dir,name),'utf8').startsWith('<!-- f90-generated -->'))fs.unlinkSync(path.join(dir,name));
 for(let page=1;page<=pages;page++){
 const pageFile=page===1?'index.html':'page-'+page+'.html';
 const pageUrl=BASE+'news/'+(page===1?'':'page-'+page+'.html');
 const pagination='<nav aria-label="Страницы архива">'+(page>1?'<a href="news/'+(page===2?'':'page-'+(page-1)+'.html')+'">← Новее</a> · ':'')+'Страница '+page+' из '+pages+(page<pages?' · <a href="news/page-'+(page+1)+'.html">Ранее →</a>':'')+'</nav>';
 const index=`<!-- f90-generated --><!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="../"><title>Все футбольные новости${page>1?` — страница ${page}`:''} — Футбол 90+</title><meta name="description" content="Свежие новости футбола: результаты, трансферы, травмы и видео."><link rel="canonical" href="${pageUrl}"><link rel="stylesheet" href="news.css"><script src="migration.js"></script><script src="editor-tools.js" defer></script><link rel="stylesheet" href="analytics.css?v=1"><script src="analytics.js?v=1" defer></script></head><body><header><a class="brand" href="./">Футбол <b>90+</b></a><a href="./">Вертикальная лента</a></header><main><h1>Все новости</h1>${sectionsNav('all')}<div class="news-list">${visible.slice((page-1)*pageSize,page*pageSize).map(a=>`<article><p class="meta">${esc(a.rubric||'Футбол')} · ${esc(a.cat)}</p><h2><a href="news/${esc(a.id)}.html">${esc(a.title)}</a></h2><p>${esc(a.lede)}</p></article>`).join('')}</div>${pagination}</main></body></html>`;
 fs.writeFileSync(path.join(dir,pageFile),index);
 }
 const clubUrls=buildClubPages(root,visible,clubs);
 const sectionUrls=buildSections(root,articles);
 const guideUrls=buildGuides(root);
 const insightUrls=buildInsights(root);
 const digestUrls=buildDigests(root,articles);
 const urls=[BASE,BASE+'contacts.html',BASE+'storage.html',BASE+'about.html',BASE+'advertising.html',BASE+'news/',...visible.map(a=>BASE+'news/'+a.id+'.html'),...Array.from({length:pages-1},(_,i)=>BASE+'news/page-'+(i+2)+'.html'),...clubUrls,...sectionUrls,...guideUrls,...insightUrls,...digestUrls];
 fs.writeFileSync(path.join(root,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(url=>'<url><loc>'+esc(url)+'</loc></url>').join('')+'</urlset>\n');
 return articles.length;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log('Страниц новостей:',buildPages());
