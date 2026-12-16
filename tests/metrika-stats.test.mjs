import test from 'node:test';
import assert from 'node:assert/strict';
import {createStats,fetchTotals,moscowDate} from '../auto/metrika-stats.mjs';

const token='synthetic-token-for-offline-tests',settings={token,since:'2026-12-17'};
const clock=()=>new Date('2026-12-20T22:30:00Z');
test('Private statistics requests only aggregate totals, excludes robots and clips historical owner traffic',async()=>{
 let calls=0;
 const stats=createStats({getSettings:()=>settings,now:clock,fetchImpl:async(url,options)=>{
  calls++;assert.equal(url.origin,'https://api-metrika.yandex.net');assert.equal(url.pathname,'/stat/v1/data');
  assert.equal(url.searchParams.get('ids'),'115109079');assert.equal(url.searchParams.get('date1'),'2026-12-17');assert.equal(url.searchParams.get('date2'),'2026-12-21');
  assert.equal(url.searchParams.get('filters'),"ym:s:isRobot=='No'");assert.equal(url.searchParams.get('dimensions'),null);
  assert.ok(!url.href.includes(token));assert.equal(options.headers.Authorization,'OAuth '+token);assert.equal(options.redirect,'error');
  return {ok:true,json:async()=>({totals:[8,12,30],sampled:false})};
 }});
 const result=await stats('month');assert.equal(result.from,'2026-12-17');assert.deepEqual(result.totals,{visitors:8,visits:12,views:30});assert.equal(result.sampled,false);assert.ok(!JSON.stringify(result).includes(token));
 assert.equal((await stats('month')).cached,true);assert.equal(calls,1);assert.equal(moscowDate(clock()),'2026-12-21');
});
test('No connection, periods before clean tracking and unsupported periods never invent zero visitors',async()=>{
 let calls=0;const fetchImpl=async()=>{calls++;throw Error('must not run');};
 for(const getSettings of [()=>null,()=>({token:'bad',since:'2026-12-17'})]){const result=await createStats({getSettings,now:clock,fetchImpl})();assert.equal(result.state,'not_configured');assert.equal(result.totals,null);}
 const stats=createStats({getSettings:()=>settings,now:()=>new Date('2026-12-16T19:00:00Z'),fetchImpl});
 assert.equal((await stats('today')).state,'before_start');assert.equal((await stats('yesterday')).totals,null);assert.equal((await stats('custom')).state,'invalid_period');assert.equal(calls,0);
});
test('API rejection, privacy suppression and invalid totals never become fabricated counts or leak secrets',async()=>{
 for(const status of [401,403,429,500]){
  const result=await createStats({getSettings:()=>settings,now:clock,fetchImpl:async()=>({ok:false,status,json:async()=>({token})})})();
  assert.equal(result.state,'unavailable');assert.equal(result.totals,null);assert.ok(!JSON.stringify(result).includes(token));
 }
 const blocked=await fetchTotals(token,'2026-12-17','2026-12-20',{fetchImpl:async()=>({ok:true,json:async()=>({contains_sensitive_data:true,totals:[0,0,0]})})});assert.equal(blocked.state,'restricted');assert.equal(blocked.totals,null);
 await assert.rejects(fetchTotals(token,'2026-12-17','2026-12-20',{fetchImpl:async()=>({ok:true,json:async()=>({totals:[null,1,2]})})}),/неполный ответ/);
 const empty=await fetchTotals(token,'2026-12-17','2026-12-20',{fetchImpl:async()=>({ok:true,json:async()=>({totals:[0,0,0]})})});assert.deepEqual(empty.totals,{visitors:0,visits:0,views:0});
});
test('Concurrent refreshes share one API call; token replacement invalidates the private cache',async()=>{
 let current={...settings},calls=0;
 const stats=createStats({getSettings:()=>current,now:clock,fetchImpl:async()=>{calls++;return {ok:true,json:async()=>({totals:[1,2,3]})};}});
 await Promise.all([stats(),stats(),stats()]);assert.equal(calls,1);
 current={...settings,token:'another-synthetic-token-for-tests'};await stats();assert.equal(calls,2);
});
