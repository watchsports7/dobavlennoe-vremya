import test from 'node:test';
import assert from 'node:assert/strict';
import {duplicateOf,injuryEventOf,injuryUpdateOf} from '../auto/quality.mjs';
import {shortlistNews} from '../auto/news-selection.mjs';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {fileURLToPath} from 'node:url';import {execFile} from 'node:child_process';import {promisify} from 'node:util';

const old={id:'original',type:'injury',cat:'Травма',rubric:'Испания',sourcePublished:'2026-12-16T17:45:29Z',title:'Дин Хёйсен получил повреждение в «Реале»',lede:'Основной центральный защитник мадридского «Реала» Дин Хёйсен получил повреждение.',body:['У защитника диагностировано растяжение боковой связки правого колена. Он выбыл до конца 2026 года.']};
const card=(overrides={})=>({id:'incoming',type:'injury',cat:'Травма',rubric:'Испания',sourcePublished:'2026-12-16T19:12:22Z',title:'Защитник «Реала» Дин Хейсен получил травму колена',lede:'Дин Хейсен получил растяжение боковой связки правого колена.',body:['Травму выявили после медицинского обследования 21-летнего футболиста.'],background:['В сезоне-2026/27 он провёл 19 матчей, забил 1 гол.'],...overrides});
test('Huijsen injury repeats match across ё/е, declined clubs, age and background statistics',()=>{
 const repeated=card();assert.equal(injuryEventOf(repeated,[old]),old);assert.equal(duplicateOf(repeated,[old]),old);assert.equal(injuryUpdateOf(repeated,[old]),null);
 const year=card({lede:'Дин Хёйсен пропустит оставшиеся встречи «Реала» в 2026 году из-за травмы колена.'});assert.equal(duplicateOf(year,[old]),old);
 const declined=card({title:'«Реал» сообщил о травме Дина Хёйсена'});assert.equal(duplicateOf(declined,[old]),old);
});
test('New diagnosis, side, recovery term and forecast month remain reviewable updates, never silent duplicates',()=>{
 const generic={...old,lede:'Дин Хёйсен получил повреждение.',body:[]};
 for(const incoming of [card(),card({body:['У футболиста выявлен разрыв связки правого колена.']}),card({body:['Диагностировано повреждение левого колена.']}),card({body:['Защитник пропустит 3 месяца.']}),card({body:['Защитник может вернуться на поле в начале января 2027 года.']})]){
  assert.equal(duplicateOf(incoming,[generic]),null);assert.equal(injuryUpdateOf(incoming,[generic]),generic);
 }
 const january=card({body:['Защитник вернется на поле в январе 2027 года.']});const february=card({id:'feb',body:['Защитник вернется на поле в феврале 2027 года.']});assert.equal(duplicateOf(february,[january]),null);assert.equal(injuryUpdateOf(february,[january]),january);
});
test('Different player, club, later episode, recovery, surgery and denial remain separate events',()=>{
 const cases=[card({title:'Защитник «Реала» Рауль Асенсио получил травму колена',lede:'Рауль Асенсио получил растяжение связки.'}),card({title:'Дин Хёйсен получил травму в «Борнмуте»',lede:'Дин Хёйсен получил повреждение.'}),card({sourcePublished:'2026-12-20T19:00:00Z'}),card({title:'Дин Хёйсен восстановился после травмы в «Реале»',lede:'Дин Хёйсен вернулся к тренировкам после повреждения колена.'}),card({title:'Дин Хёйсен перенёс операцию после травмы в «Реале»',lede:'Защитник перенёс операцию.'}),card({title:'Дин Хёйсен снова получил травму колена в «Реале»',lede:'Футболист получил новую травму колена.'}),card({title:'Дин Хёйсен не получил травму колена в «Реале»',lede:'Клуб опроверг информацию о травме.'})];
 for(const incoming of cases){assert.equal(injuryUpdateOf(incoming,[old]),null,incoming.title);assert.equal(duplicateOf(incoming,[old]),null,incoming.title);}
 assert.equal(duplicateOf(card(),[{...old,supersededBy:'canonical'}]),null);
 const otherReal=card({title:'Дин Хёйсен получил травму колена в «Реале Сосьедад»',lede:'Дин Хёйсен получил повреждение.'});assert.equal(injuryEventOf(otherReal,[old]),null);assert.equal(duplicateOf(otherReal,[old]),null);
 const verySimilar=card({title:card().title.replace('Дин Хейсен','Дин Иванов'),lede:card().lede.replace('Дин Хейсен','Дин Иванов')});assert.equal(duplicateOf(verySimilar,[card({id:'another-player'})]),null);
});
test('Short injury snippets reach the full-text check; a repeated source URL is still excluded early',()=>{
 const item={guid:'other-source',link:'https://example.test/new',date:new Date('2026-12-16T20:00:00Z'),rubric:'Испания',title:card().title,text:card().lede};
 assert.ok(shortlistNews([item],[old]).includes(item));
 assert.equal(shortlistNews([item],[{...old,src:{url:item.link}}]).length,0);
});

