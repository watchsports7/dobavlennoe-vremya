import fs from 'node:fs';
import {prepareArticleUrls} from './article-urls.mjs';
import '../article-url.js';
import '../reading.js';
import '../video-media.js';
import '../related.js';
import {buildDigests} from './digest.mjs';
import {buildInsights} from './insights.mjs';
import {buildGuides,articleGuideLink} from './guides.mjs';
import {buildSections,sectionsNav,articleBreadcrumb} from './section-pages.mjs';
import {updateArchive} from './article-archive.mjs';
import {articleLastmod} from './article-dates.mjs';
import {articleClubLinks} from './club-links.mjs';
import {buildClubPages,readClubs,matchesClub} from './club-pages.mjs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const BASE='https://90plus.ru/';
const articlePath=a=>globalThis.F90ArticleURL.path(a);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const https=s=>{try{return new URL(s).protocol==='https:';}catch{return false;}};
export function articlePage(a,related=[],clubs=[],canonicalArticle){
 if(!/^[a-zA-Z0-9_-]+$/.test(a.id))throw Error('Недопустимый ID статьи');
 const url=BASE+articlePath(canonicalArticle||(/^[a-zA-Z0-9_-]+$/.test(a.supersededBy||'')?{id:a.supersededBy}:a));
 if(a.publicationStatus==='review')return `<!-- f90-generated --><!doctype html><html lang="ru"><head><meta charset="utf-8"><base href="../"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, follow"><title>Материал на проверке — Футбол 90+</title><link rel="canonical" href="${url}"><link rel="stylesheet" href="news.css"></head><body><header><a class="brand" href="./">Футбол <b>90+</b></a></header><main><h1>Материал на редакционной проверке</h1><p>Публикация временно снята для проверки сведений.</p><p><a href="news/">Перейти к другим новостям</a></p></main></body></html>`;
 const correction='mailto:jekator@mail.ru?subject='+encodeURIComponent('Ошибка в новости: '+String(a.title).replace(/[\r\n]/g,' '))+'&body='+encodeURIComponent('Ссылка на материал: '+url+'\n\nЧто нужно исправить:\n\nПодтверждающий источник (если есть):');
 const image=a.photo?.src||(a.img?'assets/img/'+a.img+'-960.webp':a.poster);
 const imageUrl=image&&(https(image)?image:/^assets\/[a-zA-Z0-9_./-]+$/.test(image)?new URL(image,BASE).href:null);
 const date=Number.isFinite(Date.parse(a.added))?new Date(a.added).toISOString():null;
 const modified=Number.isFinite(Date.parse(a.modified))&&(!date||Date.parse(a.modified)>=Date.parse(date))?new Date(a.modified).toISOString():null;
 const schema={'@context':'https://schema.org','@type':'NewsArticle',headline:a.title,description:a.lede,mainEntityOfPage:url,inLanguage:'ru',publisher:{'@type':'Organization',name:'Футбол 90+',url:BASE,logo:{'@type':'ImageObject',url:BASE+'assets/brand/icon-192.png'}},articleSection:a.rubric||a.cat||'Футбол',...(a.author?{author:{'@type':'Person',name:a.author}}:{}),...(modified?{dateModified:modified}:{}),...(date?{datePublished:date}:{}),...(imageUrl?{image:[imageUrl]}:{})};
 const paragraphs=globalThis.F90Reading.details(a);
 const clip=a.type==='telegram'?globalThis.F90Video.telegramSource(a):a.type==='video'?a.video?.src:null;
 return `<!-- f90-generated --><!-- f90-article-v${clip?'10':'9'} -->
<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><base href="../"><title>${esc(a.title)} — Футбол 90+</title><meta name="description" content="${esc(a.lede)}"><link rel="canonical" href="${url}"><meta property="og:type" content="article"><meta property="og:url" content="${url}"><meta property="og:title" content="${esc(a.title)}"><meta property="og:description" content="${esc(a.lede)}">${imageUrl?`<meta property="og:image" content="${esc(imageUrl)}">`:''}<meta name="twitter:card" content="${imageUrl?'summary_large_image':'summary'}"><link rel="icon" href="favicon.svg"><link rel="stylesheet" href="news.css?v=4"><link rel="stylesheet" href="reader-text.css?v=1">${clip?'<link rel="stylesheet" href="video-player.css?v=1"><script src="video-player.js?v=1" defer></script>':''}<script src="reader-text.js?v=1" defer></script><script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script><script src="migration.js"></script><script src="page-route.js?v=3" defer></script><script src="editor-tools.js" defer></script><link rel="stylesheet" href="analytics.css?v=1"><script src="analytics.js?v=1" defer></script></head><body class="article-page"><header><a class="brand" href="./">Футбол <b>90+</b></a><a class="article-header-news" href="news/">Все новости</a></header><main>${articleBreadcrumb(a)}<article><p class="meta">${esc(a.rubric||'Футбол')} · ${esc(a.cat||'Новости')}${date?` · <time datetime="${date}">${new Date(date).toLocaleString('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'})} МСК</time>`:''}</p>${a.supersededBy?`<p class="source">Есть <a href="${url}">уточнённая публикация об этом событии</a>. Эта страница сохранена для старых ссылок.</p>`:''}<h1>${esc(a.title)}</h1>${a.author?`<p class="source">Автор: ${esc(a.author)}</p>`:''}<p class="lede">${esc(a.lede)}</p>${clip?`<video controls data-news-video playsinline preload="none" src="${esc(clip)}"${imageUrl?` poster="${esc(imageUrl)}"`:''}></video>`:imageUrl?`<img class="photo" src="${esc(imageUrl)}" alt="${esc(a.alt||a.title)}">`:''}${paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}${a.tg&&/^[a-zA-Z0-9_]+\/\d+$/.test(a.tg)?`<p class="source">${clip?'Видео:':'Видео доступно в Telegram:'} <a href="https://t.me/${esc(a.tg)}" rel="noopener nofollow">Telegram @${esc(a.tg.split('/')[0])}</a></p>`:''}${a.photo?.credit?`<p class="source">Фото: ${https(a.photo.url)?`<a href="${esc(a.photo.url)}">${esc(a.photo.credit)}</a>`:esc(a.photo.credit)}</p>`:''}${articleGuideLink(a)}${clubs.length?`<nav class="article-clubs" aria-label="Клубы в новости">${clubs.map(c=>`<a href="teams/${esc(c.id)}.html">${esc(c.name)}</a>`).join('')}</nav>`:''}<p><a class="editor-edit" href="admin/?edit=${esc(a.id)}" target="_blank" rel="noopener">✎ Править новость</a></p><p class="source"><a href="${esc(correction)}">Сообщить об ошибке</a></p><a class="back" href="./#${esc(a.id)}">Читать в ленте →</a></article>${related.length?`<nav class="related" aria-label="Другие новости"><h2>Ещё по теме</h2>${related.map(x=>`<a href="${esc(articlePath(x))}">${esc(x.title)}</a>`).join('')}</nav>`:''}</main><footer><a href="contacts.html">Контакты</a> · <a href="storage.html">Cookies и настройки</a> · <a href="about.html">О проекте</a> · <a href="news/">Все новости</a> · <a href="sections/">Рубрики</a> · <a href="guides/">Справочник</a> · <a href="digest/">90 секунд</a> · <a href="insights/">РПЛ в цифрах</a> · <a href="advertising.html">Рекламодателям</a></footer><aside class="article-toolbar" aria-label="Действия с новостью" data-article-id="${esc(a.id)}"><a href="news/">Все новости</a><button id="article-share" type="button" hidden>Поделиться</button><p id="article-share-status" role="status" aria-live="polite"></p><label class="article-share-manual" id="article-share-manual" hidden>Ссылка на новость<input id="article-share-url" type="text" readonly aria-label="Ссылка на новость для копирования"></label></aside></body></html>`;
}
export function buildPages(root=ROOT){
 const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'articles.js'),'utf8'),ctx,{timeout:1000});
 const articles=prepareArticleUrls(root,updateArchive(root,ctx.window.ARTICLES||[])),dir=path.join(root,'news');fs.mkdirSync(dir,{recursive:true});
 const catalog=readClubs(root),clubs=catalog.filter(c=>c.rubric==='Россия');
 const visible=articles.filter(globalThis.F90Video.visible);
 const relatedTo=globalThis.F90Related.create(visible,catalog);
 const keep=new Set(['index.html']),byId=new Map(articles.map(a=>[a.id,a]));
 const pageSize=30,pages=Math.max(1,Math.ceil(visible.length/pageSize));
 for(let page=2;page<=pages;page++)keep.add('page-'+page+'.html');
 for(const a of articles){
  const name=a.slug+'.html',file=path.join(dir,name),target=byId.get(a.supersededBy)||a;
  const html=articlePage(a,relatedTo(a),clubs.filter(c=>matchesClub(a,c)),target);
  if(!fs.existsSync(file)||fs.readFileSync(file,'utf8')!==html)fs.writeFileSync(file,html);
  keep.add(name);
  const legacy=a.id+'.html';keep.add(legacy);
  const alias=html.replace('<meta charset="utf-8">','<meta charset="utf-8"><meta http-equiv="refresh" content="0;url='+esc(BASE+articlePath(target))+'">');
  fs.writeFileSync(path.join(dir,legacy),alias);
 }
 for(const name of fs.readdirSync(dir))if(/^[a-zA-Z0-9_-]+\.html$/.test(name)&&!keep.has(name)&&fs.readFileSync(path.join(dir,name),'utf8').startsWith('<!-- f90-generated -->'))fs.unlinkSync(path.join(dir,name));
 for(let page=1;page<=pages;page++){
 const pageFile=page===1?'index.html':'page-'+page+'.html';
 const pageUrl=BASE+'news/'+(page===1?'':'page-'+page+'.html');
 const pagination=position=>'<nav class="archive-pages" aria-label="Страницы архива — '+position+'">'+(page>1?'<a rel="prev" href="news/'+(page===2?'':'page-'+(page-1)+'.html')+'">← Новее</a>':'<span class="archive-pages__disabled" aria-disabled="true">← Новее</span>')+'<span class="archive-pages__position">Страница '+page+' из '+pages+'</span>'+(page<pages?'<a rel="next" href="news/page-'+(page+1)+'.html">Ранее →</a>':'<span class="archive-pages__disabled" aria-disabled="true">Ранее →</span>')+'</nav>';
 const index=`<!-- f90-generated --><!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="../"><title>Все футбольные новости${page>1?` — страница ${page}`:''} — Футбол 90+</title><meta name="description" content="Свежие новости футбола: результаты, трансферы, травмы и видео."><link rel="canonical" href="${pageUrl}"><link rel="stylesheet" href="news.css?v=2"><script src="migration.js"></script><script src="editor-tools.js" defer></script><link rel="stylesheet" href="analytics.css?v=1"><script src="analytics.js?v=1" defer></script></head><body class="news-archive"><header><a class="brand" href="./">Футбол <b>90+</b></a><a class="archive-home" href="./">Главная</a></header><main><h1>Все новости</h1><p class="archive-intro">От новых к старым · Материалов: ${visible.length}</p>${sectionsNav('all',{collapsible:true})}${pages>1?pagination('вверху'):''}<div class="news-list">${visible.length?visible.slice((page-1)*pageSize,page*pageSize).map(a=>{const date=Number.isFinite(Date.parse(a.added))?`<time datetime="${new Date(a.added).toISOString()}">${new Date(a.added).toLocaleString('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'})} МСК</time>`:'';return `<article><p class="meta"><span>${esc(a.rubric||'Футбол')} · ${esc(a.cat||'Новости')}</span>${date}</p><h2><a href="${esc(articlePath(a))}">${esc(a.title)}</a></h2><p class="archive-lede">${esc(a.lede)}</p>${articleClubLinks(a,clubs)}</article>`;}).join(''):'<p class="section-empty">Пока нет опубликованных новостей. <a href="./">Открыть главную</a></p>'}</div>${pagination('внизу')}</main><footer><a href="./">Главная</a> · <a href="sections/">Рубрики</a> · <a href="contacts.html">Контакты</a></footer></body></html>`;
 fs.writeFileSync(path.join(dir,pageFile),index);
 }
 const clubUrls=buildClubPages(root,visible,clubs);
 const sectionUrls=buildSections(root,articles,{clubs});
 const guideUrls=buildGuides(root,visible);
 const insightUrls=buildInsights(root);
 const digestUrls=buildDigests(root,articles);
 const urls=[BASE,BASE+'contacts.html',BASE+'storage.html',BASE+'about.html',BASE+'advertising.html',BASE+'news/',...visible.map(a=>BASE+articlePath(a)),...Array.from({length:pages-1},(_,i)=>BASE+'news/page-'+(i+2)+'.html'),...clubUrls,...sectionUrls,...guideUrls,...insightUrls,...digestUrls];
 const changed=new Map(visible.map(a=>[BASE+articlePath(a),articleLastmod(a)]));
 fs.writeFileSync(path.join(root,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(url=>'<url><loc>'+esc(url)+'</loc>'+(changed.get(url)?'<lastmod>'+changed.get(url)+'</lastmod>':'')+'</url>').join('')+'</urlset>\n');
 return articles.length;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log('Страниц новостей:',buildPages());
