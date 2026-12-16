import fs from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {settingsFile,readSettings,validSettings,moscowDate,shiftDate,fetchTotals} from './metrika-stats.mjs';

let token='',temp;
try{
 for await(const chunk of process.stdin){token+=chunk.toString();if(token.length>1024)throw Error('Неверный формат токена.');}
 token=token.trim();const old=readSettings(),since=old?.since||shiftDate(moscowDate(),1);
 if(!validSettings({token,since}))throw Error('Неверный формат токена. Нужен OAuth-токен Метрики.');
 await fetchTotals(token,moscowDate(),moscowDate());
 const file=settingsFile(),dir=path.dirname(file);
 fs.mkdirSync(dir,{recursive:true,mode:0o700});
 if(fs.lstatSync(dir).isSymbolicLink()||(fs.existsSync(file)&&fs.lstatSync(file).isSymbolicLink()))throw Error('Небезопасный путь настройки.');
 fs.chmodSync(dir,0o700);temp=file+'.tmp-'+randomUUID();
 fs.writeFileSync(temp,JSON.stringify({token,since})+'\n',{mode:0o600,flag:'wx'});fs.renameSync(temp,file);temp=null;token='';
 console.log('Метрика подключена только для чтения. Чистая статистика с '+since+' (Москва). Откройте админку → Посещаемость.');
}catch(error){token='';if(temp&&fs.existsSync(temp))fs.unlinkSync(temp);console.error(['Неверный формат токена.','Неверный формат токена. Нужен OAuth-токен Метрики.','Небезопасный путь настройки.'].includes(error.message)||error.message.startsWith('Метрика')?error.message:'Не удалось сохранить подключение Метрики.');process.exitCode=1;}