test('A real bot run holds an injury update found in the permanent archive instead of publishing a second card',async()=>{
 const project=fileURLToPath(new URL('../',import.meta.url)),root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-injury-run-'));
 try{
  fs.mkdirSync(path.join(root,'auto'));for(const name of fs.readdirSync(path.join(project,'auto')).filter(n=>n.endsWith('.mjs')))fs.copyFileSync(path.join(project,'auto',name),path.join(root,'auto',name));
  for(const name of ['reading.js','video-media.js','league-badges.js'])fs.copyFileSync(path.join(project,name),path.join(root,name));
  fs.symlinkSync(path.join(project,'node_modules'),path.join(root,'node_modules'),'junction');
  const previous={...old,sourcePublished:new Date(Date.now()-3600000).toISOString(),body:[]};
  fs.writeFileSync(path.join(root,'articles.js'),'window.SITE={demo:false};window.ARTICLES=[];');
  for(const name of ['seen','editorial-queue'])fs.writeFileSync(path.join(root,'auto',name+'.json'),'[]');
  fs.writeFileSync(path.join(root,'auto/article-archive.json'),JSON.stringify([previous]));
  fs.writeFileSync(path.join(root,'auto/config.json'),JSON.stringify({enabled:true,model:'test',maxPerRun:2,maxPerHour:3,maxAgeHours:6,maxAttempts:2,keepCards:120,sources:[{name:'Спорт-Экспресс',url:'https://www.sport-express.ru/services/materials/news/se/'}],exclude:[],photos:{enabled:false},rubrics:{enabled:['Испания']},research:{enabled:false},editorial:{enabled:true,minScore:60,reviewSensitive:true,maxDraftsPerRun:2},telegram:{enabled:false}}));
  fs.writeFileSync(path.join(root,'mock.mjs'),`
   globalThis.fetch=async(raw,options={})=>{
    const url=String(raw);
    if(url==='https://www.sport-express.ru/services/materials/news/se/')return new Response('<rss><channel><item><title>Дин Хёйсен получил травму колена в «Реале»</title><description>Дин Хёйсен получил растяжение боковой связки правого колена в «Реале».</description><link>https://www.sport-express.ru/new-injury</link><guid>injury-update-test</guid><category>Футбол</category><category>Испания</category><pubDate>'+new Date().toUTCString()+'</pubDate></item></channel></rss>');
    if(url.endsWith('robots.txt'))return new Response('User-agent: *\\nDisallow: /\\nAllow: /services/materials/news/se/');
    if(url.startsWith('https://www.sports.ru/'))return new Response('<html></html>');
    if(url==='https://api.anthropic.com/v1/messages'){
     const req=JSON.parse(options.body);let payload;try{payload=JSON.parse(req.messages[0].content);}catch{}
     const result=payload?.candidates?{items:payload.candidates.map(row=>({id:row.id,importance:3,novelty:2,usefulness:2,event:'decision',action:'publish',reason:'Подтверждённая травма'}))}:payload?.card?{supported:true,complete:true,issues:[]}:{skip:false,type:'injury',cat:'Травма',title:'Дин Хёйсен получил травму колена в «Реале»',lede:'Дин Хёйсен получил растяжение боковой связки правого колена в «Реале».',body:[],background:[]};
     return Response.json({stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify(result)}]});
    }
    throw Error('Unexpected fixture request');
   };
  `);
  const result=await promisify(execFile)(process.execPath,['--import','./mock.mjs','auto/run.mjs'],{cwd:root,env:{...process.env,AI_PROVIDER:'anthropic',ANTHROPIC_API_KEY:'synthetic-test-only',AUTO_MOCK:''},timeout:15000});
  const queue=JSON.parse(fs.readFileSync(path.join(root,'auto/editorial-queue.json')));
  assert.equal(queue.length,1,result.stdout);assert.match(queue[0].reason,/Уточнение уже опубликованной травмы/);assert.match(queue[0].draft.lede,/растяжение/);
  assert.equal(fs.readFileSync(path.join(root,'articles.js'),'utf8'),'window.SITE={demo:false};window.ARTICLES=[];');
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
