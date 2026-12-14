import fs from 'node:fs';
const file='auto/status.json';
let report={};try{report=JSON.parse(fs.readFileSync(file,'utf8'));}catch{}
if(process.env.WORKFLOW_STATUS!=='success'){
 const current=report.runId===process.env.GITHUB_RUN_ID;
 const stage=process.env.SETUP_OUTCOME==='failure'?'установка зависимостей':process.env.CHECKS_OUTCOME==='failure'?'проверки защиты':process.env.TABLES_OUTCOME==='failure'?'сбор результатов':'сбор новостей';
 report={...report,runId:process.env.GITHUB_RUN_ID,state:'error',finished:new Date().toISOString(),published:current?report.published||0:0,rejected:current?report.rejected||0:0,events:[...(current?report.events||[]:[]),{kind:'error',text:'Не завершён этап: '+stage}]};
 fs.writeFileSync(file,JSON.stringify(report,null,2)+'\n');
}
