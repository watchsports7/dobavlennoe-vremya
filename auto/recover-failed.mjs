// Возвращает в очередь только заметки, которые завершились технической ошибкой.
import fs from 'node:fs';
import {load} from 'cheerio';
let report={};try{report=JSON.parse(fs.readFileSync('auto/status.json','utf8'));}catch{}
const titles=(report.events||[]).filter(e=>e.kind==='error').map(e=>/^ошибка обработки: (.+?) →/.exec(e.text||'')?.[1]).filter(Boolean);
if(!titles.length){console.log('Нет технически пропущенных заметок');process.exit(0);}
const config=JSON.parse(fs.readFileSync('auto/config.json','utf8'));
const seen=new Set(JSON.parse(fs.readFileSync('auto/seen.json','utf8')));let count=0;
for(const source of config.sources){
 const response=await fetch(source.url,{signal:AbortSignal.timeout(20000)});if(!response.ok)continue;
 const $=load(await response.text(),{xml:true});
 $('item').each((_,el)=>{const e=$(el);if(titles.includes(e.find('title').first().text())){const guid=e.find('guid').first().text()||e.find('link').first().text();if(seen.delete(guid))count++;}});
}
if(process.argv.includes('--save'))fs.writeFileSync('auto/seen.json',JSON.stringify([...seen]));
console.log('Возвращено после технических ошибок: '+count);
