import '../club-matching.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[«»"“”]/g,'').replace(/\s+/g,' ').trim();
export function clubName(c){return ({'club-1':c.name==='Динамо'?'Динамо Москва':null,'club-4':c.name==='Спартак'?'Спартак Москва':null,'club-10':c.name==='Локомотив'?'Локомотив Москва':null})[c.id]||c.name;}
const russian=clubs=>clubs.filter(c=>c.rubric==='Россия'&&typeof c.name==='string'&&c.name.trim()&&/^[a-zA-Z0-9_-]+$/.test(c.id));
export const clubPath=c=>'teams/'+c.id+'.html';
export function clubByTeam(team,clubs){const value=norm(team);return russian(clubs).find(c=>[c.name,clubName(c)].some(name=>norm(name)===value));}
export function articleClubLinks(article,clubs){
 // A former club in historical body/background must not become a topic link.
 const subject={title:article.title,lede:article.lede,clubs:article.clubs};
 const selected=russian(clubs).filter(c=>globalThis.F90ClubMatching.matches(subject,c)).slice(0,3);
 return selected.length?`<nav class="article-clubs archive-clubs" aria-label="Клубы в новости">${selected.map(c=>`<a href="${clubPath(c)}">${esc(clubName(c))}</a>`).join('')}</nav>`:'';
}
export function russianClubNav(clubs){
 const list=russian(clubs).slice().sort((a,b)=>a.name.localeCompare(b.name,'ru'));
 if(!list.length)return '';
 return `<section class="rpl-club-navigation"><h2>Клубы РПЛ</h2><p class="meta">Новости команды, ближайшие матчи и результаты в РПЛ.</p><nav class="rpl-club-links" aria-label="Страницы клубов РПЛ">${list.map(c=>`<a href="${clubPath(c)}">${esc(clubName(c))}</a>`).join('')}</nav><a class="rpl-clubs-all" href="teams/">Все клубы и логотипы →</a></section>`;
}
