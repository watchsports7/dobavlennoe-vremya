import test from 'node:test';
import assert from 'node:assert/strict';
import {requiredFacts,missingRequiredFact,factChecklist,needsAnswer,answerBriefIssue} from '../auto/required-facts.mjs';
import {createFactVerifier} from '../auto/model.mjs';
const card=(lede)=>({title:'Новость',lede,body:[lede]});

test('Alternatives and a promised group of signings require a concrete answer, not an unnamed search or RSS tags',()=>{
 for(const title of ['Арсенал изучает пять альтернатив Нусе','Арсенал ищет альтернативы Нусе','Манчестер Юнайтед планирует приобрести пять игроков','Клуб рассматривает двух кандидатов']){
  const item={title,text:'Арсенал рассматривает других игроков.'};assert.equal(needsAnswer(item),true);assert.match(factChecklist(item),/конкретных кандидатов/);
  assert.match(answerBriefIssue({available:false,reason:'Имена не приведены'},item),/нет конкретного ответа/);
  assert.match(answerBriefIssue({available:true,question:'Кого именно рассматривает клуб?',answer:item.text,evidence:item.text},item),/вместо имён/);
  assert.match(answerBriefIssue({available:true,question:'Кого именно рассматривает клуб?',answer:title+'.',evidence:title+'.'},{...item,text:title+'.'}),/вместо имён/);
 }
 for(const title of ['Клуб продлил контракт на пять лет','Игрок забил пять голов','Расписание двух матчей тура'])assert.equal(needsAnswer({title}),false,title);
});
test('Valuation record needs amount in the source and in the visible summary, including units',()=>{
 const item={title:'Ямаль установил рекорд стоимости',text:'Transfermarkt оценил Ямаля в 250 млн евро.'};
 assert.match(missingRequiredFact(card('Ямаль обновил рекорд.'),item),/сумма/);
 assert.equal(missingRequiredFact(card('Ямаль оценён в 250 миллионов евро.'),item),'');
 assert.match(missingRequiredFact(card('Ямаль оценён в 250 млн долларов.'),item),/сумма/);
 assert.match(missingRequiredFact({title:'Ямаль обновил рекорд',lede:'Ямаль стал дороже.',body:['Стоимость — 250 млн евро.']},item),/сумма/);
 assert.match(requiredFacts({title:item.title,text:'Transfermarkt обновил оценку.'}).sourceIssue,/нет суммы/);
});
test('Contract term present in source cannot disappear; absent term must not be invented',()=>{
 const item={title:'Спартак продлил контракт с Максименко',text:'Договор действует до 30 июня 2029 года.'};
 assert.match(missingRequiredFact(card('Клуб продлил договор.'),item),/срок/);
 assert.equal(missingRequiredFact(card('Договор продлён до 30 июня 2029 года.'),item),'');
 assert.match(missingRequiredFact(card('Договор продлён до 2029 года.'),item),/срок/);
 const duration={title:item.title,text:'Стороны продлили соглашение на три года.'};
 assert.equal(missingRequiredFact(card('Контракт продлён на 3 года.'),duration),'');
 assert.match(missingRequiredFact(card('Подписано соглашение.'),duration),/длительность/);
 assert.equal(missingRequiredFact(card('Спартак продлил контракт с Максименко.'),{title:item.title,text:'Клуб объявил о продлении.'}),'');
});
test('Final score cannot disappear when the model chooses news rather than match',()=>{
 const item={title:'ЦСКА обыграл Спартак',text:'Матч завершился со счётом 2:1.'};
 assert.match(missingRequiredFact(card('ЦСКА победил Спартак.'),item),/счёт/);
 assert.equal(missingRequiredFact(card('ЦСКА обыграл Спартак — 2:1.'),item),'');
 assert.match(requiredFacts({title:item.title,text:'Матч завершён.'}).sourceIssue,/нет счёта/);
 assert.equal(requiredFacts({title:'Объявлен победитель премии лучшему тренеру',text:'Победителем стал Иванов.'}).sourceIssue,'');
});

test('Contract extension increments retain their meaning and the confirmed month without calculating a total term',()=>{
 const item={title:'Клуб продлил контракт с Иваном Петровым',text:'Иван Петров продлил договор ещё на два сезона — до июня 2031 года.'};
 assert.equal(missingRequiredFact(card('Иван Петров продлил договор ещё на два сезона — до июня 2031 года.'),item),'');
 assert.match(missingRequiredFact(card('Иван Петров продлил договор до июня 2031 года, то есть на два сезона.'),item),/полный срок/);
 assert.match(missingRequiredFact(card('Контракт рассчитан на два сезона и действует до июня 2031 года.'),item),/полный срок/);
 assert.match(missingRequiredFact(card('Иван Петров продлил договор ещё на два сезона — до 2031 года.'),item),/срок контракта/);
 assert.equal(missingRequiredFact(card('Иван Петров продлил договор до июня 2031 года, то есть ещё на два сезона.'),item),'');
});
test('Appointment and injury checklists require identity and state without inventing recovery dates',()=>{
 assert.equal(requiredFacts({title:'Иванов назначен главным тренером клуба',text:''}).kind,'appointment');
 assert.equal(requiredFacts({title:'Петров получил травму',text:''}).kind,'injury');
 assert.match(factChecklist({title:'Петров получил травму',text:''}),/Не добавляй диагноз/);
});
test('Fact verifier rejects factually true but incomplete copy',async()=>{
 const verify=createFactVerifier({model:'test'},{apiKey:'test',fetchImpl:async()=>Response.json({stop_reason:'end_turn',content:[{text:JSON.stringify({supported:true,complete:false,issues:['Не указан назначенный тренер']})}]})});
 const result=await verify(card('Клуб назначил тренера.'),{title:'Иванов назначен тренером клуба',text:''});
 assert.equal(result.supported,false);assert.equal(result.complete,false);
});
