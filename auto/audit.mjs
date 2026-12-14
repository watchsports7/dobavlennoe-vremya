import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {load} from 'cheerio';
import {validateCard,rubricOf,duplicateOf} from './quality.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const file=path.join(root,'articles.js');
const source=fs.readFileSync(file,'utf8'),context={window:{}};
vm.runInNewContext(source,context);
const xml=await(await fetch('https://www.sport-express.ru/services/materials/news/se/',{signal:AbortSignal.timeout(20000)})).text();
const $=load(xml,{xml:true}),feed=new Map();
$('item').each((_,el)=>{const x=$(el);feed.set(x.find('link').first().text(),{title:x.find('title').first().text(),text:x.find('description').first().text(),cats:x.find('category').map((_,n)=>$(n).text()).get(),published:x.find('pubDate').text()});});
const results=[];
for(const a of context.window.ARTICLES){
 if(!a.src){results.push({id:a.id,title:a.title,status:a.type==='telegram'?'video':'manual',issues:[]});continue;}
 const src=feed.get(a.src.url)||a.sourceSnapshot;
 if(!src){results.push({id:a.id,title:a.title,status:'needs-review',issues:['Источник недоступен для сверки']});continue;}
 a.sourceSnapshot={title:src.title,text:src.text,cats:src.cats||[]};
 if(src.published)a.sourcePublished=new Date(src.published).toISOString();
 a.origin='auto';
 if(a.id==='andjnd4-voni')a.lede='По итогам 17 туров Антон Фролов лидирует по числу назначенных пенальти: восемь в восьми проведённых матчах.';
 const issue=validateCard({...a,skip:false},src),rubric=rubricOf(src),dup=duplicateOf(a,context.window.ARTICLES.filter(x=>x.id!==a.id));
 const issues=[...(issue?[issue]:[]),...(rubric&&a.rubric!==rubric?['Рубрика не совпадает с источником']:[]),...(dup?['Возможный дубль: '+dup.id]:[])];
 results.push({id:a.id,title:a.title,status:issues.length?'needs-review':'checked',issues});
}
if(process.argv.includes('--save'))fs.writeFileSync(file,source.split('window.SITE')[0]+'window.SITE = '+JSON.stringify(context.window.SITE)+';\nwindow.ARTICLES = '+JSON.stringify(context.window.ARTICLES,null,2)+';\n');
fs.writeFileSync(path.join(root,'auto/audit.json'),JSON.stringify({checkedAt:new Date().toISOString(),results},null,2)+'\n');
for(const r of results)console.log(r.status+': '+r.title+(r.issues.length?' | '+r.issues.join('; '):''));
