(function(root){
 function active(a,now){return a.featured===true&&Number.isFinite(Date.parse(a.featuredUntil))&&Date.parse(a.featuredUntil)>(now===undefined?Date.now():now);}
 function selection(articles,now){
  now=now===undefined?Date.now():now;
  var published=articles.filter(function(a){return a.publicationStatus!=='review'&&!a.supersededBy;});
  var chosen=published.filter(function(a){return active(a,now);});
  if(chosen.length)return {items:chosen,editorial:true};
  // A bounded overview of the latest published day's news, never an invented
  // editorial endorsement. Old dates remain intact when publication is paused.
  var news=published.filter(function(a){return ['telegram','video','table','tour'].indexOf(a.type)<0&&a.title&&a.lede&&Number.isFinite(Date.parse(a.added))&&Date.parse(a.added)<=now;})
   .sort(function(a,b){return Date.parse(b.added)-Date.parse(a.added)||String(a.id).localeCompare(String(b.id));});
  if(!news.length)return {items:[],editorial:false};
  var day=function(a){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(a.added));};
  var latest=day(news[0]),seen=new Set();
  return {items:news.filter(function(a){
   var title=String(a.title).toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9]+/g,' ').trim();
   if(day(a)!==latest||seen.has(title))return false;seen.add(title);return true;
  }).sort(function(a,b){return (b.editorialPriority?.importance||0)-(a.editorialPriority?.importance||0)||(b.editorialPriority?.score||0)-(a.editorialPriority?.score||0)||Date.parse(b.added)-Date.parse(a.added);}).slice(0,7),editorial:false};
 }
 root.F90Highlights={active:active,selection:selection};
})(globalThis);
