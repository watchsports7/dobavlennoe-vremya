import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {enableAdminConfig} from '../auto/enable-web-admin.mjs';
test('Web admin configuration is inserted once in the main domain server',()=>{
 const src='server { server_name www.90plus.ru; }\nserver { server_name 90plus.ru; root /var/www/football90/current; }';
 const out=enableAdminConfig(src);
 assert.equal((out.match(/include \/etc\/nginx\/snippets\/football90-admin.conf;/g)||[]).length,1);
 assert.equal(enableAdminConfig(out),out);
 assert.throws(()=>enableAdminConfig('server { server_name unrelated.test; }'),/не найден/i);
});
test('Both editor and API routes require credentials and are not cached',()=>{
 const text=fs.readFileSync(new URL('../auto/football90-admin.conf',import.meta.url),'utf8');
 assert.equal((text.match(/auth_request \/_editor-auth;/g)||[]).length,2);
 assert.ok(text.includes('location = /api/login'));
 assert.ok(text.includes('location ^~ /admin/'));assert.ok(text.includes('location ^~ /api/'));
 assert.equal((text.match(/auth_basic_user_file/g)||[]).length,1);
 assert.equal((text.match(/no-store/g)||[]).length,4);
 assert.ok(text.includes('error_page 401 =403 /_login-denied;'));
 assert.ok(text.includes('location = /_login-denied'));
 assert.equal((text.match(/proxy_set_header Authorization ""/g)||[]).length,4);
});
