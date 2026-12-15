import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
export function enableAdminConfig(text){
 const include='include /etc/nginx/snippets/football90-admin.conf;';
 if(text.includes(include))return text;
 if(!/server_name\s+90plus\.ru\s*;/.test(text))throw Error('Не найден HTTPS-сервер 90plus.ru');
 return text.replace(/server_name\s+90plus\.ru\s*;/,'$&\n include /etc/nginx/snippets/football90-admin.conf;');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const file='/etc/nginx/sites-available/football90';fs.writeFileSync(file,enableAdminConfig(fs.readFileSync(file,'utf8')));
}
