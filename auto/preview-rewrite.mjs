// Uses the same drafting/checking pipeline as the bot, without publishing or saving.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {createSourceReader} from './source-text.mjs';
import {createCardModel,createFactVerifier,createEvidenceSelector,createAnswerPlanner,createRankingPlanner} from './model.mjs';
import {createResearcher,readResearchFeeds} from './research.mjs';
import {EDITORIAL_SYSTEM,createRewriter} from './rewrite.mjs';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');

export async function previewRewrite(article,config,options={}){
 const readSource=options.readSource||createSourceReader(options);
 let source=await readSource({title:article.sourceSnapshot?.title||article.title,text:article.sourceSnapshot?.text||article.lede,source:article.src.name,link:article.src.url,rubric:article.rubric,date:article.sourcePublished||article.added,primary:article.primarySource===true,cats:article.sourceSnapshot?.cats||[]});
 if(config.research?.enabled){
  const candidates=options.researchCandidates||await readResearchFeeds(config,options);
  source=await createResearcher({readSource,select:createEvidenceSelector(config,options),config:{...config.research,exclude:config.exclude},log:options.log})(source,candidates);
 }
 const attempts=[];
 const rewrite=createRewriter({ask:createCardModel(config,EDITORIAL_SYSTEM,options),verify:createFactVerifier(config,options),planAnswer:createAnswerPlanner(config,options),planRanking:createRankingPlanner(config,options),onAttempt:attempt=>attempts.push(attempt)});
 try {return {card:await rewrite(source,[]),sourceKind:source.sourceProof?.kind||'feed',attempts,research:source.research,sources:(source.supportingSources||[]).map(s=>({name:s.source,url:s.url,quotes:s.quotes}))};}
 catch(e){e.articlesRead=source.research?.articlesRead??(source.sourceProof?.kind==='article'?1:0);e.sourceKind=source.sourceProof?.kind||'feed';throw e;}
}

function printDraft(card){
 console.log('\nЗАГОЛОВОК\n'+(card.title||'')+'\n\nЛИД\n'+(card.lede||'')+'\n\nСОБЫТИЕ\n'+(Array.isArray(card.body)?card.body.join('\n\n'):'Некорректный формат тела'));
 console.log('\nБЭКГРАУНД\n'+(Array.isArray(card.background)&&card.background.length?card.background.join('\n\n'):'Подтверждённая предыстория не добавлена.'));
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{
  const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(ROOT,'articles.js'),'utf8'),ctx,{timeout:1000});
  const list=(ctx.window.ARTICLES||[]).filter(a=>a.src?.url&&!['telegram','video'].includes(a.type));
  const id=process.argv.find(s=>s.startsWith('--id='))?.slice(5);
  const article=id?list.find(a=>a.id===id):list.find(a=>a.src.name==='Спорт-Экспресс')||list[0];
  if(!article)throw Error('Не найдена новость для примера');
  console.log('Проверка рерайта. Сайт и список новостей не изменяются.');
  console.log('Пример:',article.id,'—',article.title);
  const result=await previewRewrite(article,JSON.parse(fs.readFileSync(path.join(ROOT,'auto/config.json'),'utf8')));
  console.log('Данные для пересказа:',result.sourceKind==='article'?'текст статьи':'доступное описание');
  if(result.card.answerBrief)console.log('Главный вопрос:',result.card.answerBrief.question,'\nГлавный ответ:',result.card.answerBrief.answer);
  if(result.research)console.log('Дополнительные источники: проверено '+result.research.checked+', использовано '+result.research.used+(result.research.status==='not-found'?' — подходящих публикаций в подключённых лентах не найдено.':result.research.status==='not-confirmed'?' — дополнительные факты не подтверждены: статья недоступна, другое событие либо новых сведений нет.':''));
  for(const source of result.sources){console.log('Дополнение:',source.name,source.url);for(const quote of source.quotes)console.log('Подтверждённый фрагмент:',quote);}
  if(result.card.skip){
   console.log('Не прошла проверку:',result.card.reason);
   for(const attempt of result.attempts)console.log('Попытка '+attempt.attempt+': '+attempt.issue);
   const last=result.attempts.at(-1)?.draft;
   if(last){console.log('\nОТКЛОНЁННЫЙ ВАРИАНТ — только для проверки, не публикуется.');printDraft(last);if(last.match)console.log('\nПОЛЯ МАТЧА\n'+JSON.stringify(last.match,null,2));}
  }
  else printDraft(result.card);
 }catch(e){console.error('Проверка не завершена:',e.message);process.exitCode=1;}
}
