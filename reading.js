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
    var currency=function(s){return [/€|евро/i.test(s)?'EUR':'',/\$|доллар/i.test(s)?'USD':'',/₽|рубл/i.test(s)?'RUB':''].filter(Boolean).join('|');};
    if(currency(a)&&currency(a)!==currency(b))return false;
    if(wa.join(' ')===wb.join(' '))return true;
    // Do not hide a change of certainty or a denial as a paraphrase.
    var negative=function(s){return words(s).indexOf('не')>=0||/отказ|опроверг|отрица/.test(String(s).toLowerCase());};
    if(negative(a)!==negative(b))return false;
    if(/подписал|приобрел|приобрёл|перешел|перешёл/i.test(a)&&/планиру|намерен|может|хочет/i.test(b)&&!/подписал|приобрел|приобрёл|перешел|перешёл/i.test(b))return false;
    var uncertain=function(s){return /может|вероятно|предполож|по данным/i.test(s);};
    if(uncertain(a)&&!uncertain(b))return false;
    function key(x){
      if(/^(попрос|просьб)/.test(x))return 'request';
      if(/^(подпис|приобр)/.test(x))return 'acquire';
      if(/^(футболист|игрок)/.test(x))return 'player';
      if(/^главн/.test(x))return 'main';
      return x.replace(/[ьъ]/g,'').slice(0,6);
    }
    var requested=/попрос|просьб/i.test(a)&&/попрос|просьб/i.test(b)&&/подпис|приобр/i.test(a)&&/подпис|приобр/i.test(b);
    var stems=function(w){return w.filter(function(x){return (x.length>3||/^\d/.test(x))&&!(requested&&/^(?:руководств|клуб|новы)/.test(x));}).map(key);};
    var sa=new Set(stems(wa)),sb=new Set(stems(wb));
    if(sa.size<4||sb.size<4)return false;
    var numerals={ноль:'0',один:'1',одна:'1',одно:'1',два:'2',две:'2',двух:'2',три:'3',трех:'3',четыре:'4',четырех:'4',пять:'5',пяти:'5',шесть:'6',шести:'6',семь:'7',семи:'7',восемь:'8',восьми:'8',девять:'9',девяти:'9',десять:'10',десяти:'10',одиннадцать:'11',двенадцать:'12',тринадцать:'13',четырнадцать:'14',пятнадцать:'15',шестнадцать:'16',семнадцать:'17',восемнадцать:'18',девятнадцать:'19',двадцать:'20',тридцать:'30',сорок:'40',пятьдесят:'50',шестьдесят:'60',семьдесят:'70',восемьдесят:'80',девяносто:'90',сто:'100',двести:'200',триста:'300',четыреста:'400',пятьсот:'500'};
    var numberKey=function(w){return /^\d/.test(w)?w:numerals[w]||'';},previousNumbers=wb.map(numberKey).filter(Boolean);
    if(wa.some(function(w){var n=numberKey(w);return n&&previousNumbers.indexOf(n)<0;}))return false;
    var detail=function(s){return words(s).filter(function(w){return /^(евро|доллар|рубл|январ|феврал|март|апрел|ма[йяе]|июн|июл|август|сентябр|октябр|ноябр|декабр|сегодня|завтра|вчера|понедель|вторник|сред[ауы]|четверг|пятниц|суббот|воскресен)/.test(w);}).map(function(w){return w.slice(0,4);});};
    var previousDetails=detail(b);if(detail(a).some(function(w){return previousDetails.indexOf(w)<0;}))return false;
    if(/[€$₽]/.test(a)&&!/[€$₽]/.test(b)&&!previousDetails.length)return false;
    var newName=(String(a).match(/[А-ЯЁ][а-яё-]{3,}/g)||[]).some(function(name){return !sb.has(key(words(name)[0]))&&!/^Встреч|Команд|Напада|Защит|Футбол|Полуза|Клуб|Матч|Теперь|После|Также|Соглас|Портал|Игрок|Главн/.test(name);});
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
