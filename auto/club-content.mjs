import '../article-url.js';
import '../club-matching.js';
import '../video-media.js';
import {articleLastmod} from './article-dates.mjs';
import {clubName,clubByTeam,clubPath} from './club-links.mjs';
export {clubName} from './club-links.mjs';
const BASE='https://90plus.ru/';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[«»"“”]/g,'').replace(/\s+/g,' ').trim();
const parsed=s=>Number.isFinite(Date.parse(s))?Date.parse(s):null;
const date=s=>parsed(s)!==null?new Date(s).toLocaleString('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})+' МСК':'';
export function plural(n,one,few,many){const value=Math.abs(Number(n)),last=value%10,tail=value%100;return last===1&&tail!==11?one:last>=2&&last<=4&&(tail<12||tail>14)?few:many;}
export function clubPageData(c,articles,league={},now=Date.now()){
 const name=clubName(c),names=new Set([norm(c.name),norm(name)]),own=g=>names.has(norm(g.h))||names.has(norm(g.a));
 const relevant=articles.filter(a=>globalThis.F90Video.visible(a)&&globalThis.F90ClubMatching.matches(a,c)).slice().sort((a,b)=>(parsed(b.added||b.sourcePublished)||0)-(parsed(a.added||a.sourcePublished)||0));
 const news=relevant.filter(a=>!['video','telegram','table','tour'].includes(a.type)).slice(0,30),videos=relevant.filter(a=>['video','telegram'].includes(a.type)).slice(0,12);
 const row=(league.table||[]).find(r=>names.has(norm(r.team)));
 const upcoming=(league.calendar||[]).filter(g=>own(g)&&g.h&&g.a&&parsed(g.t)!==null&&parsed(g.t)>=now).sort((a,b)=>parsed(a.t)-parsed(b.t)).slice(0,6);
 const results=(league.results||[]).flatMap(r=>(r.games||[]).map(g=>({...g,round:r.name||''}))).filter(g=>own(g)&&g.h&&g.a&&Number.isInteger(g.hs)&&Number.isInteger(g.as)&&g.hs>=0&&g.as>=0&&(parsed(g.t)===null||parsed(g.t)<=now)).sort((a,b)=>(parsed(b.t)||0)-(parsed(a.t)||0)).slice(0,5);
 return {name,news,videos,row,upcoming,results,hasContent:!!(news.length||videos.length||row||upcoming.length||results.length)};
}
function gamesSection(id,title,games,finished){
 if(!games.length)return '';
 return `<section id="${id}" class="club-section"><h2>${title}</h2>${!finished?'<p class="meta">Время московское. Расписание может измениться.</p>':''}<ul class="club-games">${games.map(g=>`<li>${g.round?`<span class="meta">${esc(g.round)}</span> · `:''}${parsed(g.t)!==null?`<time datetime="${esc(new Date(g.t).toISOString())}">${esc(date(g.t))}</time>`:''}<div><span>${esc(g.h)}</span><strong>${finished?esc(g.hs)+':'+esc(g.as):':'}</strong><span>${esc(g.a)}</span></div></li>`).join('')}</ul></section>`;
}
export function clubPage(c,articles,league={},now=Date.now(),clubs=[]){
 const {name,news,videos,row,upcoming,results,hasContent}=clubPageData(c,articles,league,now),url=BASE+'teams/'+c.id+'.html',local='teams/'+c.id+'.html';
 const title=`ФК ${name} — новости, матчи и результаты РПЛ | Футбол 90+`;
 const description=`Футбольный клуб ${name}: новости команды${upcoming.length?', расписание ближайших матчей РПЛ':''}${results.length?', последние результаты':''}${row?' и положение в таблице':''}. Время матчей — московское.`;
 const transfers=news.filter(a=>a.type==='transfer'||a.cat==='Трансфер'||a.cat==='Слух'),injuries=news.filter(a=>a.type==='injury'||a.cat==='Травма');
 const sections=[['news','Новости',news.length>0],['fixtures','Матчи',upcoming.length>0],['results','Результаты',results.length>0],['standing','Таблица',!!row],['transfers','Трансферы',transfers.length>0],['injuries','Травмы',injuries.length>0],['videos','Видео',videos.length>0]].filter(s=>s[2]);
 const logo=/^https:\/\/pictures\.cdn\.sports\.ru\//.test(c.logo||'')?c.logo:null;
 const latest=news.map(a=>articleLastmod(a,now)).filter(Boolean).sort().at(-1);
 const graph=[
  {'@type':'SportsTeam','@id':url+'#club',name:'ФК '+name,sport:'Футбол',url,...(logo?{logo}:{} )},
  {'@type':'CollectionPage','@id':url+'#page',url,name:title,description,inLanguage:'ru',about:{'@id':url+'#club'},...(latest?{dateModified:latest}:{})},
  {'@type':'BreadcrumbList',itemListElement:[{name:'Главная',item:BASE},{name:'Клубы РПЛ',item:BASE+'teams/'},{name:'ФК '+name,item:url}].map((b,i)=>({'@type':'ListItem',position:i+1,...b}))}
 ];
 const quick=(id,label,value)=>`<a class="club-answer" href="${local}#${id}"><span>${label}</span><strong>${value}</strong><small>Подробнее →</small></a>`;
 const next=upcoming[0],last=results[0];
 const standing=row?`<section id="standing" class="club-section"><h2>Турнирная таблица РПЛ</h2><p class="meta"><a href="guides/how-to-read-rpl-table.html">Как читать таблицу: И, РМ и О →</a></p><p class="meta">Выделена команда: ${esc(name)}.</p><a class="club-find-row" href="${local}#standing-team">Найти ${esc(name)} в таблице ↓</a><table class="club-league-table"><caption>Положение команд в РПЛ</caption><thead><tr><th scope="col"><abbr title="Место">№</abbr></th><th scope="col">Команда</th><th scope="col"><abbr title="Сыгранные матчи">И</abbr></th><th scope="col"><abbr title="Разница мячей">РМ</abbr></th><th scope="col"><abbr title="Очки">О</abbr></th></tr></thead><tbody>${[...(league.table||[])].sort((a,b)=>Number(a.n)-Number(b.n)).map(r=>{const linked=clubByTeam(r.team,clubs);return `<tr${r===row?' id="standing-team" class="is-current" aria-current="true"':''}><td>${esc(r.n)}</td><th scope="row"><span class="club-table-team">${/^https:\/\/pictures\.cdn\.sports\.ru\//.test(r.logo||'')?`<img src="${esc(r.logo)}" alt="" width="24" height="24" loading="lazy" onerror="this.hidden=true">`:''}<span>${linked&&r!==row?`<a href="${clubPath(linked)}">${esc(r.team)}</a>`:esc(r.team)}</span></span></th><td>${esc(r.p)}</td><td>${esc(r.gd)}</td><td class="club-table-points">${esc(r.pts)}</td></tr>`;}).join('')}</tbody></table></section>`:'';
 const answers=[next?quick('fixtures','Следующий матч в РПЛ',esc(next.h)+' — '+esc(next.a)+`<small>${esc(date(next.t))}</small>`):'',last&&parsed(last.t)!==null?quick('results','Последний результат РПЛ',esc(last.h)+' '+last.hs+':'+last.as+' '+esc(last.a)+`<small>${esc(date(last.t))}</small>`):''].filter(Boolean).join('');
 const cards=(items,id,heading)=>items.length?`<section id="${id}" class="club-section"><h2>${heading}</h2><div class="news-list">${items.map(a=>`<article><p class="meta">${esc(a.cat||'Новости')}${parsed(a.added)!==null?` · <time datetime="${esc(new Date(a.added).toISOString())}">${esc(date(a.added))}</time>`:''}</p><h3><a href="${esc(globalThis.F90ArticleURL.path(a))}">${esc(a.title)}</a></h3><p>${esc(a.lede)}</p></article>`).join('')}</div></section>`:'';
 // Focused sections link to the same stories without repeating the full cards.
 const links=(items,id,heading)=>items.length?`<section id="${id}" class="club-section"><h2>${heading}</h2><ul class="club-topic-links">${items.map(a=>`<li><span class="meta">${esc(a.cat||'Новости')}</span><a href="${esc(globalThis.F90ArticleURL.path(a))}">${esc(a.title)}</a></li>`).join('')}</ul>${id==='transfers'?'<p class="meta"><a href="guides/transfer-status.html">Трансфер, аренда или слух: как понять статус перехода →</a></p>':''}</section>`:'';
 return `<!-- f90-generated --><!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="../"><title>${esc(title)}</title><meta name="description" content="${esc(description)}">${!hasContent?'<meta name="robots" content="noindex, follow">':''}<link rel="canonical" href="${url}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}"><meta property="og:type" content="website"><link rel="stylesheet" href="news.css?v=3"><script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c')}</script><script src="club-follow.js?v=2" defer></script><script src="migration.js"></script><link rel="stylesheet" href="analytics.css?v=1"><script src="analytics.js?v=1" defer></script></head><body class="club-page"><header><a class="brand" href="./">Футбол <b>90+</b></a><a class="club-directory-link" href="teams/">Клубы РПЛ</a></header><main>
 <nav class="breadcrumbs" aria-label="Хлебные крошки"><a href="./">Главная</a> → <a href="teams/">Клубы РПЛ</a> → <span aria-current="page">ФК ${esc(name)}</span></nav>
 <div class="club-hero">${logo?`<img src="${esc(logo)}" alt="" width="64" height="64" onerror="this.hidden=true">`:''}<div><p class="meta">Футбол · Россия · РПЛ</p><h1>${esc(name)}: новости и матчи</h1></div></div>
 <p class="club-intro">Новости футбольного клуба ${esc(name)} и матчи в Российской Премьер-лиге.</p><p class="club-scope">Календарь, результаты и таблица на этой странице относятся к РПЛ.</p>
 <button type="button" class="follow-club" data-follow-club="${c.id}" aria-pressed="false">В мои клубы</button><p class="follow-status" role="status">Выбор сохранится в этом браузере.</p>
 ${answers?`<section class="club-answers" aria-label="Матчи и положение команды">${answers}</section>`:''}
 ${sections.length?`<nav class="section-nav club-section-nav" aria-label="Разделы страницы клуба">${sections.map(([id,label])=>`<a href="${local}#${id}">${label}</a>`).join('')}</nav>`:''}
 ${news.length?cards(news,'news','Новости команды'):'<section class="club-section"><h2>Новости команды</h2><p>Пока нет опубликованных новостей этой команды. <a href="sections/russia.html">Читать новости российского футбола →</a></p></section>'}
 ${gamesSection('fixtures','Ближайшие матчи РПЛ',upcoming,false)}${gamesSection('results','Последние результаты РПЛ',results,true)}
 ${standing}
 ${links(transfers,'transfers','Трансферы и слухи')}${links(injuries,'injuries','Травмы и восстановление')}${cards(videos,'videos','Видео команды')}
 <a class="back" href="./">На главную →</a></main><footer><a href="teams/">Все клубы РПЛ</a> · <a href="sections/russia.html">Российский футбол</a> · <a href="news/">Все новости</a> · <a href="contacts.html">Контакты</a> · <a href="storage.html">Cookies и настройки</a></footer></body></html>`.replace(/[ \t]+$/gm,'');
}
