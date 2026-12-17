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
 function fallback(name,short){return {name:name,short:short};}
 function resolve(a){
  var headline=norm(a.title),event=norm(a.league)+' '+headline;
  var cups=[['Кубок английской лиги',/куб(?:ок|ка|ке) английской лиги/],['Кубок Англии',/куб(?:ок|ка|ке) англии/],['Кубок Испании',/куб(?:ок|ка|ке) испании/],['Кубок России',/куб(?:ок|ка|ке) россии/],['Кубок Германии',/куб(?:ок|ка|ке) германии/],['Кубок Франции',/куб(?:ок|ка|ке) франции/],['Суперкубок',/суперкуб/],['Межконтинентальный кубок',/межконтинентальн/],['Клубный чемпионат мира',/клубн[а-я]* чемпионат[а-я]* мира/]];
  var cup=cups.find(function(c){return c[1].test(event);});if(cup)return fallback(cup[0],'КУБ');
  if(/сборн(?:ая|ой|ую|ые|ых)\s/.test(headline)||/^(?:сборные|сборная|рфс)(?:\s|$)/.test(norm(a.league)))return fallback('Сборные и федерации','СБ');
  if(/u[-–]?(?:17|19|21)|юношеск|молодежн|турнир в чили/.test(event))return fallback('Молодёжный футбол','МОЛ');
  var found=leagues.find(function(l){return l.match.test(norm(a.league));});
  if(!found)found=leagues.find(function(l){return l.match.test(norm(a.rubric))&&['ucl','uel','uecl'].indexOf(l.id)>=0;});
  if(!found){
   var cats=(a.sourceSnapshot&&a.sourceSnapshot.cats||[]).map(function(s){return norm(s).replace(/^футбол\s*[-—:]\s*/,'');});
   var candidates=leagues.filter(function(l){return cats.some(function(s){return l.match.test(s);});});
   if(candidates.length===1)found=candidates[0];
  }
  if(found)return {id:found.id,name:found.name,src:'assets/leagues/'+found.file};
  var countries={'Россия':'РОС','Англия':'АНГ','Испания':'ИСП','Германия':'ГЕР','Франция':'ФРА'};
  return fallback(countries[a.rubric]?a.rubric:'Футбол',countries[a.rubric]||'ФУТ');
 }
 function markup(b){return '<span class="side__league'+(b.id==='ligue1'?' side__league--dark':'')+'" title="'+esc(b.name)+'" aria-hidden="true">'+(b.src?'<img src="'+esc(b.src)+'" alt="" width="24" height="24" loading="lazy">':'<span>'+esc(b.short)+'</span>')+'</span>';}
 root.F90LeagueBadge={resolve:resolve,markup:markup};
})(typeof window!=='undefined'?window:globalThis);
