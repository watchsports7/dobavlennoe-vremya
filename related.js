(function(root){
 'use strict';
 var norm=function(s){return String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[«»“”"]/g,'').replace(/\s+/g,' ').trim();};
 var escape=function(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');};
 function forms(word){
  var result=[word],stem=word.slice(0,-1),ends=[];
  if(/^[а-я]{3,}$/u.test(word)){
   if(word.endsWith('а'))ends=['а','ы','е','у','ой','ою'];
   else if(word.endsWith('я'))ends=['я','и','е','ю','ей','ею'];
   else if(/[йь]$/u.test(word))ends=[word.slice(-1),'я','ю','ем','е'];
   else if(/[бвгджзклмнпрстфхцчшщ]$/u.test(word)){stem=word;ends=['','а','у','ом','ым','е'];}
  }
  return result.concat(ends.map(function(end){return stem+end;})).map(escape).join('|');
 }
 function hasName(text,name){return norm(name).split(/[\s-]+/).every(function(word){return new RegExp('(^|[^а-яa-z])(?:'+forms(word)+')(?=$|[^а-яa-z])','u').test(norm(text));});}
 function personKey(name){var parts=norm(name).split(/[\s-]+/);return parts[0].slice(0,4)+':'+parts[parts.length-1].replace(/[ьъ]/g,'').slice(0,5);}
 function topic(a){
  var s=norm(a.title+' '+(a.lede||''));
  if(/травм|поврежден|операци|восстановлен/u.test(s))return 'injury';
  if(/продл[а-я]*.*контракт|контракт.*продл[а-я]*/u.test(s))return 'contract';
  if(a.type==='transfer'||a.cat==='Трансфер'||a.cat==='Слух'||/трансфер|переход|перейти|перешел|перейдет|подписал.*контракт/u.test(s))return 'transfer';
  if(/назнач|возглав|главн[а-я]* тренер/u.test(s))return 'coach';
  if(a.type==='match'||/обыгра|счет|побед[а-я]*.*матч|результат.*матч/u.test(s))return 'match';
  if(/стоимост|transfermarkt|рыночн[а-я]* оцен/u.test(s))return 'valuation';
  return '';
 }
 function profile(a,clubs,clubNames){
  var text=[a.title||'',a.lede||''].join('\n'),plain=text.replace(/[«“"][^»”"]+[»”"]/gu,' '),tags=a.sourceSnapshot&&Array.isArray(a.sourceSnapshot.cats)?a.sourceSnapshot.cats:[];
  var names=tags.concat(plain.match(/[А-ЯЁ][а-яё]{2,}(?:[- ][А-ЯЁ][а-яё]{2,}){1,2}/gu)||[]).filter(function(name){return typeof name==='string'&&/^[А-ЯЁ][а-яё]{2,}(?:[- ][А-ЯЁ][а-яё]{2,}){1,2}$/u.test(name)&&!/(?:^|\s)(?:Лига|Кубок|Футбол|Премьер|Сборная|Команда|ФК)(?:\s|$)/u.test(name)&&!clubNames.has(norm(name))&&hasName(text,name);});
  var ids=clubs.filter(function(c){return root.F90ClubMatching.matches({title:a.title,lede:a.lede,clubs:a.clubs},c);}).map(function(c){return c.id;});
  var date=[a.sourcePublished,a.added].map(Date.parse).find(Number.isFinite);
  return {article:a,text:text,clubs:new Set(ids),people:Array.from(new Set(names)),topic:topic(a),date:date};
 }
 function same(a,b){return a.id===b.id||a.src&&a.src.url&&b.src&&a.src.url===b.src.url||a.tg&&a.tg===b.tg||norm(a.title+' '+a.lede)===norm(b.title+' '+b.lede);}
 function create(articles,clubs,options){
  clubs=clubs||[];options=options||{};
  var limit=Number.isInteger(options.limit)&&options.limit>=0?Math.min(options.limit,10):3,days=Number.isFinite(options.days)&&options.days>0?options.days:30;
  var clubNames=new Set(clubs.flatMap(function(c){return [c.name].concat(c.aliases||[]).map(norm);})),profiles=new Map(),index=new Map();
  function keys(p){return Array.from(p.clubs).map(function(id){return 'c:'+id;}).concat(p.people.map(function(n){return 'p:'+personKey(n);}));}
  (articles||[]).forEach(function(a){if(!/^[a-zA-Z0-9_-]+$/.test(a.id||'')||!root.F90Video.visible(a)||profiles.has(a.id))return;var p=profile(a,clubs,clubNames);profiles.set(a.id,p);keys(p).forEach(function(key){if(!index.has(key))index.set(key,new Set());index.get(key).add(p);});});
  return function select(article){
   var current=profiles.get(article.id)||profile(article,clubs,clubNames),pool=new Set();if(!Number.isFinite(current.date)||!limit)return [];
   keys(current).forEach(function(key){if(index.has(key))index.get(key).forEach(function(p){pool.add(p);});});
   var ranked=[];
   pool.forEach(function(p){
    if(same(article,p.article)||!Number.isFinite(p.date)||Math.abs(current.date-p.date)>days*86400000)return;
    var sharedClubs=Array.from(current.clubs).filter(function(id){return p.clubs.has(id);}).length,sharedPerson=current.people.some(function(name){return hasName(p.text,name);})||p.people.some(function(name){return hasName(current.text,name);});
    if(!sharedClubs&&!sharedPerson)return;
    ranked.push({article:p.article,date:p.date,distance:Math.abs(current.date-p.date),score:(sharedPerson?100:0)+Math.min(sharedClubs,2)*30+(current.topic&&current.topic===p.topic?20:0)});
   });
   ranked.sort(function(a,b){return b.score-a.score||a.distance-b.distance||b.date-a.date||a.article.id.localeCompare(b.article.id);});
   var result=[];ranked.some(function(p){if(!result.some(function(a){return same(a,p.article);}))result.push(p.article);return result.length>=limit;});return result;
  };
 }
 root.F90Related={create:create};
})(globalThis);
