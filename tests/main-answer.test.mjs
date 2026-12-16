import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {saveSourceEvidence,readSourceEvidence} from '../auto/source-evidence.mjs';
import {createRewriter} from '../auto/rewrite.mjs';
import {answerBriefIssue,needsAnswer} from '../auto/required-facts.mjs';
import {createAnswerPlanner} from '../auto/model.mjs';
import {validateCard,excludedReason} from '../auto/quality.mjs';

// Fictional interview; the article and speaker are not published.
const title='Вратарь Иванов назвал самую сложную ситуацию для голкипера';
const teaser='Вратарь «Северного» Иван Иванов в беседе с ведущим программы назвал самую сложную ситуацию для голкипера.';
const evidence='Труднее всего играть при сильном снегопаде: мяч постоянно пропадает из виду.';
const source={title,text:teaser+' Иванов ответил: «'+evidence+'».'};
const brief={available:true,question:'Какую ситуацию Иванов считает самой сложной?',answer:'Иванов назвал сильный снегопад самым трудным условием для игры в воротах.',evidence,reason:''};
const card={skip:false,type:'news',cat:'Новости',title:'Иванов назвал снегопад самым сложным условием для вратаря',lede:brief.answer,body:[],background:[]};

test('An announcement without the answer is skipped before drafting, even when rewriting would return empty copy',async()=>{
 let drafts=0;
 const rewrite=createRewriter({planAnswer:async()=>({available:false,question:brief.question,answer:'',evidence:'',reason:'Нет самих слов вратаря'}),ask:async()=>{drafts++;return card;},verify:async()=>({supported:true,complete:true})});
 const result=await rewrite({title,text:teaser});assert.equal(result.skip,true);assert.match(result.reason,/нет конкретного ответа/);assert.equal(drafts,0);
 assert.equal((await createRewriter({ask:async()=>card,verify:async()=>({supported:true,complete:true})})(source)).skip,true);
});

test('A supposed answer repeating only the announcement fails even with quoted club and programme names',()=>{
 const input={title,text:teaser};
 assert.match(answerBriefIssue({...brief,answer:teaser,evidence:teaser},input),/вместо главного ответа/);
 assert.match(answerBriefIssue({...brief,evidence:'Такого предложения в исходной статье нет.'},source),/отсутствует/);
 assert.equal(answerBriefIssue(brief,source),'');
});

test('The concrete answer must survive into the headline or lead, not just the background',async()=>{
 let calls=0;const notes=[];
 const rewrite=createRewriter({planAnswer:async()=>brief,ask:async input=>{notes.push(input.note);return ++calls===1?{...card,lede:teaser,background:[brief.answer]}:structuredClone(card);},verify:async()=>({supported:true,complete:true})});
 const result=await rewrite(source);assert.equal(result.skip,false);assert.equal(calls,2);assert.match(notes[1],/главный ответ должен быть/);assert.deepEqual(result.answerBrief,brief);
 assert.equal(validateCard(result,source),'');assert.match(validateCard({...result,lede:teaser,body:[brief.answer]},source),/главный ответ должен быть/);
 assert.match(validateCard({...result,title:'Иванов о самой сложной ситуации для вратаря'},source),/заголовок сообщает/);
});

test('An independent check still rejects a mistaken interpretation in the answer brief',async()=>{
 let checks=0;
 const rewrite=createRewriter({planAnswer:async()=>brief,ask:async()=>structuredClone(card),verify:async(_card,item)=>{checks++;assert.equal(item.answerBrief.evidence,evidence);return {supported:false,complete:false,issues:['Искажён смысл ответа']};}});
 const result=await rewrite(source);assert.equal(result.skip,true);assert.equal(checks,2);assert.match(result.reason,/Искажён смысл/);
});

test('Attributed player experience reaches editorial review while factual announcements are unchanged',()=>{
 assert.equal(needsAnswer({title}),true);assert.equal(needsAnswer({title:'Тренер объяснил причину замены'}),true);
 assert.equal(needsAnswer({title:'Зенит продлил контракт с Петровым'}),false);
 assert.equal(excludedReason({title:'Иванов считает снегопад самым сложным условием игры',text:''},[]),'');
});

test('The answer planner uses the existing Yandex provider and refuses incomplete API responses',async()=>{
 const config={provider:'yandex',yandex:{folderId:'b1gtest',model:'yandexgpt/latest'}};let request;
 const plan=createAnswerPlanner(config,{apiKey:'synthetic-test-only',fetchImpl:async(_url,options)=>{request=JSON.parse(options.body);return Response.json({result:{alternatives:[{status:'ALTERNATIVE_STATUS_FINAL',message:{text:JSON.stringify(brief)}}],usage:{}}});}});
 assert.deepEqual(await plan(source),brief);assert.equal(request.jsonSchema.schema.properties.available.type,'boolean');assert.equal(JSON.parse(request.messages[1].text).text,source.text);
 const failed=createAnswerPlanner(config,{apiKey:'synthetic-test-only',fetchImpl:async()=>Response.json({result:{alternatives:[{status:'ALTERNATIVE_STATUS_TRUNCATED_FINAL',message:{text:'{}'}}],usage:{}}})});
 await assert.rejects(()=>failed(source),/не завершена/);
});

test('The answer brief is kept with private evidence and covered by its integrity check',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'f90-answer-brief-'));
 try{
  const proof=saveSourceEvidence('answer-test',{...source,answerBrief:brief},dir);
  assert.equal(readSourceEvidence('answer-test',proof,dir).answerBrief.answer,brief.answer);
  const file=path.join(dir,'answer-test.json'),saved=JSON.parse(fs.readFileSync(file));saved.answerBrief.answer='Искажённый ответ';fs.writeFileSync(file,JSON.stringify(saved));
  assert.equal(readSourceEvidence('answer-test',proof,dir),null);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
