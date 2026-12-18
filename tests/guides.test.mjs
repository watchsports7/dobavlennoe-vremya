import test from 'node:test';import assert from 'node:assert/strict';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {load} from 'cheerio';
import '../reading.js';
import {buildPages} from '../auto/build-pages.mjs';
const guidePath='guides/market-value-vs-transfer-fee.html';
const standingsPath='guides/how-to-read-rpl-table.html';
test('An explanatory guide follows the main valuation event, not historical background or a portal name alone',()=>{
 const hit={type:'news',title:'Transfermarkt оценил игрока в 16 млн евро',lede:'Рыночная стоимость выросла.'};
 assert.equal(globalThis.F90Reading.guideFor(hit).href,guidePath);
 for(const a of [
  {title:'Игрок получил травму',lede:'Клуб сообщил результаты обследования.',body:['Transfermarkt оценивает игрока в 16 млн евро.']},
  {title:'Transfermarkt сообщил о назначении тренера'},
  {...hit,publicationStatus:'review'},{...hit,supersededBy:'new'},{...hit,type:'telegram'}
 ])assert.equal(globalThis.F90Reading.guideFor(a),null);
});
test('Standings explanations link to RPL events and keep other competitions and historical context separate',()=>{
 const article={type:'news',league:'РПЛ',rubric:'Россия',title:'ЦСКА набрал 30 очков',lede:'Команда поднялась в турнирной таблице.'};
 assert.equal(globalThis.F90Reading.guideFor(article).href,standingsPath);
 assert.equal(globalThis.F90Reading.guideFor({...article,league:'АПЛ',rubric:'Англия'}),null);
 assert.equal(globalThis.F90Reading.guideFor({...article,competitionId:'world-cup',league:'ЧМ',title:'Сборная России набрала 30 очков'}),null);
 assert.equal(globalThis.F90Reading.guideFor({type:'injury',league:'РПЛ',title:'Игрок получил травму',body:['ЦСКА набрал 30 очков в турнирной таблице.']}),null);
});
test('The guide, matching article links, sources, breadcrumbs and sitemap form a stable accessible route',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-guide-'));
 try{
  const market={id:'market',type:'news',rubric:'Россия',cat:'Новости',title:'Transfermarkt оценил игрока <img src=x> в 16 млн евро',lede:'Рыночная стоимость выросла.',added:'2026-12-17T12:00:00Z'},
   injury={id:'injury',type:'injury',title:'Игрок получил травму',lede:'Клуб подтвердил повреждение колена.',background:['Transfermarkt оценил игрока в 16 млн евро.']};
  const standings={id:'rpl-points',type:'news',league:'РПЛ',rubric:'Россия',title:'ЦСКА набрал 30 очков',lede:'Команда поднялась в турнирной таблице.'};
  const input='window.ARTICLES='+JSON.stringify([market,injury,standings,{...market,id:'held',publicationStatus:'review'},{...market,id:'merged',supersededBy:'market'}])+';';
  fs.writeFileSync(path.join(root,'articles.js'),input);buildPages(root);
  const read=f=>load(fs.readFileSync(path.join(root,f),'utf8')),$=read(guidePath),url='https://90plus.ru/'+guidePath;
  assert.equal($('h1').length,1);assert.match($('h1').text(),/Рыночная стоимость/);assert.equal($('link[rel=canonical]').attr('href'),url);
  assert.ok(!$('meta[name=robots]').length);assert.equal($('img').length,0);
  assert.match($('#example h2').text(),/Условный пример/);
  assert.ok($('a[href="https://www.transfermarkt.com/market-value-defintion/thread/forum/67/thread_id/237454"]').length);
  const schema=JSON.parse($('script[type="application/ld+json"]').text());
  assert.equal(schema['@graph'][0].url,url);assert.ok(!schema['@graph'][0].dateModified);
  assert.equal(schema['@graph'][1].itemListElement.length,3);
  for(const a of $('.section-nav a').toArray()){const u=new URL($(a).attr('href'),'https://90plus.ru/');assert.equal(u.pathname,'/'+guidePath);assert.equal($(u.hash).length,1);}
  assert.equal($('.related a').length,1);assert.equal($('.related a').text(),market.title);
  assert.equal(read('news/market.html')('.article-guide a').attr('href'),guidePath);
  assert.equal(read('news/injury.html')('.article-guide').length,0);assert.equal(read('news/held.html')('.article-guide').length,0);
  assert.equal(read('news/rpl-points.html')('.article-guide a').attr('href'),standingsPath);
  assert.ok(read('guides/index.html')('a[href="'+guidePath+'"]').length);
  assert.ok(fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').includes('<loc>'+url+'</loc>'));
  const html=fs.readFileSync(path.join(root,guidePath),'utf8');buildPages(root);assert.equal(fs.readFileSync(path.join(root,guidePath),'utf8'),html);
  assert.equal(fs.readFileSync(path.join(root,'articles.js'),'utf8'),input);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
test('The standings guide preserves explicit example labels, formulae and the cited regulation season',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-standings-guide-'));
 try{
  fs.writeFileSync(path.join(root,'articles.js'),'window.ARTICLES=[];');buildPages(root);
  const $=load(fs.readFileSync(path.join(root,standingsPath),'utf8'));
  assert.equal($('link[rel=canonical]').attr('href'),'https://90plus.ru/'+standingsPath);
  assert.equal($('.guide-comparison tbody tr').length,7);
  assert.match($('.guide-example').text(),/Условный пример/);assert.match($('.guide-example').text(),/6 × 3 \+ 3 = 21/);
  assert.match($('#goals').text(),/17.*12.*\+5/);assert.match($('#equal').text(),/2025\/26/);
  assert.ok($('a[href*="Reglament_RPL_2025_2026"]').length);
  assert.ok(fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').includes('https://90plus.ru/'+standingsPath));
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
