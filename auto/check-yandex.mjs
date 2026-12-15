// Small paid API smoke test. Does not read or write news or print credentials.
import {createFactVerifier} from './model.mjs';
try {
 const verify=createFactVerifier({provider:'yandex'},{onUsage:u=>console.log('Токены:',u.inputTokens,u.outputTokens)});
 const result=await verify({title:'Команда выиграла 2:0',lede:'Команда выиграла матч.',body:['Матч завершился со счётом 2:0.']},{title:'Команда выиграла 2:0',text:'Матч завершился со счётом 2:0.'});
 if(!result.supported)throw Error('Проверочный текст не прошёл фактчекинг');
 console.log('YANDEX OK — API и проверка фактов работают. Новости не изменены.');
} catch(e) { console.error(e.message);process.exitCode=1; }
