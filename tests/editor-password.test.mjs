import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {verifyEditorPassword} from '../auto/editor-password.mjs';
test('Application checks credentials without trimming or changing the password',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'f90-pass-test-')),file=path.join(dir,'password.hash');
 try{
  const stored='$6$testsalt$testhash';fs.writeFileSync(file,'admin:'+stored+'\n');
  const opts={file,hashImpl:async(p,salt)=>{assert.equal(salt,'testsalt');return p==='test-password-only'?stored:'$6$testsalt$wrong';}};
  assert.equal(await verifyEditorPassword('admin','test-password-only',opts),true);
  assert.equal(await verifyEditorPassword('admin',' test-password-only',opts),false);
  assert.equal(await verifyEditorPassword('other','test-password-only',opts),false);
  assert.equal(await verifyEditorPassword('admin','line\nbreak',opts),false);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
