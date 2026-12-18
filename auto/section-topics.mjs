import '../article-url.js';
import '../video-media.js';

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const topics=[
 {id:'transfers',title:'Трансферы и слухи',matches:a=>a.type==='transfer'||['Трансфер','Слух'].includes(a.cat)},
 {id:'injuries',title:'Травмы и восстановление',matches:a=>a.type==='injury'||a.cat==='Травма'},
 {id:'matches',title:'Матчи и результаты',matches:a=>a.type==='match'||a.cat==='Матч'}
];

export function sectionTopics(items){
 const seen=new Set();
 const articles=items.filter(a=>globalThis.F90Video.visible(a)&&!['video','telegram','table','tour'].includes(a.type)).slice().sort((a,b)=>(Date.parse(b.added)||0)-(Date.parse(a.added)||0)||a.id.localeCompare(b.id)).filter(a=>{
  const url=globalThis.F90ArticleURL.path(a);if(seen.has(url))return false;seen.add(url);return true;
 });
 return topics.map(t=>({...t,items:articles.filter(t.matches).slice(0,3)})).filter(t=>t.items.length);
}

export function sectionTopicNav(local,groups){
 return `<nav class="section-nav" aria-label="Темы раздела"><a href="${local}#latest">Последние новости</a>${groups.map(g=>`<a href="${local}#${g.id}">${g.title}</a>`).join('')}</nav>`;
}

export function sectionTopicBlocks(groups){
 return groups.map(g=>`<section id="${g.id}" class="club-section section-topic"><h2>${g.title}</h2><ul class="club-topic-links">${g.items.map(a=>{
  const date=Number.isFinite(Date.parse(a.added))?` · <time datetime="${esc(new Date(a.added).toISOString())}">${new Date(a.added).toLocaleDateString('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'long',year:'numeric'})}</time>`:'';
  return `<li><span class="meta">${esc(a.cat||'Новости')}${date}</span><a href="${esc(globalThis.F90ArticleURL.path(a))}">${esc(a.title)}</a></li>`;
 }).join('')}</ul>${g.id==='transfers'?'<p class="meta"><a href="guides/transfer-status.html">Как отличить слух от состоявшегося перехода →</a></p>':''}</section>`).join('');
}
