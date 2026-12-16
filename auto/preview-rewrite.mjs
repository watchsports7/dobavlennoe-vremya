// Uses the same drafting/checking pipeline as the bot, without publishing or saving.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {createSourceReader} from './source-text.mjs';
import {createCardModel,createFactVerifier} from './model.mjs';
import {EDITORIAL_SYSTEM,createRewriter} from './rewrite.mjs';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');

export async function previewRewrite(article,config,options={}){
 const source=await createSourceReader(options)({title:article.sourceSnapshot?.title||article.title,text:article.sourceSnapshot?.text||article.lede,source:article.src.name,link:article.src.url,rubric:article.rubric,cats:article.sourceSnapshot?.cats||[]});
 const rewrite=createRewriter({ask:createCardModel(config,EDITORIAL_SYSTEM,options),verify:createFactVerifier(config,options)});
 return {card:await rewrite(source,[]),sourceKind:source.sourceProof?.kind||'feed'};
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{
  const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(ROOT,'articles.js'),'utf8'),ctx,{timeout:1000});
  const list=(ctx.window.ARTICLES||[]).filter(a=>a.src?.url&&!['telegram','video'].includes(a.type));
  const id=process.argv.find(s=>s.startsWith('--id='))?.slice(5);
  const article=id?list.find(a=>a.id===id):list.find(a=>a.src.name==='Спорт-Экспресс')||list[0];
  if(!article)throw Error('Не найдена новость для примера');
  console.log('Проверка рерайта. Сайт и список новостей не изменяются.');
  const result=await previewRewrite(article,JSON.parse(fs.readFileSync(path.join(ROOT,'auto/config.json'),'utf8')));
  console.log('Данные для пересказа:',result.sourceKind==='article'?'текст статьи':'доступное описание');
  if(result.card.skip)console.log('Не прошла проверку:',result.card.reason);
  else{
   console.log('\nЗАГОЛОВОК\n'+result.card.title+'\n\nЛИД\n'+result.card.lede+'\n\nСОБЫТИЕ\n'+(result.card.body.join('\n\n')||'Нет дополнительных подтверждённых подробностей.'));
   console.log('\nБЭКГРАУНД\n'+(result.card.background.join('\n\n')||'В переданных данных нет подтверждённой предыстории. В публикацию служебная фраза не добавляется.'));
  }
 }catch(e){console.error('Проверка не завершена:',e.message);process.exitCode=1;}
}
