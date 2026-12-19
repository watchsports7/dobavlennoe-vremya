// Проверки источника, рубрик и повторов. Здесь нет обращений к модели.
import {requiredFacts,missingRequiredFact} from './required-facts.mjs';
import '../reading.js';
export const normalize=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[«»"“”]/g,'').replace(/\s+/g,' ').trim();
const words=s=>normalize(s).match(/[а-яa-z0-9]+/gu)||[];
const numberWords={'ноль':0,'один':1,'одна':1,'одно':1,'одну':1,'два':2,'две':2,'двух':2,'три':3,'трех':3,'четыре':4,'четырех':4,'пять':5,'пяти':5,'шесть':6,'шести':6,'семь':7,'семи':7,'восемь':8,'восьми':8,'девять':9,'девяти':9,'десять':10,'десяти':10,'одиннадцать':11,'двенадцать':12,'тринадцать':13,'четырнадцать':14,'пятнадцать':15,'шестнадцать':16,'семнадцать':17,'восемнадцать':18,'девятнадцать':19,'двадцать':20};
function numbers(s){return words(s).flatMap(w=>/^\d+$/.test(w)?[w]:Object.hasOwn(numberWords,w)?[String(numberWords[w])]:[]);}
export function excludedReason(item,excluded=[]){const h=normalize([item.title,item.text].join(' '));if(/лучшим футболистом всех времен|заявил о готовности/u.test(normalize(item.title)))return 'мнение';for(const term of excluded){const t=normalize(term);if(t==='сво'){if(/(^|[^а-яa-z])сво(?=$|[^а-яa-z])/u.test(h))return 'политика';}else if(h.includes(t))return 'стоп-слово: '+term;}if(/(^|[^а-я])(посол|консул|госдум|депутат|санкци|мобилизац)[а-я]*/u.test(h))return 'политика';return '';}
export function rubricOf(item){
 const cats=normalize((item.cats||[]).join(' | ')),text=normalize(item.title+' '+item.text),all=cats+' '+text;
 const euro=[['Лига чемпионов',/лиг[аиуе] чемпионов|(^|[^а-яa-z])лч(?=$|[^а-яa-z])/u],['Лига Европы',/лиг[аиуе] европы|(^|[^а-яa-z])ле(?=$|[^а-яa-z])/u],['Лига конференций',/лиг[аиуе] конференций/u]];
 for(const [r,re] of euro)if(re.test(cats))return r;
 const domestic=[['Россия',/рпл|кубок росси|фнл|юфл|росси|рфс/u],['Англия',/англи|(^|[^а-я])апл(?=$|[^а-я])/u],['Испания',/испани|ла лига/u],['Франция',/франци/u],['Германия',/германи|бундеслиг/u]];
 // The actual competition category takes priority over a mention of a past European match.
 for(const [r,re] of domestic)if(re.test(cats))return r;
 for(const [r,re] of euro)if(re.test(text))return r;
 for(const [r,re] of domestic){const test=r==='Россия'?/рпл|кубок росси|фнл|юфл|рфс|сборн[а-я]* росси|российск[а-я]* премьер/u:re;if(test.test(all))return r;}
 return null;
}
function eventGroup(a){const s=normalize(a.title+' '+(a.lede||''));if(a.cat==='Слух'||/интересу[а-я]*|по данным|может (?:перейти|покинуть)|не исключает ухода/u.test(s))return 'rumor';if(/возглав|назнач[а-я]* тренер|стал[а-я]* тренер|стал главным тренер/u.test(s))return 'appointment';if(a.type==='transfer'||/подписал[а-я]* контракт|объявил[а-я]* переход/u.test(s))return 'transfer';return a.type||'news';}
function valuation(a){
 const text=normalize([a.title,a.lede,...(a.body||[])].join(' '));
 if(!/стоимост|оценк|transfermarkt/u.test(text))return null;
 const amount=(text.match(/\d+(?:[.,]\d+)?\s*(?:млн|млрд|миллион[а-я]*|миллиард[а-я]*)\s*(?:евро|доллар[а-я]*|рубл[а-я]*)/u)||[])[0];
 const ignored=/^(стоим|оцен|трансф|transfer|рекорд|перв|игрок|футбол|милли|евро|долла|рубл|самы|дорог|обнов|новы|стои|стал|достиг|получ|превы|повыс)/u;
 const subjects=new Set(words(a.title+' '+(a.lede||'')).filter(w=>w.length>3&&!ignored.test(w)&&!/^\d/.test(w)).map(w=>w.replace(/[ьъ]/g,'').slice(0,5)));
 const key=amount?amount.replace(/миллиард[а-я]*|млрд/u,'b').replace(/миллион[а-я]*|млн/u,'m').replace(/доллар[а-я]*/u,'usd').replace(/рубл[а-я]*/u,'rub').replace(/евро/u,'eur').replace(/\s/g,''):null;
 return key?{amount:key,subjects}:null;
}
function sameValuation(a,b){const x=valuation(a),y=valuation(b);if(!x||!y||x.amount!==y.amount)return false;const common=[...x.subjects].filter(w=>y.subjects.has(w)).length;return common>=2&&common/Math.min(x.subjects.size,y.subjects.size)>=0.6;}

const stop=new Set(['футбол','новость','новости','стал','стала','стали','главный','новый','бывший','команды','клуба','видео']);
function tokens(s){return new Set(words(s.replace(/[ьъ]/g,'')).filter(w=>w.length>3&&!stop.has(w)).map(w=>/возглав|назнач|тренер/u.test(w)?'appoint':(w.length>=5?w.replace(/[аяеуы]$/u,''):w).slice(0,6)));}
function renewalIdentity(card){
 if(['telegram','video'].includes(card.type))return null;
 const text=[card.sourceSnapshot?.title||card.title,card.lede||card.text||card.sourceSnapshot?.text||''].join('\n'),plain=normalize(text);
 if(!/продл[а-я]*[\s\S]*контракт|контракт[\s\S]*продл[а-я]*/u.test(plain)||/может|хочет|планир|намерен|готов[а-я]* продл|не продл|отказ|расторг|расторж/u.test(plain))return null;
 const clubs=[...new Set([...text.matchAll(/[«“"]([^»”"]+)[»”"]/gu)].map(m=>normalize(m[1])))];
 const roles=new Set(['нападающий','защитник','полузащитник','вратарь','форвард','тренер']);
 const people=[...text.replace(/[«“"][^»”"]+[»”"]/gu,' ').matchAll(/[А-ЯЁ][а-яё]{2,}(?:[- ][А-ЯЁ][а-яё]{2,})+/gu)].map(m=>m[0].split(/[- ]/u)).map(parts=>roles.has(normalize(parts[0]))?parts.slice(1):parts).filter(parts=>parts.length>=2);
 // Be conservative: a named person and one named club are required. Background is never used.
 return clubs.length===1&&people.length?{club:clubs[0],people}:null;
}
export function contractUpdateOf(card,recent){
 const incoming=renewalIdentity(card);if(!incoming)return null;
 const date=Date.parse(card.sourcePublished||card.date||card.added);if(!Number.isFinite(date))return null;
 const firstKey=name=>{const key=normalize(name).slice(0,5);return key==='париш'?'парис':key;};
 const samePerson=(a,b)=>firstKey(a[0])===firstKey(b[0])&&(entityPosition(a.join(' '),b.at(-1))>=0||entityPosition(b.join(' '),a.at(-1))>=0);
 for(const old of recent){
  if(old.id&&old.id===card.id||old.supersededBy)continue;
  const oldDate=Date.parse(old.sourcePublished||old.date||old.added);
  if(!Number.isFinite(oldDate)||Math.abs(date-oldDate)>48*3600000)continue;
  const previous=renewalIdentity(old);
  if(previous&&(entityPosition(incoming.club,previous.club)>=0||entityPosition(previous.club,incoming.club)>=0)&&incoming.people.every(a=>previous.people.some(b=>samePerson(a,b)))&&previous.people.every(a=>incoming.people.some(b=>samePerson(a,b))))return old;
 }
 return null;
}
function injuryPhase(card){
 const text=normalize([card.title,card.lede||card.text||''].join(' '));
 if(!/травм|поврежден|растяж|разрыв|перелом|ушиб|сотряс/u.test(text))return '';
 if(/не (?:получил|подтвердил).*травм|опроверг.*травм/u.test(text))return 'denial';
 if(/операци|прооперир/u.test(text))return 'surgery';
 if(/вернул|восстановил|выздоров|приступил|возобновил/u.test(text))return 'recovery';
 if(/повторн|новую травм|снова.*(?:травм|поврежден)/u.test(text))return 'recurrence';
 return 'injury';
}
function sameInjuryPerson(a,b){
 const x=normalize(a).split(/[- ]/u),y=normalize(b).split(/[- ]/u);
 return x.length===y.length&&x.every((name,i)=>{
  const other=y[i];if(entityPosition(name,other)>=0||entityPosition(other,name)>=0)return true;
  const short=name.length<=3?name:other,long=name.length<=3?other:name;
  return /^[а-я]{2,3}$/u.test(short)&&/[бвгджзклмнпрстфхцчшщ]$/u.test(short)&&['а','у','ом','е'].some(end=>long===short+end);
 });
}
function sameInjuryClub(a,b){
 const x=normalize(a),y=normalize(b);
 const madrid=/^реал(?:а|е|у|ом)?(?: мадрид(?:а|е|у|ом)?)?$/u;
 if(madrid.test(x)&&madrid.test(y))return true;
 if(x.split(/\s+/u).length!==y.split(/\s+/u).length)return false;
 return entityPosition(x,y)>=0||entityPosition(y,x)>=0;
}
function injuryIdentity(card){
 if(['telegram','video'].includes(card.type))return null;
 const main=[card.title,card.lede||card.text||''].join('\n');
 if(injuryPhase(card)!=='injury')return null;
 const clubs=[...new Set([...main.matchAll(/[«“"]([^»”"]+)[»”"]/gu)].map(m=>normalize(m[1])))].filter((name,i,all)=>!all.slice(0,i).some(other=>sameInjuryClub(name,other)));
 const names=main.replace(/[«“"][^»”"]+[»”"]/gu,' ').replace(/(?:Защитник|Нападающий|Полузащитник|Вратарь|Голкипер|Футболист|Игрок|Капитан|Тренер)\s+/gu,' ');
 const people=[...new Set([...names.matchAll(/[А-ЯЁ][а-яё]{1,}(?:[- ][А-ЯЁ][а-яё]{2,}){1,2}/gu)].map(m=>m[0]))].filter((name,i,all)=>!all.slice(0,i).some(other=>sameInjuryPerson(name,other)));
 return clubs.length===1&&people.length===1?{club:clubs[0],person:people[0]}:null;
}
function sameInjury(card,old){
 if(card.id&&card.id===old.id||old.supersededBy)return false;
 const a=injuryIdentity(card),b=injuryIdentity(old);if(!a||!b)return false;
 const x=Date.parse(card.sourcePublished||card.date||card.added),y=Date.parse(old.sourcePublished||old.date||old.added);
 return Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x-y)<=48*3600000&&sameInjuryPerson(a.person,b.person)&&sameInjuryClub(a.club,b.club);
}
function injuryFacts(card){
 // Age and season statistics cannot turn the same injury into a fresh event.
 const text=normalize([card.title,card.lede||card.text||'',...(card.body||[])].join(' ')).replace(/\d{1,2}[- ]летн[а-я]*/gu,'');
 const facts=new Set(numbers(text));
 for(const [key,re] of [['knee',/колен/u],['ankle',/голеностоп/u],['thigh',/бедр/u],['calf',/икронож/u],['groin',/пахов/u],['back',/спин/u],['foot',/стоп[аыуе]/u],['shoulder',/плеч/u],['right',/прав[а-я]*\s+(?:колен|бедр|голеностоп|ног|стоп|плеч)/u],['left',/лев[а-я]*\s+(?:колен|бедр|голеностоп|ног|стоп|плеч)/u],['strain',/растяж/u],['tear',/разрыв|порвал/u],['fracture',/перелом/u],['bruise',/ушиб/u],['concussion',/сотряс/u]])if(re.test(text))facts.add(key);
 const recovery=text.match(/(?:пропуст[а-я]*|выбыл|восстанов[а-я]*|вернется|вернуться)[^.]*|до конца[^.]*/gu)||[];
 for(const part of recovery){for(const word of words(part))if(/^(?:недел|месяц|январ|феврал|март|апрел|ма[йяе]|июн|июл|август|сентябр|октябр|ноябр|декабр)/u.test(word))facts.add(word.slice(0,4));}
 return facts;
}
export function injuryEventOf(card,recent){return recent.find(old=>sameInjury(card,old))||null;}
export function injuryUpdateOf(card,recent){
 const incoming=injuryFacts(card);
 return recent.find(old=>sameInjury(card,old)&&[...incoming].some(f=>!injuryFacts(old).has(f)))||null;
}
export function duplicateOf(card,recent){
 const medium=card.type==='telegram'||card.type==='video';const left=tokens(card.title);
 for(const old of recent){
  if(old.supersededBy||card.id&&old.id===card.id)continue;
  if(card.tg&&old.tg===card.tg)return old;
  if(card.src?.url&&old.src?.url===card.src.url)return old;
  if(medium!==(old.type==='telegram'||old.type==='video'))continue;
  if(injuryPhase(card)&&injuryPhase(old)&&injuryPhase(card)!==injuryPhase(old))continue;
  if(injuryIdentity(card)||injuryIdentity(old)){
   if(!sameInjury(card,old))continue;
   const previous=injuryFacts(old);
   if([...injuryFacts(card)].every(f=>previous.has(f)))return old;
   continue;
  }
  const incoming=new Set(numbers([card.title,card.lede,...(card.body||[])].join(' '))),previous=new Set(numbers([old.title,old.lede,...(old.body||[])].join(' ')));
  if([...incoming].some(n=>!previous.has(n)))continue;
  const neg=x=>/не (?:подпис|перей|продл|переход)|сорвал|отказ/.test(normalize(x.title));
  if(neg(card)!==neg(old))continue;
  const leftDate=Date.parse(card.sourcePublished||card.added),rightDate=Date.parse(old.sourcePublished||old.added);
  if(Number.isFinite(leftDate)&&Number.isFinite(rightDate)&&Math.abs(leftDate-rightDate)>48*3600000)continue;
  if(normalize(card.title).replace(/[ьъ]/g,'')===normalize(old.title).replace(/[ьъ]/g,''))return old;
  if(eventGroup(card)!==eventGroup(old))continue;
  if(sameValuation(card,old))return old;
  const right=tokens(old.title),common=[...left].filter(t=>right.has(t)).length,union=new Set([...left,...right]).size;
  if(common>=3&&union&&common/union>=0.70)return old;
  if(card.type==='match'&&old.type==='match'&&card.match&&old.match){const a=card.match,b=old.match;const day=x=>String(x.sourcePublished||x.added||'').slice(0,10);if(day(card)===day(old)&&normalize(a.home)===normalize(b.home)&&normalize(a.away)===normalize(b.away)&&a.hs===b.hs&&a.as===b.as)return old;}
 }
 return null;
}
const types=['news','match','transfer','injury','quote'];const cats=['Матч','Трансфер','Травма','Цитата','Новости','Слух','Судейство'];
const entityText=s=>normalize(s).replace(/[‐‑‒–—−]/g,'-');
const reEscape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function entityWordForms(word){
 const forms=new Set([word]);
 if(/^[а-я]{4,}$/u.test(word)){
  if(word.endsWith('а'))for(const end of ['а','ы','е','у','ой','ою'])forms.add(word.slice(0,-1)+end);
  else if(word.endsWith('я'))for(const end of ['я','и','е','ю','ей','ею'])forms.add(word.slice(0,-1)+end);
  else if(/[йь]$/u.test(word))for(const end of [word.slice(-1),'я','ю','ем','е'])forms.add(word.slice(0,-1)+end);
  else if(/[бвгджзклмнпрстфхцчшщ]$/u.test(word))for(const end of ['а','у','ом','е'])forms.add(word+end);
 }
 return [...forms].map(reEscape).join('|');
}
export function entityPosition(text,name){
 if(typeof name!=='string')return -1;
 const n=entityText(name).replace(/^фк\s+/u,'');if(n.length<2)return -1;
 const pattern=n.split(/[\s-]+/).map(w=>'(?:'+entityWordForms(w)+')').join('[\\s-]+');
 const found=new RegExp('(^|[^\\p{L}\\p{N}])('+pattern+')(?=$|[^\\p{L}\\p{N}])','u').exec(entityText(text));
 return found?found.index+found[1].length:-1;
}
const entityPresent=(s,name)=>entityPosition(s,name)>=0;
export function sourceQualityIssue(item){
 if(item.researchConflict)return 'конфликт источников: '+item.researchConflict;
 const required=requiredFacts(item);if(required.sourceIssue)return required.sourceIssue;
 const text=normalize(item.title+' '+item.text);
 if(/(?:объявил[а-я]*|назвал[а-я]*) имя (?:первого )?соперника/u.test(text)){
  const generic=/^(пресс|служб|сборн|росси|объяв|назва|имя|перв|соперник|год|матч|футбол)/u;
  if(!words(text).some(w=>!/^\d+$/.test(w)&&!generic.test(w)&&!['для','на','в','и','по'].includes(w)))return 'источник обещает назвать соперника, но не называет его';
 }
 return '';
}
export function editorialIssue(out){
 const text=normalize([out.title,out.lede,...(out.body||[]),...(out.background||[])].join(' '));
 if(/в (?:заголовке|тексте|описании|материале|подписи) (?:источник|источника|отмечается|не названы|не упомина|не указан)|в (?:кратком описании|предоставленном тексте|переданном тексте|исходном тексте)|в тексте нет|в материале не упомина|пишет источник|работ[а-я]* модели|я не вижу/u.test(text))return 'служебный текст вместо новости';
 if(/подтвержденных [а-я ]+ в тексте нет/u.test(text))return 'служебный текст вместо новости';
 return '';
}
export function editorialPlacementIssue(out,item){
 const kind=requiredFacts(item).kind;
 if(kind==='contract'){
  const date=Date.parse(item.date||item.sourcePublished||''),eventYear=Number.isFinite(date)?new Date(date).getUTCFullYear():null;
  for(const paragraph of out.body||[]){
   const text=normalize(paragraph);
   if(!/перешел|перешла|перебрал[а-я]*|присоединил[а-я]*/u.test(text))continue;
   const years=[...text.matchAll(/(?:^|[^0-9])(20\d{2})(?=$|[^0-9])/gu)].map(m=>Number(m[1]));
   if(/ранее|прежде|до этого/u.test(text)||eventYear&&years.some(year=>year<eventYear))return 'структура: историю прежнего перехода перенеси из body в background; если абзац смешанный, отдели текущие подробности';
  }
 }
 if(kind==='injury'){
  for(const paragraph of [...(out.body||[]),...(out.background||[])]){
   const text=normalize(paragraph);
   const table=/турнирн[а-я]* таблиц|(?:занимает|идет|располагается)[^.!?]{0,60}(?:перв|втор|трет|четверт|пят|шест|седьм|восьм|девят|десят|\d+)[а-я]* мест|отста[а-я]*[^.!?]{0,60}на \d+ очк/u.test(text);
   const relation=/из-за (?:травм|поврежд|отсутств)|без (?:него|футболиста|игрока)|восстановлен|возвращени|пропуст/u.test(text);
   if(table&&!relation)return 'структура: убери текущую турнирную таблицу без связи с травмой; не заполняй ею background, допустим пустой массив';
  }
 }
 return '';
}
export function validateCard(out,item){
 if(!out||out.skip)return 'skip: '+(out?.reason||'не подходит');
 if(!types.includes(out.type)||!cats.includes(out.cat))return 'неверный type/cat';
 if(typeof out.title!=='string'||!out.title.trim()||out.title.length>80||typeof out.lede!=='string'||!out.lede.trim()||out.lede.length>170)return 'пустой или слишком длинный заголовок/анонс';
 if(!Array.isArray(out.body)||out.body.length>4||out.body.some(s=>typeof s!=='string'||!s.trim()||s.length>700))return 'неверный текст';
 if(out.background!==undefined&&(!Array.isArray(out.background)||out.background.length>2||out.background.some(s=>typeof s!=='string'||!s.trim()||s.length>700)))return 'неверный бэкграунд';
 if(/^(?:стало известно|стал известен|стала известна|вот кто|шок|сенсация|названо имя)(?:\s|:|!|$)/iu.test(out.title.trim()))return 'заголовок скрывает событие';
 const editorial=sourceQualityIssue(item)||editorialIssue(out)||editorialPlacementIssue(out,item);if(editorial)return editorial;
 const missing=missingRequiredFact(out,item);if(missing)return missing;
 const src=normalize(item.title+' '+item.text);
 const match=out.type==='match'&&out.match?{home:out.match.home,away:out.match.away,hs:out.match.hs,as:out.match.as,min:out.match.min}:null;
 const all=JSON.stringify([out.title,out.lede,out.body,out.background||[],match,out.type==='transfer'?out.transfer:null,out.type==='quote'?out.quote:null]);
 if(/в кратком описании|в предоставленном тексте|в переданном тексте|в исходном тексте|я не вижу/u.test(normalize(all)))return 'служебный текст вместо новости';
 if(/https?:\/\//i.test(all))return 'ссылка в тексте';
 const sourceNumbers=new Set(numbers(src));const bad=numbers(all).find(n=>!sourceNumbers.has(n));if(bad)return 'число «'+bad+'» отсутствует в источнике';
 if(src.includes('пенальти')&&!src.includes('штрафных')&&normalize(all).includes('штрафных'))return 'пенальти ошибочно названы штрафными';
 if(/официально|подтвердил[а-я]* переход/u.test(normalize(out.title))&&!/официальн|пресс-служб|объявил|подтвердил|подписал/u.test(src))return 'неподтверждённая официальность';
 if(out.type==='match'){
  const m=out.match;if(!m)return 'не заполнены команды и счёт матча';
  if(!entityPresent(src,m.home))return 'название команды «'+String(m.home||'')+'» не подтверждено текстом';
  if(!entityPresent(src,m.away))return 'название команды «'+String(m.away||'')+'» не подтверждено текстом';
  if(entityPresent(m.home,m.away)||entityPresent(m.away,m.home))return 'вместо двух разных команд указана одна';
  if(![m.hs,m.as].every(n=>Number.isInteger(n)&&n>=0&&n<=30))return 'счёт должен содержать два целых числа от 0 до 30';
  const score=new RegExp('(^|[^0-9])'+m.hs+'\\s*[:–-]\\s*'+m.as+'(?=$|[^0-9])','u');if(!score.test(src))return 'счёт не найден в источнике';
  if(entityPosition(src,m.home)>entityPosition(src,m.away))return 'порядок команд у счёта не подтверждён; не угадывай хозяев и гостей, при неопределённости используй news';
 }
 if(out.type==='transfer'){const t=out.transfer;if(!t||![t.player,t.from,t.to].every(n=>entityPresent(src,n)))return 'участники трансфера не подтверждены источником';}
 if(out.type==='quote'){const q=out.quote;if(!q?.text||!src.includes(normalize(q.text)))return 'цитата не дословная';}
 return '';
}
export function parseModelJson(text){
 const s=String(text||'');for(let start=0;start<s.length;start++){if(s[start]!=='{')continue;let depth=0,inString=false,escape=false;for(let i=start;i<s.length;i++){const c=s[i];if(inString){if(escape)escape=false;else if(c==='\\')escape=true;else if(c==='"')inString=false;}else if(c==='"')inString=true;else if(c==='{')depth++;else if(c==='}'&&--depth===0){try{return JSON.parse(s.slice(start,i+1));}catch{break;}}}}
 throw Error('неполный или неверный JSON');
}
export const CARD_SCHEMA={type:'object',additionalProperties:false,properties:{skip:{type:'boolean'},reason:{type:'string'},type:{type:'string',enum:types},cat:{type:'string',enum:cats},league:{type:'string'},title:{type:'string'},lede:{type:'string'},body:{type:'array',items:{type:'string'},maxItems:4},background:{type:'array',items:{type:'string'},maxItems:2},match:{type:['object','null'],additionalProperties:false,properties:{home:{type:'string'},away:{type:'string'},hs:{type:'integer'},as:{type:'integer'},min:{type:'string'}},required:['home','away','hs','as','min']},transfer:{type:['object','null'],additionalProperties:false,properties:{player:{type:'string'},from:{type:'string'},to:{type:'string'},fee:{type:'string'}},required:['player','from','to','fee']},quote:{type:['object','null'],additionalProperties:false,properties:{text:{type:'string'},by:{type:'string'}},required:['text','by']}},required:['skip','reason','type','cat','league','title','lede','body','background']};

function recentAutomaticCards(articles,config,now){
 return articles.filter(a=>{
  const date=Date.parse(a.added);
  const automatic=a.origin==='auto'||(!a.origin&&a.src&&(config.sources||[]).some(s=>s.name===a.src.name))||(!a.origin&&a.type==='telegram'&&/^a[a-z0-9]+-/.test(a.id));
  return automatic&&date>now-3600000&&date<=now+60000;
 });
}
const isVideoCard=card=>card.type==='telegram'||card.type==='video';
export function remainingNewsBudget(articles,config,now=Date.now()){
 const count=recentAutomaticCards(articles,config,now).filter(a=>!isVideoCard(a)).length;
 return Math.max(0,(config.maxPerHour??3)-count);
}
export function remainingVideoBudget(articles,config,now=Date.now()){
 if(Number.isInteger(config.telegram?.maxPerDay)){
  const day=date=>new Date(date+3*3600000).toISOString().slice(0,10),today=day(now),seen=new Set();let count=0;
  for(const a of articles){
   const date=Date.parse(a.added),key=a.id||a.tg||a;
   if(!isVideoCard(a)||a.publicationStatus==='review'||a.supersededBy||a.videoUnavailable||!Number.isFinite(date)||date>now||day(date)!==today||seen.has(key))continue;
   seen.add(key);count++;
  }
  return Math.max(0,config.telegram.maxPerDay-count);
 }
 const count=recentAutomaticCards(articles,config,now).filter(isVideoCard).length;
 return Math.max(0,(config.telegram?.maxPerHour??1)-count);
}
