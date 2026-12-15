import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {issueEditorRecovery,completeEditorRecovery} from '../auto/editor-recovery.mjs';
import {verifyEditorPassword} from '../auto/editor-password.mjs';

const hashImpl=async(password,salt)=>'$6$'+salt+'$'+createHash('sha256').update(salt+password).digest('hex');
test('Recovery expires, validates passwords, stores only token digest and permits one rotation',async()=>{
 const directory=fs.mkdtempSync(path.join(os.tmpdir(),'f90-recovery-'));
 const password='Synthetic-новый-42';
 const options={directory,now:1000,hashImpl};
 try{
  const token=issueEditorRecovery(options);
  assert.ok(!fs.readFileSync(path.join(directory,'editor-recovery.json'),'utf8').includes(token));
  assert.equal((await completeEditorRecovery('x'.repeat(43),password,options)).ok,false);
  assert.equal((await completeEditorRecovery(token,'short',options)).error,'password requirements');
  assert.equal((await completeEditorRecovery(token,password,{...options,now:601000})).ok,false);
  const results=await Promise.all([completeEditorRecovery(token,password,options),completeEditorRecovery(token,password,options)]);
  assert.equal(results.filter(r=>r.ok).length,1);
  const file=path.join(directory,'editor-password.hash');
  assert.equal(await verifyEditorPassword('admin',password,{file,hashImpl}),true);
  assert.equal(await verifyEditorPassword('admin',password+'x',{file,hashImpl}),false);
  assert.equal((await completeEditorRecovery(token,password,options)).ok,false);
  assert.equal(fs.readdirSync(directory).some(f=>f.includes('claimed')),false);
 }finally{fs.rmSync(directory,{recursive:true,force:true});}
});
test('Recovery links are replaced and hash failures leave the previous password untouched',async()=>{
 const directory=fs.mkdtempSync(path.join(os.tmpdir(),'f90-recovery-'));
 try{
  const file=path.join(directory,'editor-password.hash');fs.writeFileSync(file,'previous');
  const old=issueEditorRecovery({directory}),token=issueEditorRecovery({directory});
  assert.equal((await completeEditorRecovery(old,'Synthetic-password-42',{directory,hashImpl})).ok,false);
  await assert.rejects(completeEditorRecovery(token,'Synthetic-password-42',{directory,hashImpl:async()=>{throw Error('synthetic failure');}}));
  assert.equal(fs.readFileSync(file,'utf8'),'previous');
  assert.equal((await completeEditorRecovery(token,'Synthetic-password-42',{directory,hashImpl})).ok,false);
 }finally{fs.rmSync(directory,{recursive:true,force:true});}
});
