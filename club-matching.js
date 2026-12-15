(function(root){
 var norm=function(s){return String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[«»"“”]/g,'').replace(/\s+/g,' ').trim();};
 function matches(a,c){
  if(Array.isArray(a.clubs)&&a.clubs.indexOf(c.id)>=0)return true;
  var h=norm([a.title,a.lede,(a.body||[]).join(' ')].join(' '));
  var tags=(a.sourceSnapshot&&a.sourceSnapshot.cats||[]).map(norm);
  if(c.name==='Париж')return /(^|[^а-яa-z])(?:фк париж|париж фк|paris fc)(?=$|[^а-яa-z])/.test(h)||tags.some(function(t){return t==='фк париж'||t==='paris fc';});
  if(c.name==='Атлетико'&&/атлетико\s+(?:паранаэнсе|минейро|насьональ|тукуман|сан-луис)/.test(h)&&!/атлетико мадрид|мадридск[а-я]* атлетико/.test(h))return false;
  return (c.aliases||[c.name]).filter(function(x){return c.name!=='Динамо'||/моск/.test(norm(x));}).some(function(alias){
   var name=norm(alias).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
   return new RegExp('(^|[^а-яa-z0-9])'+name+'[а-я]{0,4}(?=$|[^а-яa-z0-9])','u').test(h);
  });
 }
 root.F90ClubMatching={matches:matches};
})(globalThis);
