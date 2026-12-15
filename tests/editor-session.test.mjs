import test from 'node:test';
import assert from 'node:assert/strict';
import {createSessions} from '../auto/editor-session.mjs';
test('Editor sessions expire, are revocable and require a random token',()=>{
 let now=1000;const s=createSessions({now:()=>now,ttl:5000});
 assert.equal(s.valid('f90_admin=forged'),false);
 const cookie=s.issue();assert.match(cookie,/HttpOnly; Secure; SameSite=Strict/);
 assert.equal(s.valid(cookie),true);assert.equal(s.valid('other=x; '+cookie),true);
 now+=5000;assert.equal(s.valid(cookie),false);
 const another=s.issue();s.revoke(another);assert.equal(s.valid(another),false);
 const beforeReset=s.issue();s.clear();assert.equal(s.valid(beforeReset),false);
});
