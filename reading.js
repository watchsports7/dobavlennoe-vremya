(function(root){
  function words(s){return String(s||'').toLowerCase().replace(/ё/g,'е').match(/[а-яa-z0-9]+/g)||[];}
  function sections(a){
    var seen=[a.title||'',a.lede||''];
    function unique(paragraphs){return (paragraphs||[]).filter(function(p){
      if(!words(p).length)return false;
      var repeat=seen.some(function(s){return sameFact(p,s);});
      seen.push(p);return !repeat;
    });}
    var body=unique(a.body),background=unique(a.background);
    return {body:body,background:background};
  }
  function details(a){var parts=sections(a);return parts.body.concat(parts.background);}
  // A new number or name must survive; only remove close restatements.
  function sameFact(a,b){
    var wa=words(a),wb=words(b);
    if(wa.join(' ')===wb.join(' '))return true;
    var stems=function(w){return w.filter(function(x){return x.length>3||/^\d/.test(x);}).map(function(x){return x.replace(/[ьъ]/g,'').slice(0,6);});};
    var sa=new Set(stems(wa)),sb=new Set(stems(wb));
    if(sa.size<4||sb.size<4)return false;
    if(wa.some(function(w){return /^\d/.test(w)&&wb.indexOf(w)<0;}))return false;
    var newName=(String(a).match(/[А-ЯЁ][а-яё-]{3,}/g)||[]).some(function(name){var key=words(name)[0].replace(/[ьъ]/g,'').slice(0,6);return !sb.has(key)&&!/^Встреч|Команд|Напада|Защит|Футбол|Полуза|Клуб|Матч|Теперь|После|Также|Соглас|Портал|Игрок/.test(name);});
    if(newName)return false;
    var common=Array.from(sa).filter(function(w){return sb.has(w);}).length;
    return common/sa.size>=0.88&&common/sb.size>=0.70;
  }
  function time(a){
    var count=words([a.title,a.lede].concat(details(a)).join(' ')).length;
    var seconds=Math.max(10,Math.ceil(count/200*60/5)*5);
    return seconds<60?seconds+' сек':Math.ceil(seconds/60)+' мин';
  }
  function guideFor(a){
    if(!a||a.publicationStatus==='review'||a.supersededBy||['video','telegram','table','tour'].indexOf(a.type)>=0)return null;
    var subject=String(a.title||'')+' '+String(a.lede||'');
    if(/рыночн[а-яё]*\s+(?:стоим|оцен)|стоимост[а-яё]*\s+(?:футболист|игрок|состав)|(?:подорожавш|подешевевш)[а-яё]*\s+(?:футболист|игрок)|transfermarkt.*(?:оцен|цен[ауы]|стоим|дорог)|(?:оцен|стоим|цен[ауы]|дорог).*transfermarkt/i.test(subject))return {href:'guides/market-value-vs-transfer-fee.html',title:'Рыночная стоимость и цена трансфера: в чём разница'};
    var rpl=a.competitionId?a.competitionId==='rpl':/^РПЛ(?:\s|$)/i.test(a.league||'')||(!a.league||a.league==='Россия')&&(a.sourceSnapshot&&a.sourceSnapshot.cats||[]).some(function(c){return /^(?:Футбол\s*[-—:]\s*)?РПЛ$/i.test(c);});
    if(rpl&&/турнирн[а-яё]*\s+таблиц|таблиц[а-яё]*\s+(?:РПЛ|чемпионат)|разниц[а-яё]*\s+мяч|\d+\s+очк[а-яё]*/i.test(subject))return {href:'guides/how-to-read-rpl-table.html',title:'Как читать таблицу РПЛ: очки, игры и разница мячей'};
    var transferWords=/трансфер|аренд[а-яё]*|выкуп[а-яё]*|переход[а-яё]*|перейти|перейд[её]т|переш[её]л/i.test(subject);
    var player=/футболист|игрок|нападающ|форвард|полузащитник|защитник|вратар|голкипер/i.test(subject);
    var renewal=/продл[а-яё]*[^.!?]*контракт|контракт[а-яё]*[^.!?]*продл[а-яё]*/i.test(subject);
    if(!renewal&&a.type!=='injury'&&a.cat!=='Травма'&&(a.type==='transfer'||a.cat==='Трансфер'||a.cat==='Слух'&&(transferWords||player)||transferWords&&player))return {href:'guides/transfer-status.html',title:'Трансфер, аренда или слух: как понять статус перехода'};
    return null;
  }
  root.F90Reading={details:details,sections:sections,time:time,sameFact:sameFact,guideFor:guideFor};
})(globalThis);
