import '../article-url.js';
import fs from 'node:fs';
import path from 'node:path';
import '../video-media.js';
import {articleClubLinks,russianClubNav} from './club-links.mjs';

const BASE='https://90plus.ru/';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const SECTIONS=[
 {id:'russia',name:'Россия',title:'Новости российского футбола',description:'Российский футбол: новости клубов и сборной, трансферы, результаты и события турниров.'},
 {id:'england',name:'Англия',title:'Новости футбола Англии',description:'Английский футбол: новости клубов, трансферы, результаты и события турниров.'},
 {id:'spain',name:'Испания',title:'Новости футбола Испании',description:'Испанский футбол: новости клубов, трансферы, результаты и события турниров.'},
 {id:'france',name:'Франция',title:'Новости футбола Франции',description:'Французский футбол: новости клубов, трансферы, результаты и события турниров.'},
 {id:'germany',name:'Германия',title:'Новости футбола Германии',description:'Немецкий футбол: новости клубов, трансферы, результаты и события турниров.'},
 {id:'champions-league',name:'Лига чемпионов',title:'Новости Лиги чемпионов',description:'Лига чемпионов: новости участников, результаты матчей и события турнира.'},
 {id:'europa-league',name:'Лига Европы',title:'Новости Лиги Европы',description:'Лига Европы: новости участников, результаты матчей и события турнира.'},
 {id:'conference-league',name:'Лига конференций',title:'Новости Лиги конференций',description:'Лига конференций: новости участников, результаты матчей и события турнира.'}
];
export const sectionOf=rubric=>SECTIONS.find(s=>s.name===rubric);
export function sectionsNav(active=''){
 return `<nav class="section-nav" aria-label="Рубрики новостей"><a href="news/"${active==='all'?' aria-current="page"':''}>Все новости</a>${SECTIONS.map(s=>`<a href="sections/${s.id}.html"${active===s.id?' aria-current="page"':''}>${s.name}</a>`).join('')}</nav>`;
}
export function articleBreadcrumb(article){
 const section=sectionOf(article.rubric);
 return `<nav class="breadcrumbs" aria-label="Путь к новости"><a href="./">Главная</a><span aria-hidden="true"> / </span>${section?`<a href="sections/${section.id}.html">${section.name}</a>`:'<a href="news/">Все новости</a>'}<span aria-hidden="true"> / </span><span>Новость</span></nav>`;
}
const pageFile=(id,page)=>id+(page>1?'-'+page:'')+'.html';
function page(title,description,url,body,{empty=false}={}){
 return `<!-- f90-generated-sections -->
<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="../"><title>${esc(title)} — Футбол 90+</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${url}">${empty?'<meta name="robots" content="noindex, follow">':''}<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)} — Футбол 90+"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}"><link rel="icon" href="favicon.svg"><link rel="stylesheet" href="news.css"><script src="migration.js"></script><link rel="stylesheet" href="analytics.css?v=1"><script src="analytics.js?v=1" defer></script></head><body><header><a class="brand" href="./">Футбол <b>90+</b></a><a href="sections/">Рубрики</a></header><main>${body}</main><footer><a href="./">Лента</a> · <a href="news/">Все новости</a> · <a href="teams/">Клубы РПЛ</a> · <a href="contacts.html">Контакты</a> · <a href="storage.html">Cookies и настройки</a></footer></body></html>`;
}
export function buildSections(root,articles,{pageSize=30,clubs=[]}={}){
 if(!Number.isInteger(pageSize)||pageSize<1||pageSize>100)throw Error('Недопустимый размер страницы рубрики');
 const dir=path.join(root,'sections');fs.mkdirSync(dir,{recursive:true});
 const visible=articles.filter(globalThis.F90Video.visible).sort((a,b)=>(Date.parse(b.added)||0)-(Date.parse(a.added)||0)||a.id.localeCompare(b.id));
 const groups=new Map(SECTIONS.map(s=>[s.id,visible.filter(a=>a.rubric===s.name)])),keep=new Set(['index.html']),urls=[BASE+'sections/'];
 for(const section of SECTIONS){
  const items=groups.get(section.id),pages=Math.max(1,Math.ceil(items.length/pageSize));
  for(let n=1;n<=pages;n++){
   const name=pageFile(section.id,n),url=BASE+'sections/'+name,title=section.title+(n>1?' — страница '+n:'');keep.add(name);if(items.length)urls.push(url);
   const list=items.slice((n-1)*pageSize,n*pageSize).map(a=>{
    const date=Number.isFinite(Date.parse(a.added))?` · <time datetime="${new Date(a.added).toISOString()}">${new Date(a.added).toLocaleString('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'})} МСК</time>`:'';
    return `<article><p class="meta">${esc(a.cat||'Новости')}${date}</p><h2><a href="${esc(globalThis.F90ArticleURL.path(a))}">${esc(a.title)}</a></h2><p>${esc(a.lede)}</p>${articleClubLinks(a,clubs)}</article>`;
   }).join('');
   const pagination=pages>1?`<nav class="archive-pages" aria-label="Страницы рубрики">${n>1?`<a rel="prev" href="sections/${pageFile(section.id,n-1)}">← Новее</a>`:''}<span>Страница ${n} из ${pages}</span>${n<pages?`<a rel="next" href="sections/${pageFile(section.id,n+1)}">Ранее →</a>`:''}</nav>`:'';
   fs.writeFileSync(path.join(dir,name),page(title,section.description,url,`<nav class="breadcrumbs" aria-label="Путь к разделу"><a href="./">Главная</a> / <a href="sections/">Рубрики</a> / <span>${section.name}</span></nav><h1>${esc(section.title)}</h1><p class="section-intro">${esc(section.description)}</p>${sectionsNav(section.id)}${section.id==='russia'&&n===1?russianClubNav(clubs):''}${items.length?`<div class="news-list">${list}</div>${pagination}`:'<p class="section-empty">Пока нет опубликованных материалов в этой рубрике. <a href="news/">Посмотрите все новости.</a></p>'}`,{empty:!items.length}));
  }
 }
 const directory=SECTIONS.map(s=>`<a href="sections/${s.id}.html"><strong>${s.name}</strong><span>${groups.get(s.id).length?'Материалов: '+groups.get(s.id).length:'Пока нет публикаций'}</span></a>`).join('');
 fs.writeFileSync(path.join(dir,'index.html'),page('Рубрики футбольных новостей','Новости футбола по странам и турнирам: Россия, Англия, Испания, Франция, Германия и еврокубки.',BASE+'sections/',`<nav class="breadcrumbs" aria-label="Путь к разделу"><a href="./">Главная</a> / <span>Рубрики</span></nav><h1>Рубрики футбольных новостей</h1><p class="section-intro">Выберите страну или турнир — здесь собраны опубликованные новости из архива сайта.</p><div class="section-directory">${directory}</div><a class="back" href="news/">Все новости →</a>`));
 for(const name of fs.readdirSync(dir))if(/^[a-z0-9-]+\.html$/.test(name)&&!keep.has(name)&&fs.readFileSync(path.join(dir,name),'utf8').startsWith('<!-- f90-generated-sections -->'))fs.unlinkSync(path.join(dir,name));
 return urls;
}
