import test from 'node:test';
import assert from 'node:assert/strict';
import {createRewriter} from '../auto/rewrite.mjs';
import {rankingSpec,rankingBriefIssue,missingRankingFact} from '../auto/ranking.mjs';
import {createRankingPlanner} from '../auto/model.mjs';
import {extractSourceText} from '../auto/source-text.mjs';
// Fictional players and amounts. These fixtures are never published.
const title='Максим Иванов стал пятым самым дорогим российским футболистом';
const evidence='Стоимость Максима Иванова составляет € 5 млн. В рейтинге российских игроков впереди него Егор Соколов (€ 40 млн), Алексей Петров и Матвей Волков (оба по € 30 млн), Константин Орлов (€ 20 млн).';
const source={title,text:evidence};
const brief={available:true,reason:'',rows:[['Егор Соколов','40'],['Алексей Петров','30'],['Матвей Волков','30'],['Константин Орлов','20'],['Максим Иванов','5']].map(([name,value])=>({name,value:value+' млн евро',evidence}))};
const card={skip:false,type:'news',cat:'Новости',title,lede:'Максим Иванов оценён в 5 млн евро и занимает пятое место среди российских футболистов.',body:['Егор Соколов — 40 млн евро.','Алексей Петров и Матвей Волков — по 30 млн евро.','Константин Орлов — 20 млн евро.'],background:[]};
test('A ranking teaser without the promised list cannot reach drafting',async()=>{
 assert.equal(rankingSpec(source).count,5);let calls=0;
 const rewrite=createRewriter({planRanking:async()=>({available:false,rows:[],reason:'Нет списка'}),ask:async()=>{calls++;return card;},verify:async()=>({supported:true,complete:true})});
 const result=await rewrite({title,text:'Портал обновил рыночные стоимости игроков.'});assert.equal(result.skip,true);assert.match(result.reason,/полного списка/);assert.equal(calls,0);
 assert.match(rankingBriefIssue({...brief,rows:brief.rows.slice(0,4)},source),/участников/);
});
test('Every list member and their amount must survive in the event, not only in background',async()=>{
 assert.equal(rankingBriefIssue(brief,source),'');assert.equal(missingRankingFact(card,{...source,rankingBrief:brief}),'');
 assert.match(missingRankingFact({...card,body:card.body.slice(1),background:[card.body[0]]},{...source,rankingBrief:brief}),/Егор Соколов/);
 assert.match(missingRankingFact({...card,body:['Егор Соколов — 30 млн евро.',...card.body.slice(1)]},{...source,rankingBrief:brief}),/стоимость/);
 let drafts=0,checked;
 const result=await createRewriter({planRanking:async()=>brief,ask:async()=>++drafts===1?{...card,body:[]} : structuredClone(card),verify:async(c,item)=>{checked=item;return {supported:true,complete:true};}})(source);
 assert.equal(result.skip,false);assert.equal(drafts,2);assert.equal(checked.rankingBrief.rows.length,5);assert.deepEqual(result.rankingBrief,brief);
});
test('Invented names, prices and unquoted evidence do not pass a ranking brief; independent verification still runs',async()=>{
 for(const change of [{name:'Другой Футболист'},{value:'99 млн евро'},{evidence:'Такой фрагмент отсутствует в прочитанной статье.'}])assert.ok(rankingBriefIssue({...brief,rows:[{...brief.rows[0],...change},...brief.rows.slice(1)]},source));
 const result=await createRewriter({planRanking:async()=>brief,ask:async()=>structuredClone(card),verify:async()=>({supported:false,complete:false,issues:['Рейтинг другого периода']})})(source);
 assert.equal(result.skip,true);assert.match(result.reason,/другого периода/);
});
test('List and table rows are read with article paragraphs, without sidebar recommendations',()=>{
 const item={title:'Рейтинг самых дорогих футболистов',link:'https://www.championat.com/football/news-test.html'};
 const text=extractSourceText('<h1>'+item.title+'</h1><div class="news-item__content"><p>Портал обновил оценки игроков. Ниже приведён текущий рейтинг стоимости российских футболистов.</p><ol><li>Егор Соколов — 40 млн евро</li><li>Алексей Петров — 30 млн евро</li></ol><table><tr><td>Матвей Волков</td><td>30 млн евро</td></tr></table><aside>Рекомендация Другой Игрок</aside></div>',item);
 for(const name of ['Егор Соколов','Алексей Петров','Матвей Волков'])assert.ok(text.includes(name));assert.ok(!text.includes('Другой Игрок'));
});
test('The ranking planner uses the existing Yandex provider with a structured list and fails on truncation',async()=>{
 const config={provider:'yandex',yandex:{folderId:'b1gtest',model:'yandexgpt/latest'}};let request;
 const plan=createRankingPlanner(config,{apiKey:'synthetic-only',fetchImpl:async(_url,options)=>{request=JSON.parse(options.body);return Response.json({result:{alternatives:[{status:'ALTERNATIVE_STATUS_FINAL',message:{text:JSON.stringify(brief)}}],usage:{}}});}});
 assert.deepEqual(await plan(source),brief);assert.equal(request.jsonSchema.schema.properties.rows.type,'array');assert.equal(JSON.parse(request.messages[1].text).expected.count,5);
 const failed=createRankingPlanner(config,{apiKey:'synthetic-only',fetchImpl:async()=>Response.json({result:{alternatives:[{status:'ALTERNATIVE_STATUS_TRUNCATED_FINAL',message:{text:'{}'}}],usage:{}}})});
 await assert.rejects(()=>failed(source),/не завершена/);
});

test('Confirmed football mononyms are valid; rankings of price changes require both new value and movement',()=>{
 const source={title:'Transfermarkt назвал топ-3 самых подешевевших игроков',text:'Вендел и Нино потеряли по 3 млн евро, новая оценка обоих — 12 млн евро. Иван Петров подешевел на 2 млн евро и теперь стоит 10 млн евро.'};
 const evidence=source.text;
 const brief={available:true,rows:[{name:'Вендел',value:'12 млн евро',change:'3 млн евро',evidence},{name:'Нино',value:'12 млн евро',change:'3 млн евро',evidence},{name:'Иван Петров',value:'10 млн евро',change:'2 млн евро',evidence}]};
 assert.equal(rankingBriefIssue(brief,source),'');assert.equal(rankingSpec(source).metric,'decrease');
 const card={title:source.title,lede:'Вендел и Нино возглавили список.',body:['Вендел и Нино — по 12 млн евро, снижение на 3 млн евро у каждого.','Иван Петров — 10 млн евро, снижение на 2 млн евро.']};
 assert.equal(missingRankingFact(card,{...source,rankingBrief:brief}),'');assert.match(missingRankingFact({...card,body:['Вендел и Нино — по 12 млн евро.','Иван Петров — 10 млн евро.']},{...source,rankingBrief:brief}),/изменение стоимости/);
 assert.match(rankingBriefIssue({...brief,rows:brief.rows.map(({change,...r})=>r)},source),/изменение стоимости/);
});
