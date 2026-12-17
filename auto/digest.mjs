import '../article-url.js';
import fs from 'node:fs';
import path from 'node:path';
import {duplicateOf} from './quality.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function digestItems(items){
 let seconds=0;const selected=[];
 const ranked=items.slice().sort((a,b)=>Number(b.featured===true)-Number(a.featured===true)||(b.editorialPriority?.importance||0)-(a.editorialPriority?.importance||0)||(b.editorialPriority?.score||0)-(a.editorialPriority?.score||0));
 for(const a of ranked){if(a.publicationStatus==='review'||['telegram','video'].includes(a.type)||a.supersededBy||duplicateOf(a,selected))continue;const duration=Math.max(5,Math.ceil(([a.title,a.lede].join(' ').match(/\S+/g)||[]).length/200*60));if(seconds+duration>90||selected.length>=10)continue;selected.push(a);seconds+=duration;}
 return {items:selected,seconds};
}
const moscowDay=date=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(date));
export function buildDigests(root,articles){
 const groups=new Map(),dir=path.join(root,'digest');fs.mkdirSync(dir,{recursive:true});
 for(const a of articles)if(a.publicationStatus!=='review'&&Number.isFinite(Date.parse(a.added))&&!a.supersededBy){const day=moscowDay(a.added);groups.set(day,[...(groups.get(day)||[]),a]);}
 const days=[...groups.keys()].sort().reverse(),urls=[];
 const shell=(title,url,body)=>`<!-- f90-generated --><!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="../"><title>${esc(title)} — Футбол 90+</title><meta name="description" content="Короткая подборка опубликованных футбольных новостей со ссылками на подробности."><link rel="canonical" href="${url}"><link rel="stylesheet" href="news.css"><link rel="stylesheet" href="analytics.css?v=1"><script src="analytics.js?v=1" defer></script></head><body><header><a class="brand" href="./">Футбол <b>90+</b></a><a href="digest/">Все подборки</a></header><main>${body}</main><footer><a href="./">Лента</a> · <a href="about.html">О проекте</a> · <a href="storage.html">Cookies и настройки</a></footer></body></html>`;
 for(const day of days){const selection=digestItems(groups.get(day));if(!selection.items.length)continue;const url='https://90plus.ru/digest/'+day+'.html';urls.push(url);fs.writeFileSync(path.join(dir,day+'.html'),shell('Футбол за 90 секунд: '+day,url,`<h1>90 секунд · ${esc(day)}</h1><p>Коротко из опубликованного за этот день по московскому времени. Оценка чтения заголовков и анонсов — ${selection.seconds} сек при скорости 200 слов в минуту. Подробности в неё не входят. Это подборка, а не полный список событий дня.</p><div class="news-list">${selection.items.map(a=>`<article><p class="meta">${esc(a.rubric||'Футбол')}</p><h2><a href="${esc(globalThis.F90ArticleURL.path(a))}">${esc(a.title)}</a></h2><p>${esc(a.lede)}</p></article>`).join('')}</div>`));}
 for(const name of fs.readdirSync(dir))if(/^\d{4}-\d{2}-\d{2}\.html$/.test(name)&&!urls.includes('https://90plus.ru/digest/'+name)&&fs.readFileSync(path.join(dir,name),'utf8').startsWith('<!-- f90-generated -->'))fs.unlinkSync(path.join(dir,name));
 const index='https://90plus.ru/digest/';fs.writeFileSync(path.join(dir,'index.html'),shell('Футбол за 90 секунд',index,`<h1>Футбол за 90 секунд</h1><p class="lede">Короткие подборки новостей по дням.</p><p>Подборки обновляются вместе с публикациями. У каждой новости есть отдельная страница.</p><ul>${urls.map(url=>`<li><a href="${url}">${esc(url.match(/\d{4}-\d{2}-\d{2}/)[0])}</a></li>`).join('')}</ul>`));
 return [index,...urls];
}
