import test from 'node:test';import assert from 'node:assert/strict';
import {shortlistNews,editorialSelection,limitValuationCoverage} from '../auto/news-selection.mjs';
import {createEditorialAssessor} from '../auto/editorial-model.mjs';
import {queueEntry,expireQueue} from '../auto/editorial-queue.mjs';
import {validateCard} from '../auto/quality.mjs';
import {digestItems} from '../auto/digest.mjs';
const item=(title,rubric='Россия')=>({title,text:'Подтверждённое событие.',link:'https://www.sport-express.ru/'+encodeURIComponent(title),guid:title,date:new Date('2026-12-16T12:00:00Z'),rubric});
const grade=(id,changes={})=>({id,importance:2,novelty:2,usefulness:2,event:'decision',action:'publish',reason:'Новое полезное событие',...changes});
test('Major events outrank filler and an empty slot never promotes a minor interview',()=>{
 const items=[item('Вратарь рассказал о любимой погоде'),item('Клуб назначил главного тренера'),item('Определился победитель финала','Лига чемпионов')];
 const rows=editorialSelection(items,[grade('n0',{importance:1,event:'interview'}),grade('n1'),grade('n2',{importance:3})]);
 assert.equal(rows[0].item,items[2]);assert.equal(rows[1].item,items[1]);assert.equal(rows.find(r=>r.item===items[0]).assessment.action,'skip');
 assert.equal(editorialSelection([items[0]],[grade('n0',{importance:1})])[0].assessment.action,'skip');
});
test('Russia has a limited bonus among comparable stories, not priority over every foreign event',()=>{
 const items=[item('Событие в Англии','Англия'),item('Событие в России')];
 assert.equal(editorialSelection(items,[grade('n0'),grade('n1')])[0].item,items[1]);
 assert.equal(editorialSelection(items,[grade('n0',{importance:3}),grade('n1')])[0].item,items[0]);
});
test('Rumours and substantial interviews require review; invalid or missing ratings cannot authorize publication',()=>{
 const items=[item('Тренер объяснил причину замены'),{...item('Клуб готовит переход'),text:'По данным журналиста, стороны ведут переговоры.'}];
 assert.ok(editorialSelection(items,[grade('n0'),grade('n1')]).every(row=>row.assessment.action==='review'));
 assert.equal(editorialSelection(items,[])[0].assessment.action,'skip');
 assert.throws(()=>editorialSelection(items,[grade('n9')]),/идентификаторы/);
 assert.throws(()=>editorialSelection(items,[grade('n0'),grade('n0')]),/идентификаторы/);
 assert.throws(()=>editorialSelection(items,[grade('n0',{importance:99})]),/оценка/);
 assert.equal(editorialSelection(items,[grade('n0',{novelty:0})])[0].assessment.action,'skip');
});
test('Candidate shortlisting is bounded and removes already published URLs before paid assessment',()=>{
 const candidates=Array.from({length:50},(_,n)=>item('Новость '+n));
 assert.equal(shortlistNews(candidates,[],{maxCandidates:24}).length,24);
 assert.ok(!shortlistNews(candidates,[{src:{url:candidates[0].link},title:'Был другой заголовок'}]).includes(candidates[0]));
 const final=item('Определился победитель финала','Лига чемпионов');assert.ok(shortlistNews(candidates.concat(final),[],{maxCandidates:24}).includes(final));
});

