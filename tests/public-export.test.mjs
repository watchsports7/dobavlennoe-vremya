import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {publicFiles,publishPublic} from '../auto/publish-public.mjs';
test('Public export includes pages and assets, excludes editor, secrets and bot code',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-export-'));
 try{
  const list=['index.html','articles.js','analytics.js','analytics.css','news/a1.html','teams/club-1.html','assets/img/photo.webp','assets/img/credits.json','server.mjs','auto/config.json','admin/index.html','.env','assets/.private/key.webp','assets/img/secret.env'];
  for(const f of list){fs.mkdirSync(path.dirname(path.join(root,f)),{recursive:true});fs.writeFileSync(path.join(root,f),f);}
  const files=publicFiles(root);
  assert.deepEqual(files.sort(),list.slice(0,8).sort());
  assert.deepEqual(publishPublic(root,path.join(root,'not-installed')),{skipped:true});
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
