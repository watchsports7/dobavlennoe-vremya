import {rankingSpec,missingRankingFact,rankingChecklist} from './ranking.mjs';
const norm=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ').trim();
const textOf=a=>norm([a.title,a.lede,...(a.body||[]),...(a.background||[])].join(' '));
const numberWords={один:'1',одна:'1',два:'2',две:'2',три:'3',четыре:'4',пять:'5',шесть:'6',семь:'7',восемь:'8',девять:'9',десять:'10'};
const money=s=>[...norm(s).matchAll(/(\d+(?:[.,]\d+)?)\s*(млн|миллион[а-я]*|млрд|миллиард[а-я]*)\s*(евро|доллар[а-я]*|рубл[а-я]*)?/gu)].map(m=>({raw:m[0],key:m[1].replace(',','.')+'|'+(/млрд|миллиард/.test(m[2])?'b':'m'),currency:m[3]?.slice(0,4)}));
export function needsNamedOptions(item){
 const title=norm(item.title);
 return /альтернатив[а-я]*|(?:два|двух|три|трех|четыре|четырех|пять|пяти|шесть|семь|восемь|девять|десять|[2-9]|10)\s+(?:новых\s+)?(?:игрок|футболист|кандидат|вариант)[а-я]*/u.test(title)&&/ищет|изуча|рассматрива|планиру|намерен|хочет|выбра|определи/u.test(title);
}
export function needsAnswer(item){
 return needsNamedOptions(item)||/назвал[а-я]*|назван[а-я]*|объяснил[а-я]*|рассказал[а-я]*|ответил[а-я]*|прокомментировал[а-я]*|высказал[а-я]*|поделил[а-я]*|раскрыл[а-я]*|озвучил[а-я]*|(?:^|\s)о (?:сам[а-я]*|сво[а-я]*|причин[а-я]*|будущ[а-я]*)/u.test(norm(item.title));
}
function hollowAnswer(text){
 const t=norm(text).replace(/[«»“”"]/g,'');
 const concrete=/:\s*\S|[—–]\s*\S|потому|из-за|когда|если/u.test(t);
 if(/поделил[а-я]* (?:своими )?(?:мыслями|мнением)|(?:рассказал|высказался|прокомментировал)[а-я]* (?:о|об|какая|какой|что)/u.test(t)&&!concrete)return true;
 return /(?:назвал[а-я]*|обозначил[а-я]*)\s+(?:(?:самую|самый|самое|наиболее|главную|основную)\s+)?(?:(?:сложную|трудную|важную|тяжелую)\s+)?(?:ситуацию|причину|соперника|имя|проблему)(?:\s+[^.!?:]+)?[.!?]?$/u.test(t)&&!concrete;
}
export function answerBriefIssue(brief,item){
 if(!brief||brief.available!==true)return 'в прочитанных источниках нет конкретного ответа: '+(brief?.reason||'не установлен главный смысл высказывания');
 if(typeof brief.question!=='string'||brief.question.trim().length<10||typeof brief.answer!=='string'||!brief.answer.trim()||brief.answer.length>170||typeof brief.evidence!=='string'||brief.evidence.trim().length<15||brief.evidence.length>700)return 'неверный формат главного ответа';
 if(!norm(item.title+'\n'+item.text).includes(norm(brief.evidence)))return 'фрагмент, подтверждающий главный ответ, отсутствует в источниках';
 if(hollowAnswer(brief.answer)||hollowAnswer(brief.evidence))return 'вместо главного ответа повторено только сообщение о высказывании';
 const comparable=s=>norm(s).replace(/[«»“”".!?]/g,'');
 if(needsNamedOptions(item)&&comparable(brief.answer)===comparable(item.title))return 'вместо имён кандидатов повторён заголовок';
 if(needsNamedOptions(item)&&/(?:ищет|изучает|рассматривает)[^.!?]{0,100}(?:альтернативы|другие варианты|других игроков)[.!?]?$/u.test(norm(brief.answer)))return 'вместо имён кандидатов повторено только сообщение о поиске';
 return '';
}
export function requiredFacts(item){
 const title=norm(item.title),source=norm(item.title+' '+item.text),facts=[];
 let kind='news',sourceIssue='';
 if(rankingSpec(item))kind='ranking';
 else if(/рекорд/u.test(title)&&/стоимост|оценк|transfermarkt/u.test(source)){
  // The record amount belongs in the summary; historical prices belong in background.
  kind='valuation';const headlineValues=money(title),values=headlineValues.length?headlineValues:money(source).slice(0,1);
  if(!values.length)sourceIssue='рекорд стоимости: в источнике нет суммы с единицей измерения';
  for(const value of values)if(!facts.some(f=>f.key===value.key&&f.currency===value.currency))facts.push({type:'money',label:'сумма оценки: '+value.raw,...value});
 }else if(/продл[а-я]*[\s\S]*контракт|контракт[\s\S]*продл[а-я]*|переподпис/u.test(title)){
  kind='contract';
  const until=source.match(/до\s+(?:(?:(\d{1,2})\s+)?([а-я]+)\s+)?(20\d{2})(?:\s*\/\s*(\d{2,4}))?/u);
  if(until)facts.push({type:'deadline',label:'срок контракта: '+until[0],year:until[3],day:until[1],month:until[2]?.slice(0,3),endYear:until[4]});
  const duration=source.match(/на\s+(\d+|один|одна|два|две|три|четыре|пять|шесть|семь|восемь|девять|десять)\s+(год[а-я]*|лет|сезон[а-я]*|месяц[а-я]*)/u);
  if(duration)facts.push({type:'duration',label:'длительность продления: '+duration[0],meaning:'extension',number:numberWords[duration[1]]||duration[1],unit:/год|лет/.test(duration[2])?'year':/сезон/.test(duration[2])?'season':'month'});
 }else if(/обыгра|разгром|сыгра[а-я]*[\s\S]*вничью/u.test(title)||(/победил|победила|проигра|уступ/u.test(title)&&/матч|встреч|счет|тайм|туре|тура|пенальти/u.test(source))){
  kind='result';const score=source.match(/\b(\d{1,2})\s*[:–-]\s*(\d{1,2})\b/u);
  if(score)facts.push({type:'score',label:'счёт: '+score[1]+':'+score[2],home:score[1],away:score[2]});
  else sourceIssue='результат матча: в источнике нет счёта';
 }else if(/назнач|возглав|стал/u.test(title)&&/тренер|директор|президент|должност|руковод/u.test(source))kind='appointment';
 else if(/травм|поврежден|перелом|растяжен|операци|восстановлен/u.test(title))kind='injury';
 return {kind,facts,sourceIssue};
}
export function missingRequiredFact(card,item){
 const required=requiredFacts(item);if(required.sourceIssue)return required.sourceIssue;
 const rankingIssue=missingRankingFact(card,item);if(rankingIssue)return rankingIssue;
 const brief=item.answerBrief||card.answerBrief;
 if(brief){
  const issue=answerBriefIssue(brief,item);if(issue)return issue;
  if(hollowAnswer(card.title)||/(?:^|\s)о (?:сам[а-я]*|сво[а-я]*|причин[а-я]*|будущ[а-я]*)/u.test(norm(card.title))&&!/:/u.test(card.title))return 'заголовок сообщает о высказывании, но не раскрывает его содержание';
  const firstScreen=norm(card.title+' '+card.lede).replace(/[«»“”"]/g,''),answer=norm(brief.answer).replace(/[«»“”"]/g,'').replace(/[.!?]+$/u,'');
  if(!firstScreen.includes(answer))return 'главный ответ должен быть в заголовке или лиде: '+brief.answer;
 }
 const text=textOf(card),values=money(norm(card.title+' '+card.lede));
 for(const f of required.facts){
  if(f.type==='money'&&!values.some(v=>v.key===f.key&&(!f.currency||v.currency===f.currency)))return 'пропущен обязательный факт — '+f.label;
  if(f.type==='deadline'&&(!text.includes(f.year)||(f.day&&!new RegExp('(^|[^0-9])'+f.day+'(?=$|[^0-9])').test(text))||(f.month&&!text.includes(f.month))||(f.endYear&&!text.includes(f.endYear))))return 'пропущен обязательный факт — '+f.label;
  if(f.type==='duration'){
   const expanded=text.replace(/\b[a-z]+\b/g,'').replace(/[а-я]+/gu,w=>numberWords[w]||w);
   const unit=f.unit==='year'?'(?:год[а-я]*|лет)':f.unit==='season'?'сезон[а-я]*':'месяц[а-я]*';
   if(!new RegExp('(^|[^0-9])'+f.number+'\\s+'+unit,'u').test(expanded))return 'пропущен обязательный факт — '+f.label;
   if(f.meaning==='extension'){
    // The increment of an existing contract is not its entire remaining term.
    const ambiguous=new RegExp('(?:то есть|иначе говоря|общая длительность|полный срок|срок (?:договора|контракта) составляет|контракт рассчитан)[^.!?]{0,50}'+f.number+'\\s+'+unit,'u');
    if(ambiguous.test(expanded)&&!new RegExp('(?:то есть|иначе говоря)[^.!?]{0,40}(?:еще|дополнительно)[^.!?]{0,20}'+f.number+'\\s+'+unit,'u').test(expanded))return 'срок продления ошибочно представлен как полный срок контракта; сохрани смысл «ещё на», не вычисляй длительность по дате';
   }
  }
  if(f.type==='score'&&!new RegExp('(^|[^0-9])'+f.home+'\\s*[:–-]\\s*'+f.away+'(?=$|[^0-9])','u').test(text))return 'пропущен обязательный факт — '+f.label;
 }
 return '';
}
export function factChecklist(item){
 const r=requiredFacts(item);
 const descriptions={valuation:'Назови игрока, денежную сумму, единицу и предмет оценки. Рыночная оценка не является ценой состоявшейся сделки.',contract:'Назови игрока и клуб; сохрани срок продления, если он указан. Продление «ещё на два сезона» не равно общей оставшейся длительности договора. Не связывай дату окончания с прибавкой словами «то есть» без сохранения «ещё». Не вычисляй длительность договора по календарю.',result:'Назови обе команды и счёт, сохрани порядок команд и результат.',appointment:'Назови назначенного человека, должность и клуб или организацию.',injury:'Назови игрока и подтверждённое состояние. Не добавляй диагноз, срок восстановления или дату возвращения без источника.'};
 return (descriptions[r.kind]||'Сохрани главный конкретный факт.')+rankingChecklist(item)+(needsNamedOptions(item)?'\nНазови конкретных кандидатов и весь обещанный список по прочитанным статьям. Фраза «другие игроки» не является ответом. При отсутствии имён пропусти материал.':needsAnswer(item)?'\nВысказывание: назови конкретно, что человек сказал, объяснил или назвал. Сообщение «он высказался» без ответа не является новостью.':'')+(item.answerBrief?'\nГлавный вопрос: '+item.answerBrief.question+'\nОбязательный ответ в первом экране: '+item.answerBrief.answer:'')+'\n'+r.facts.map(f=>'- '+f.label).join('\n');
}
