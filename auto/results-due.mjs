import fs from 'node:fs';
const required=['Россия','Англия','Испания','Франция','Германия','Лига чемпионов','Лига Европы'];
let results={};try{results=JSON.parse(fs.readFileSync('auto/results.json','utf8'));}catch{}
const needed=required.some(k=>!Number.isFinite(Date.parse(results[k]?.updated))||Date.now()-Date.parse(results[k].updated)>45*60000);
console.log('needed='+needed);
