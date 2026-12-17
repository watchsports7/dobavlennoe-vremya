(function(root){
 'use strict';
 var norm=function(s){return String(s||'').toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ').trim();};
 var esc=function(s){return String(s||'').replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
 var leagues=[
  {id:'rpl',name:'РПЛ',file:'rpl.png',match:/^(?:рпл|российская премьер-лига|чемпионат россии)$/},
  {id:'epl',name:'АПЛ',file:'epl.png',match:/^(?:апл|английская премьер-лига|premier league)$/},
  {id:'laliga',name:'Ла Лига',file:'laliga.ico',match:/^(?:ла лига|лалига|la liga|laliga)$/},
  {id:'bundesliga',name:'Бундеслига',file:'bundesliga.png',match:/^(?:бундеслига|bundesliga)$/},
  {id:'ligue1',name:'Лига 1',file:'ligue1.webp',match:/^(?:лига 1|лиг[аеи] 1|ligue 1)$/},
  {id:'ucl',name:'Лига чемпионов',file:'ucl.ico',match:/^(?:лига чемпионов|лига чемпионов уефа)$/},
  {id:'uel',name:'Лига Европы',file:'uel.ico',match:/^(?:лига европы|лига европы уефа)$/},
  {id:'uecl',name:'Лига конференций',file:'uecl.ico',match:/^(?:лига конференций|лига конференций уефа)$/}
 ];
 var other=[
  ['cup-efl','Кубок английской лиги',/куб(?:ок|ка|ке) английской лиги/],['cup-england','Кубок Англии',/куб(?:ок|ка|ке) англии/],['cup-spain','Кубок Испании',/куб(?:ок|ка|ке) испании/],['cup-russia','Кубок России',/куб(?:ок|ка|ке) россии/],['cup-germany','Кубок Германии',/куб(?:ок|ка|ке) германии/],['cup-france','Кубок Франции',/куб(?:ок|ка|ке) франции/],['supercup','Суперкубок',/суперкуб/],['intercontinental','Межконтинентальный кубок',/межконтинентальн/],['club-world-cup','Клубный чемпионат мира',/клубн[а-я]* чемпионат[а-я]* мира/]
 ];
 var country={'Россия':'rpl','Англия':'epl','Испания':'laliga','Германия':'bundesliga','Франция':'ligue1'};
 function badge(id,name,file,basis){return {id:id,name:name,src:'assets/leagues/'+file,basis:basis};}
 function known(id,basis){
  var l=leagues.find(function(l){return l.id===id;});if(l)return badge(l.id,l.name,l.file,basis);
  var c=other.find(function(c){return c[0]===id;});if(c)return badge(c[0],c[1],'cup.svg',basis);
  if(id==='national')return badge(id,'Сборные и федерации','football.svg',basis);
  if(id==='youth')return badge(id,'Молодёжный футбол','football.svg',basis);
  if(id==='football')return badge(id,'Футбол','football.svg',basis);
 }
 function resolve(a){
  var source=a.sourceSnapshot||{},headline=norm([a.title,source.title].join(' ')),event=norm(a.league)+' '+headline;
  var cup=other.find(function(c){return c[2].test(event);});if(cup)return known(cup[0],'explicit');
  if(/(?:^|\s)сборн(?:ая|ые)\s|(?:матч|игра|состав|соперник|тренер|капитан|тренировка)\s+(?:для\s+)?сборн|вызван[а-я]*\s+в\s+сборн/.test(headline)||/^(?:сборные|сборная|рфс)(?:\s|$)/.test(norm(a.league)))return known('national','explicit');
  if(/u[-–]?(?:17|19|21)|юношеск|молодежн|турнир в чили/.test(event))return known('youth','explicit');
  var found=leagues.find(function(l){return l.match.test(norm(a.league).split(' · ')[0]);});
  if(!found)found=leagues.find(function(l){return l.match.test(norm(a.rubric))&&['ucl','uel','uecl'].indexOf(l.id)>=0;});
  if(found)return known(found.id,'explicit');
  var cats=(source.cats||[]).map(function(s){return norm(s).replace(/^футбол\s*[-—:]\s*/,'');});
  var sourceCup=other.find(function(c){return cats.some(function(s){return c[2].test(s);});});if(sourceCup)return known(sourceCup[0],'source');
  var candidates=leagues.filter(function(l){return cats.some(function(s){return l.match.test(s);});});
  if(candidates.length===1)return known(candidates[0].id,'source');
  var saved=known(a.competitionId,a.competitionBasis||'saved');if(saved)return saved;
  if(country[a.rubric])return known(country[a.rubric],'rubric');
  return known('football','general');
 }
 function markup(b){return '<span class="side__league'+(b.id==='ligue1'?' side__league--dark':'')+'" title="'+esc(b.name)+'" aria-hidden="true">'+(b.src?'<img src="'+esc(b.src)+'" alt="" width="24" height="24" loading="lazy">':'<span>'+esc(b.short)+'</span>')+'</span>';}
 root.F90LeagueBadge={resolve:resolve,markup:markup};
})(typeof window!=='undefined'?window:globalThis);
