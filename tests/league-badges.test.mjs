import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {publicFiles} from '../auto/publish-public.mjs';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url)),ctx={window:{}};
vm.runInNewContext(fs.readFileSync(new URL('../league-badges.js',import.meta.url),'utf8'),ctx);
const badge=ctx.window.F90LeagueBadge;
test('League badges use identified competitions and never turn national teams or cups into domestic leagues',()=>{
 assert.equal(badge.resolve({league:'АПЛ',rubric:'Англия'}).id,'epl');
 assert.equal(badge.resolve({league:'Россия',sourceSnapshot:{cats:['Футбол - РПЛ']}}).id,'rpl');
 assert.equal(badge.resolve({league:'Испания',title:'Реал готовится к матчу Кубка Испании'}).src,undefined);
 assert.equal(badge.resolve({league:'Россия',rubric:'Россия',title:'Сборная России сыграет с Оманом',sourceSnapshot:{cats:['РПЛ']}}).src,undefined);
 assert.equal(badge.resolve({league:'Англия',title:'Ливерпуль сыграет в Кубке английской лиги'}).name,'Кубок английской лиги');
 assert.equal(badge.resolve({league:'Спартак U-17 · Турнир в Чили',sourceSnapshot:{cats:['РПЛ']}}).src,undefined);
 assert.equal(badge.resolve({rubric:'Россия',league:'Россия'}).name,'Россия');
 assert.equal(badge.resolve({league:'Испания',sourceSnapshot:{cats:['РПЛ','АПЛ']}}).src,undefined);
 assert.equal(badge.resolve({league:'Франция',title:'ПСЖ выиграл Межконтинентальный кубок'}).src,undefined);
});
test('Badge assets are local, publishable and included in offline cache; unknown text is escaped',()=>{
 const files=publicFiles(root),sw=fs.readFileSync(new URL('../sw.js',import.meta.url),'utf8');
 for(const league of ['РПЛ','АПЛ','Ла Лига','Бундеслига','Лига 1','Лига чемпионов','Лига Европы','Лига конференций']){
  const b=badge.resolve({league});assert.ok(b.src,league);
  assert.ok(files.includes(b.src),b.src);assert.ok(sw.includes("'"+b.src+"'"));
 }
 assert.ok(files.includes('league-badges.js'));
 assert.ok(!badge.markup({name:'<img src=x>',short:'<tag>'}).includes('<img src=x>'));
});
