import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import vm from 'node:vm';import {createHash} from 'node:crypto';import {fileURLToPath} from 'node:url';
import {previewRewrite} from './preview-rewrite.mjs';import {readArchive} from './article-archive.mjs';import {createSourceReader} from './source-text.mjs';import {readResearchFeeds} from './research.mjs';import {requiredFacts,needsAnswer} from './required-facts.mjs';import {rankingSpec} from './ranking.mjs';import {sensitiveReason} from './news-selection.mjs';
const ROOT=fileURLToPath(new URL('../',import.meta.url));
const source=a=>({title:a.sourceSnapshot?.title||a.title,text:a.sourceSnapshot?.text||a.lede});
export function controlCases(articles,limit=5){
 if(!Number.isInteger(limit)||limit<1||limit>5)throw Error('Допустимо от 1 до 5 примеров');
 const pool=articles.filter(a=>a.src?.url&&!a.supersededBy&&!['telegram','video','table','tour'].includes(a.type)).slice().sort((a,b)=>(Date.parse(b.added)||0)-(Date.parse(a.added)||0));
 const selected=[],used=new Set();
 const add=(a,group)=>{if(a&&!used.has(a.id)&&selected.length<limit){used.add(a.id);selected.push({article:a,group});}};
 add(pool.filter(a=>rankingSpec(source(a))).sort((a,b)=>(rankingSpec(source(b)).count||0)-(rankingSpec(source(a)).count||0))[0],'рейтинг');
 for(const [group,test] of [['спорное сообщение',a=>!!sensitiveReason(source(a))],['контракт',a=>requiredFacts(source(a)).kind==='contract'],['травма',a=>requiredFacts(source(a)).kind==='injury'],['высказывание',a=>needsAnswer(source(a))]])add(pool.find(a=>!used.has(a.id)&&test(a)),group);
 for(const a of pool)add(a,'новость');return selected;
}
function fingerprint(root){const h=createHash('sha256');for(const f of ['articles.js','auto/seen.json','auto/editorial-queue.json','auto/article-archive.json']){const file=path.join(root,f);h.update(f+'\n');h.update(fs.existsSync(file)?fs.readFileSync(file):'missing');}return h.digest('hex');}
export async function runRewriteControl(root=ROOT,options={}){
 const before=fingerprint(root),ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'articles.js'),'utf8'),ctx,{timeout:1000});
 const config=JSON.parse(fs.readFileSync(path.join(root,'auto/config.json'),'utf8'));
 const all=new Map(readArchive(root).map(a=>[a.id,a]));for(const a of ctx.window.ARTICLES||[])all.set(a.id,a);
 const cases=controlCases([...all.values()],options.limit??5),results=[],preview=options.preview||previewRewrite;
 const candidates=options.researchCandidates??(config.research?.enabled?await readResearchFeeds(config,options):[]),readSource=options.readSource||createSourceReader(options);
 for(const {article,group} of cases){
  options.log?.('Контроль: '+group+' — '+article.title);
  try{
   const out=await preview(article,config,{...options,researchCandidates:candidates,readSource});
   const review=sensitiveReason(source(article))||needsAnswer(source(article))&&!article.primarySource||out.card.cat==='Слух';
   results.push({id:article.id,title:article.title,group,status:out.card.skip?'blocked':review?'review':'draft-ready',reason:out.card.skip?out.card.reason:typeof review==='string'?review:review?'Требуется решение редактора':'Черновик прошёл проверки, публикация не выполнялась',sourceKind:out.sourceKind,articlesRead:out.research?.articlesRead??(out.sourceKind==='article'?1:0),sources:out.sources?.map(s=>({name:s.name,url:s.url}))||[],attempts:out.attempts?.map(a=>({attempt:a.attempt,issue:a.issue}))||[],...(!out.card.skip?{draft:{title:out.card.title,lede:out.card.lede,body:out.card.body,background:out.card.background}}:{})});
  }catch(e){results.push({id:article.id,title:article.title,group,status:'error',reason:e.message,articlesRead:e.articlesRead,sourceKind:e.sourceKind,...(e.http?{http:e.http}:{}),...(e.apiCategory?{apiCategory:e.apiCategory}:{}),...(e.clientRequestId?{clientRequestId:e.clientRequestId}:{})});}
 }
 if(fingerprint(root)!==before)throw Error('Во время контроля изменились файлы публикации; результат нельзя считать проверкой без изменений');
 return {checkedAt:new Date().toISOString(),mode:'preview-only',publicationUnchanged:true,results};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{
  const limit=Number(process.argv.find(a=>a.startsWith('--limit='))?.slice(8)||5);
  const report=await runRewriteControl(ROOT,{limit,log:console.log});
  const dir=path.join(os.homedir(),'.local/state/football90');fs.mkdirSync(dir,{recursive:true,mode:0o700});
  const file=path.join(dir,'rewrite-control.json');fs.writeFileSync(file+'.tmp',JSON.stringify(report,null,2)+'\n',{mode:0o600});fs.renameSync(file+'.tmp',file);
  for(const [i,r] of report.results.entries()){
   console.log('\n'+(i+1)+'. '+r.title+'\nСтатус: '+r.status+'\n'+r.reason+'\nПрочитано статей: '+(r.articlesRead??'не установлено'));
   if(r.draft)console.log('\nЗАГОЛОВОК\n'+r.draft.title+'\nЛИД\n'+r.draft.lede+'\nТЕКСТ\n'+r.draft.body.join('\n\n')+'\nБЭКГРАУНД\n'+r.draft.background.join('\n\n'));
  }
  const counts=Object.fromEntries(['draft-ready','review','blocked','error'].map(status=>[status,report.results.filter(r=>r.status===status).length]));
  console.log('\nИтог: '+JSON.stringify(counts)+'\nПубликация не менялась. Отчёт: '+file);if(counts.error)process.exitCode=2;
 }catch(e){console.error('Контроль не завершён: '+e.message);process.exitCode=1;}
}
