import '../article-url.js';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import '../club-matching.js';
const BASE='https://90plus.ru/';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function plural(n,one,few,many){const value=Math.abs(Number(n)),last=value%10,tail=value%100;return last===1&&tail!==11?one:last>=2&&last<=4&&(tail<12||tail>14)?few:many;}
const norm=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[«»"“”]/g,'').replace(/\s+/g,' ').trim();
export function matchesClub(a,c){return globalThis.F90ClubMatching.matches(a,c);}

export function readClubs(root){
 if(!fs.existsSync(path.join(root,'clubs.js')))return [];
 const c={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'clubs.js'),'utf8'),c,{timeout:1000});
 return (c.window.CLUBS||[]).filter(x=>/^[a-zA-Z0-9_-]+$/.test(x.id));
}
export function readRussianClubs(root){return readClubs(root).filter(x=>x.rubric==='Россия');}
const date=s=>Number.isFinite(Date.parse(s))?new Date(s).toLocaleString('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+' МСК':'';
function gamesSection(title,games,finished){
 if(!games.length)return '';
 return `<section class="club-section"><h2>${title}</h2><ul class="club-games">${games.map(g=>`<li><time>${esc(date(g.t))}</time><div><span>${esc(g.h)}</span><strong>${finished?esc(g.hs)+':'+esc(g.as):':'}</strong><span>${esc(g.a)}</span></div></li>`).join('')}</ul></section>`;
}
export function clubPage(c,articles,league={},now=Date.now()){
 const name=c.id==='club-1'&&c.name==='Динамо'?'Динамо Москва':c.id==='club-4'&&c.name==='Спартак'?'Спартак Москва':c.id==='club-10'&&c.name==='Локомотив'?'Локомотив Москва':c.name;
 const relevant=articles.filter(a=>matchesClub(a,c));
 const news=relevant.filter(a=>!['video','telegram'].includes(a.type)),videos=relevant.filter(a=>['video','telegram'].includes(a.type));
 const row=(league.table||[]).find(r=>norm(r.team)===norm(c.name));
 const own=g=>norm(g.h)===norm(c.name)||norm(g.a)===norm(c.name);
 const upcoming=(league.calendar||[]).filter(g=>own(g)&&Date.parse(g.t)>=now).sort((a,b)=>Date.parse(a.t)-Date.parse(b.t)).slice(0,3);
 const results=(league.results||[]).flatMap(r=>r.games||[]).filter(g=>own(g)&&Number.isInteger(g.hs)&&Number.isInteger(g.as)).sort((a,b)=>(Date.parse(b.t)||0)-(Date.parse(a.t)||0)).slice(0,5);
 const description=`${name}: последние новости, трансферы, расписание ближайших матчей, результаты и положение в таблице РПЛ.`;
 const cards=(items,title)=>items.length?`<section class="club-section"><h2>${title}</h2><div class="news-list">${items.slice(0,30).map(a=>`<article><p class="meta">${esc(a.cat)}</p><h3><a href="${esc(globalThis.F90ArticleURL.path(a))}">${esc(a.title)}</a></h3><p>${esc(a.lede)}</p></article>`).join('')}</div></section>`:'';
 const logo=/^https:\/\/pictures\.cdn\.sports\.ru\//.test(c.logo||'')?`<img src="${esc(c.logo)}" alt="" width="64" height="64">`:'';
 return `<!-- f90-generated --><!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="../"><title>${esc(name)} — новости, трансферы, расписание и результаты | Футбол 90+</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${BASE}teams/${c.id}.html"><meta property="og:title" content="${esc(name)} — Футбол 90+"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${BASE}teams/${c.id}.html"><meta property="og:type" content="website"><link rel="stylesheet" href="news.css"><script src="club-follow.js" defer></script><script src="migration.js"></script><link rel="stylesheet" href="analytics.css?v=1"><script src="analytics.js?v=1" defer></script></head><body><header><a class="brand" href="./">Футбол <b>90+</b></a><a href="teams/">Клубы РПЛ</a></header><main><div class="club-hero">${logo}<div><p class="meta">Россия · РПЛ</p><h1>${esc(name)}</h1></div></div><button class="follow-club" data-follow-club="${c.id}" aria-pressed="false">В мои клубы</button><p class="follow-status" role="status">Выбор сохранится в этом браузере.</p>${row?`<section class="club-standing" aria-label="Положение в таблице РПЛ"><div><strong>${esc(row.n)}</strong><span>место</span></div><div><strong>${esc(row.pts)}</strong><span>${plural(row.pts,'очко','очка','очков')}</span></div><div><strong>${esc(row.p)}</strong><span>${plural(row.p,'матч','матча','матчей')}</span></div><div><strong>${esc(row.gd)}</strong><span>разница мячей</span></div></section>`:''}${upcoming.length?`<section class="club-section"><h2>Когда ближайший матч ${esc(name)}?</h2><p>${esc(upcoming[0].h)} — ${esc(upcoming[0].a)}: ${esc(date(upcoming[0].t))}. Время и соперник приведены по текущему календарю; расписание может измениться.</p></section>`:''}${gamesSection('Ближайшие матчи',upcoming,false)}${gamesSection('Последние результаты',results,true)}${news.length?cards(news,'Новости команды'):'<section class="club-section"><h2>Новости команды</h2><p>Пока нет опубликованных новостей этой команды. Матчи и положение в таблице доступны выше.</p></section>'}${cards(news.filter(a=>a.type==='transfer'||a.cat==='Трансфер'||a.cat==='Слух'),'Трансферы и слухи')}${cards(news.filter(a=>a.type==='injury'),'Травмы и восстановление')}${cards(videos,'Видео команды')}<a class="back" href="./">В вертикальную ленту →</a></main><footer><a href="contacts.html">Контакты</a> · <a href="storage.html">Cookies и настройки</a> · <a href="about.html">О проекте</a> · <a href="teams/">Клубы РПЛ</a> · <a href="news/">Все новости</a></footer></body></html>`;
}
export function buildClubPages(root,articles,clubs=readRussianClubs(root)){
 if(!clubs.length)return [];
 clubs=[...clubs].sort((a,b)=>a.name.localeCompare(b.name,'ru'));
 const ctx={window:{}};
 if(fs.existsSync(path.join(root,'tables.js')))vm.runInNewContext(fs.readFileSync(path.join(root,'tables.js'),'utf8'),ctx,{timeout:1000});
 const league=ctx.window.TABLES?.['Россия']||{};
 const dir=path.join(root,'teams');fs.mkdirSync(dir,{recursive:true});
 for(const c of clubs)fs.writeFileSync(path.join(dir,c.id+'.html'),clubPage(c,articles,league));
 fs.writeFileSync(path.join(dir,'index.html'),`<!-- f90-generated --><!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="../"><title>Клубы РПЛ — Футбол 90+</title><meta name="description" content="Клубы РПЛ: новости команд, видео, ближайшие матчи и результаты."><link rel="canonical" href="${BASE}teams/"><link rel="stylesheet" href="news.css"><script src="migration.js"></script><link rel="stylesheet" href="analytics.css?v=1"><script src="analytics.js?v=1" defer></script></head><body><header><a class="brand" href="./">Футбол <b>90+</b></a><a href="news/">Новости</a></header><main><h1>Клубы РПЛ</h1><div class="club-directory">${clubs.map(c=>`<a href="teams/${c.id}.html">${/^https:\/\/pictures\.cdn\.sports\.ru\//.test(c.logo||'')?`<img src="${esc(c.logo)}" alt="" width="36" height="36" loading="lazy" onerror="this.hidden=true">`:''}<span>${esc(c.name)}</span></a>`).join('')}</div></main></body></html>`);
 return [BASE+'teams/',...clubs.map(c=>BASE+'teams/'+c.id+'.html')];
}
