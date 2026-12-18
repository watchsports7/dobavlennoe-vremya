import '../article-url.js';
import fs from 'node:fs';
import path from 'node:path';
import '../video-media.js';
import {articleClubLinks,russianClubNav} from './club-links.mjs';
import {sectionTopics,sectionTopicNav,sectionTopicBlocks} from './section-topics.mjs';

const BASE='https://90plus.ru/';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const SECTIONS=[
 {id:'russia',name:'Россия',title:'Новости российского футбола',description:'Российский футбол: новости РПЛ, Кубка России и сборной. Трансферы и слухи, травмы игроков и результаты матчей.',intro:'Новости российского футбола собраны в одной ленте: клубы РПЛ, Кубок России и сборная. Для расписания, результатов и положения конкретной команды откройте её страницу ниже.'},
 {id:'england',name:'Англия',title:'Новости английского футбола — АПЛ и кубки',description:'Новости английского футбола: АПЛ, Кубок Англии и Кубок лиги. Переходы игроков, трансферные слухи, травмы и события матчей.',intro:'АПЛ — Английская Премьер-лига. Здесь также собраны публикации о Кубке Англии и Кубке английской лиги. Подборки ниже помогают найти последние сообщения о переходах, травмах и матчах.'},
 {id:'spain',name:'Испания',title:'Новости испанского футбола — Ла Лига и кубки',description:'Новости футбола Испании: Ла Лига и кубковые турниры. Трансферы, состояние игроков и события матчей испанских клубов.',intro:'Ла Лига — чемпионат Испании. В этом разделе рядом с новостями чемпионата публикуются события кубковых турниров и новости испанских клубов. Открывайте материал, чтобы узнать подробности события.'},
 {id:'france',name:'Франция',title:'Новости французского футбола — Лига 1 и кубки',description:'Французский футбол: новости Лиги 1 и кубковых турниров. Трансферы, травмы и события матчей клубов Франции.',intro:'Лига 1 — высший дивизион чемпионата Франции. Раздел объединяет новости французских клубов в чемпионате и других турнирах. Трансферные слухи сохраняют отдельную отметку и не означают завершённый переход.'},
 {id:'germany',name:'Германия',title:'Новости немецкого футбола — Бундеслига и кубки',description:'Немецкий футбол: новости Бундеслиги и Кубка Германии. Переходы игроков, травмы и события матчей немецких клубов.',intro:'Бундеслига — чемпионат Германии. Здесь собраны публикации о немецких клубах, включая кубковые матчи. Новости доступны в порядке публикации; предыдущие страницы сохраняют более ранние события.'},
 {id:'champions-league',name:'Лига чемпионов',title:'Новости Лиги чемпионов УЕФА',description:'Лига чемпионов УЕФА: новости участников, события матчей и результаты. Состояние игроков и публикации о клубах в турнире.',intro:'Здесь собраны новости Лиги чемпионов УЕФА: события матчей и сообщения об участниках турнира. Для общего архива клуба или чемпионата используйте соседние рубрики — раздел посвящён именно Лиге чемпионов.'},
 {id:'europa-league',name:'Лига Европы',title:'Новости Лиги Европы УЕФА',description:'Лига Европы УЕФА: новости участников и матчей турнира. Результаты, состояние игроков и события команд.',intro:'Публикации о Лиге Европы УЕФА: участники, события матчей и состояние игроков. Новости других еврокубков находятся в отдельных разделах — Лига чемпионов и Лига конференций.'},
 {id:'conference-league',name:'Лига конференций',title:'Новости Лиги конференций УЕФА',description:'Лига конференций УЕФА: новости клубов и матчей турнира. Результаты, состав участников и события команд.',intro:'В разделе собраны события Лиги конференций УЕФА. Это отдельный архив турнира; публикации о Лиге чемпионов и Лиге Европы доступны по ссылкам на соседние рубрики.'}
];
export const sectionOf=rubric=>SECTIONS.find(s=>s.name===rubric);
export function sectionsNav(active='',{collapsible=false}={}){
 const nav=`<nav class="section-nav" aria-label="Рубрики новостей"><a href="news/"${active==='all'?' aria-current="page"':''}>Все новости</a>${SECTIONS.map(s=>`<a href="sections/${s.id}.html"${active===s.id?' aria-current="page"':''}>${s.name}</a>`).join('')}</nav>`;
 return collapsible?`<details class="archive-rubrics"><summary>Рубрики <span>${esc(SECTIONS.find(s=>s.id===active)?.name||'Все новости')}</span></summary>${nav}</details>`:nav;
}
export function articleBreadcrumb(article){
 const section=sectionOf(article.rubric);
 return `<nav class="breadcrumbs" aria-label="Путь к новости"><a href="./">Главная</a><span aria-hidden="true"> / </span>${section?`<a href="sections/${section.id}.html">${section.name}</a>`:'<a href="news/">Все новости</a>'}<span aria-hidden="true"> / </span><span>Новость</span></nav>`;
}
const pageFile=(id,page)=>id+(page>1?'-'+page:'')+'.html';
function page(title,description,url,body,{empty=false,schema}={}){
 const structured=schema?'<script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script>':'';
 return `<!-- f90-generated-sections -->
<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="../"><title>${esc(title)} — Футбол 90+</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${url}">${empty?'<meta name="robots" content="noindex, follow">':''}<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)} — Футбол 90+"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}"><link rel="icon" href="favicon.svg"><link rel="stylesheet" href="news.css"><script src="migration.js"></script><link rel="stylesheet" href="analytics.css?v=1"><script src="analytics.js?v=1" defer></script>${structured}</head><body><header><a class="brand" href="./">Футбол <b>90+</b></a><a href="sections/">Рубрики</a></header><main>${body}</main><footer><a href="./">Лента</a> · <a href="news/">Все новости</a> · <a href="teams/">Клубы РПЛ</a> · <a href="contacts.html">Контакты</a> · <a href="storage.html">Cookies и настройки</a></footer></body></html>`;
}
export function buildSections(root,articles,{pageSize=30,clubs=[]}={}){
 if(!Number.isInteger(pageSize)||pageSize<1||pageSize>100)throw Error('Недопустимый размер страницы рубрики');
 const dir=path.join(root,'sections');fs.mkdirSync(dir,{recursive:true});
 const visible=articles.filter(globalThis.F90Video.visible).sort((a,b)=>(Date.parse(b.added)||0)-(Date.parse(a.added)||0)||a.id.localeCompare(b.id));
 const groups=new Map(SECTIONS.map(s=>[s.id,visible.filter(a=>a.rubric===s.name)])),keep=new Set(['index.html']),urls=[BASE+'sections/'];
 for(const section of SECTIONS){
  const items=groups.get(section.id),pages=Math.max(1,Math.ceil(items.length/pageSize)),topics=sectionTopics(items);
  for(let n=1;n<=pages;n++){
   const name=pageFile(section.id,n),url=BASE+'sections/'+name,title=section.title+(n>1?' — страница '+n:'');keep.add(name);if(items.length)urls.push(url);
   const pageItems=items.slice((n-1)*pageSize,n*pageSize);
   const list=pageItems.map(a=>{
    const date=Number.isFinite(Date.parse(a.added))?` · <time datetime="${new Date(a.added).toISOString()}">${new Date(a.added).toLocaleString('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'})} МСК</time>`:'';
    return `<article><p class="meta">${esc(a.cat||'Новости')}${date}</p><h2><a href="${esc(globalThis.F90ArticleURL.path(a))}">${esc(a.title)}</a></h2><p>${esc(a.lede)}</p>${articleClubLinks(a,clubs)}</article>`;
   }).join('');
   const pagination=pages>1?`<nav class="archive-pages" aria-label="Страницы рубрики">${n>1?`<a rel="prev" href="sections/${pageFile(section.id,n-1)}">← Новее</a>`:''}<span>Страница ${n} из ${pages}</span>${n<pages?`<a rel="next" href="sections/${pageFile(section.id,n+1)}">Ранее →</a>`:''}</nav>`:'';
   const description=section.description+(n>1?' Архив, страница '+n+'.':'');
   const breadcrumbs=[{name:'Главная',item:BASE},{name:'Рубрики',item:BASE+'sections/'},{name:section.name,item:BASE+'sections/'+pageFile(section.id,1)},...(n>1?[{name:'Страница '+n,item:url}]:[])];
   const schema={'@context':'https://schema.org','@graph':[
    {'@type':'CollectionPage','@id':url+'#page',url,name:title,description,inLanguage:'ru',breadcrumb:{'@id':url+'#breadcrumbs'},mainEntity:{'@type':'ItemList',numberOfItems:pageItems.length,itemListElement:pageItems.map((a,i)=>({'@type':'ListItem',position:i+1,name:a.title,url:BASE+globalThis.F90ArticleURL.path(a)}))}},
    {'@type':'BreadcrumbList','@id':url+'#breadcrumbs',itemListElement:breadcrumbs.map((b,i)=>({'@type':'ListItem',position:i+1,...b}))}
   ]};
   const intro=n===1?(section.intro||section.description):'Более ранние публикации раздела «'+section.name+'». Свежие новости и тематические подборки находятся на первой странице.';
   const topicNav=items.length&&n===1?sectionTopicNav('sections/'+name,topics):'';
   fs.writeFileSync(path.join(dir,name),page(title,description,url,`<nav class="breadcrumbs" aria-label="Путь к разделу"><a href="./">Главная</a> / <a href="sections/">Рубрики</a> / ${n>1?`<a href="sections/${pageFile(section.id,1)}">${section.name}</a> / <span>Страница ${n}</span>`:`<span>${section.name}</span>`}</nav><h1>${esc(title)}</h1><p class="section-intro">${esc(intro)}</p>${sectionsNav(section.id)}${topicNav}${section.id==='russia'&&n===1?russianClubNav(clubs):''}${items.length?`<section id="latest"><h2>Новости${n>1?' — страница '+n:''}</h2><div class="news-list">${list}</div>${pagination}</section>${n===1?sectionTopicBlocks(topics):''}`:'<p class="section-empty">Пока нет опубликованных материалов в этой рубрике. <a href="news/">Посмотрите все новости.</a></p>'}`,{empty:!items.length,schema}));
  }
 }
 const directory=SECTIONS.map(s=>`<a href="sections/${s.id}.html"><strong>${s.name}</strong><span>${groups.get(s.id).length?'Материалов: '+groups.get(s.id).length:'Пока нет публикаций'}</span></a>`).join('');
 fs.writeFileSync(path.join(dir,'index.html'),page('Рубрики футбольных новостей','Новости футбола по странам и турнирам: Россия, Англия, Испания, Франция, Германия и еврокубки.',BASE+'sections/',`<nav class="breadcrumbs" aria-label="Путь к разделу"><a href="./">Главная</a> / <span>Рубрики</span></nav><h1>Рубрики футбольных новостей</h1><p class="section-intro">Выберите страну или турнир — здесь собраны опубликованные новости из архива сайта.</p><div class="section-directory">${directory}</div><a class="back" href="news/">Все новости →</a>`));
 for(const name of fs.readdirSync(dir))if(/^[a-z0-9-]+\.html$/.test(name)&&!keep.has(name)&&fs.readFileSync(path.join(dir,name),'utf8').startsWith('<!-- f90-generated-sections -->'))fs.unlinkSync(path.join(dir,name));
 return urls;
}
