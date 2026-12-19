import '../league-badges.js';
const norm=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ').trim();
function identity(a){
 if(['telegram','video','table','tour'].includes(a.type))return null;
 const title=norm(a.title),lead=norm(a.lede||a.text||'').slice(0,500),text=title+' '+lead;
 if(/перенес|перенос|отмен|изменил|изменени|обновл/u.test(title)||/женск|женщин/u.test(title+' '+(a.sourceSnapshot?.cats||a.cats||[]).join(' ')))return null;
 if(!/расписани|календар|(?:тур[а-я]*[\s\S]{0,45}(?:старт|начн|пройд))|(?:(?:старт|начн)[\s\S]{0,45}тур[а-я]*)/u.test(title))return null;
 const round=text.match(/(?:^|[^0-9])(\d{1,2})\s*[-–]?(?:го|й|м|е)?\s*тур[а-я]*/u);
 if(!round)return null;
 const resolved=globalThis.F90LeagueBadge.resolve({title:a.title,league:a.league,rubric:a.rubric,sourceSnapshot:{cats:a.sourceSnapshot?.cats||a.cats||[]}}),league=resolved.id;
 if(!['rpl','epl','laliga','bundesliga','ligue1','ucl','uel','uecl'].includes(league))return null;
 const hints={rpl:/рпл|чемпионат[а-я]* россии/u,epl:/апл|английск[а-я]* премьер|чемпионат[а-я]* англии/u,laliga:/ла лиг[а-я]*|чемпионат[а-я]* испании/u,bundesliga:/бундеслиг[а-я]*|чемпионат[а-я]* германии/u,ligue1:/лиг[а-я]* 1|чемпионат[а-я]* франции/u};
 if(resolved.basis==='rubric'&&hints[league]&&!hints[league].test(text))return null;
 const date=Date.parse(a.sourcePublished||a.date||a.added);if(!Number.isFinite(date))return null;
 const season=text.match(/20\d{2}\s*\/\s*(?:20)?\d{2}/u)?.[0].replace(/\s/g,'');
 return {league,round:Number(round[1]),date,season};
}

// Consolidate only public versions of a confidently identified schedule. Keep
// every original article and date, and let static pages retain their old URLs.
export function consolidateSchedules(articles){
 const chosen=[],targets=new Map();
 const candidates=articles.filter(a=>a.id&&!a.supersededBy&&a.publicationStatus!=='review').slice()
  .sort((a,b)=>[...(b.body||[])].join(' ').length-[...(a.body||[])].join(' ').length||(Date.parse(b.added)||0)-(Date.parse(a.added)||0));
 for(const article of candidates){const existing=scheduleEventOf(article,chosen);if(existing)targets.set(article.id,existing.id);else chosen.push(article);}
 return articles.map(a=>targets.has(a.id)?{...a,supersededBy:targets.get(a.id)}:a);
}
// A schedule is one event even when another article names more fixtures or
// start times. New details need reconciliation, not an automatic second card.
export function scheduleEventOf(card,recent=[]){
 const current=identity(card);if(!current)return null;
 return recent.find(old=>{
  if(old.supersededBy||old.publicationStatus==='review'||card.id&&card.id===old.id)return false;
  const previous=identity(old);
  return previous&&previous.league===current.league&&previous.round===current.round&&Math.abs(previous.date-current.date)<=72*3600e3&&(!previous.season||!current.season||previous.season.replace('/20','/')===current.season.replace('/20','/'));
 })||null;
}