const coverage={enabled:true,valuationCoverage:{enabled:true,windowHours:6,maxPerRubric:1}},clock=Date.parse('2026-12-16T12:00:00Z');
const valuationRow=()=>({item:item('Кисляк возглавил список самых подорожавших игроков РПЛ по версии Transfermarkt'),assessment:grade('n0')});
const publishedValuation=changes=>({id:'valuation',rubric:'Россия',title:'Transfermarkt: стоимость состава Ростова выросла',added:'2026-12-16T11:00:00Z',...changes});
test('Valuation coverage is limited by rubric and actual publication time, without consuming the assessment',()=>{
 const row=valuationRow(),first=limitValuationCoverage(row,[],coverage,clock);assert.equal(first.action,'publish');
 assert.equal(limitValuationCoverage(row,[publishedValuation()],coverage,clock).action,'defer');
 assert.equal(row.assessment.action,'publish');
 for(const change of [{rubric:'Англия'},{type:'telegram'},{added:'2026-12-16T06:00:00Z'},{added:'2026-12-16T12:01:00Z'},{added:'invalid'}])assert.equal(limitValuationCoverage(row,[publishedValuation(change)],coverage,clock).action,'publish');
 assert.equal(limitValuationCoverage(row,[publishedValuation({added:'2026-12-16T10:00:00Z',sourcePublished:'2026-12-15T01:00:00Z'})],coverage,clock).action,'defer');
 assert.equal(limitValuationCoverage(row,[publishedValuation(),publishedValuation()],{...coverage,valuationCoverage:{maxPerRubric:2}},clock).action,'publish');
 assert.equal(limitValuationCoverage(row,[publishedValuation()],{...coverage,enabled:false},clock).action,'publish');
});
test('Only successful publications use the topic limit; records go to the editor instead of disappearing',()=>{
 const first=valuationRow(),second={...valuationRow(),item:item('Transfermarkt представил рейтинг самых дорогих игроков РПЛ')};
 assert.equal(limitValuationCoverage(second,[],coverage,clock).action,'publish');
 const published=[publishedValuation({title:first.item.title})];
 assert.equal(limitValuationCoverage(second,published,coverage,clock).action,'defer');
 const record={...first,item:item('Рыночная стоимость Кисляка достигла рекордных 50 миллионов евро')};
 assert.equal(limitValuationCoverage(record,published,coverage,clock).action,'review');
 assert.equal(limitValuationCoverage({...first,item:item('Кисляк установил рекорд стоимости в 50 миллионов евро')},published,coverage,clock).action,'review');
 assert.equal(limitValuationCoverage({...first,assessment:grade('n0',{action:'review'})},published,coverage,clock).action,'review');
});
test('Transfer fees, renewals and a valuation mentioned only in background are outside the topic cap',()=>{
 const recent=[publishedValuation()],row=valuationRow();
 for(const candidate of [item('Зенит купит Петрова за 30 миллионов евро'),{...item('Клуб назначил нового тренера'),text:'Transfermarkt оценивает состав в 100 миллионов евро.'},item('Transfermarkt: Зенит продлил контракт с Петровым до 2029 года')])assert.equal(limitValuationCoverage({...row,item:candidate},recent,coverage,clock).action,'publish');
 const rewritten=publishedValuation({title:'Ростов прибавил после обновления',sourceSnapshot:{title:'Transfermarkt обновил стоимость состава Ростова'}});
 assert.equal(limitValuationCoverage(row,[rewritten],coverage,clock).action,'defer');
});
test('The assessor uses the existing Yandex provider and refuses truncated or filtered assessments',async()=>{
 const config={provider:'yandex',yandex:{folderId:'b1gtest',model:'yandexgpt/latest'}};let request;
 const assess=createEditorialAssessor(config,{apiKey:'synthetic',fetchImpl:async(_url,options)=>{request=JSON.parse(options.body);return Response.json({result:{alternatives:[{status:'ALTERNATIVE_STATUS_FINAL',message:{text:JSON.stringify({items:[grade('n0')]})}}],usage:{}}});}});
 assert.equal((await assess([{...item('Клуб назначил тренера'),cats:['Футбол - ФНЛ-2']}]))[0].id,'n0');assert.equal(request.jsonSchema.schema.properties.items.type,'array');const candidate=JSON.parse(request.messages[1].text).candidates[0];assert.equal(candidate.id,'n0');assert.deepEqual(candidate.categories,['Футбол - ФНЛ-2']);
 const denied=createEditorialAssessor(config,{apiKey:'synthetic',fetchImpl:async()=>Response.json({result:{alternatives:[{status:'ALTERNATIVE_STATUS_CONTENT_FILTER',message:{text:'{}'}}],usage:{}}})});await assert.rejects(()=>denied([]),/не завершён/);
});
test('The queue preserves source provenance without publishing; body length is flexible but bounded',()=>{
 const source=item('Событие'),draft={id:'draft',title:'Событие',lede:'Подробность',body:[]};
 const queued=queueEntry(source,draft,'Проверка',null,1000000);assert.equal(queued.source.url,source.link);assert.equal(queued.draft.editorialReviewId,queued.id);assert.equal(draft.editorialReviewId,undefined);
 assert.equal(expireQueue([queued],1000000+8*86400000).length,0);
 const card={...draft,skip:false,type:'news',cat:'Новости',body:['Первая подробность.','Вторая подробность.','Третья подробность.','Четвёртая подробность.']};
 assert.equal(validateCard(card,{title:card.title,text:card.lede+' '+card.body.join(' ')}),'');assert.match(validateCard({...card,body:card.body.concat('Пятая.')},source),/неверный текст/);
 const high={id:'final',type:'news',title:'Определился победитель финала',lede:'Команда выиграла турнир.',editorialPriority:{importance:3,score:90}},medium={id:'lineup',type:'news',title:'Объявлен состав на матч',lede:'Клуб назвал игроков.',editorialPriority:{importance:2,score:80}};
 assert.equal(digestItems([medium,high]).items[0],high);
 const picked={id:'picked',type:'news',title:'Собственный разбор команды',lede:'Редакционный материал.',featured:true};assert.equal(digestItems([high,picked]).items[0],picked);
});
