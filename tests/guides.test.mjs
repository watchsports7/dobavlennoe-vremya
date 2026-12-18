import test from 'node:test';import assert from 'node:assert/strict';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {load} from 'cheerio';
import '../reading.js';
import {buildPages} from '../auto/build-pages.mjs';
const guidePath='guides/market-value-vs-transfer-fee.html';
const standingsPath='guides/how-to-read-rpl-table.html';
const transferPath='guides/transfer-status.html';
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

test('Transfer explanations follow an actual transfer subject and preserve more specific valuation help',()=>{
 for(const a of [
  {type:'transfer',title:'ЦСКА подписал Ивана Петрова'},
  {type:'news',cat:'Трансфер',title:'Соглашение с новым клубом подписано'},
  {type:'news',cat:'Слух',title:'Атлетико борется с Арсеналом за нападающего'},
  {type:'news',cat:'Слух',title:'Зиркзе может перейти в другой клуб'},
  {type:'news',title:'Клуб арендовал вратаря с опцией выкупа'}
 ])assert.equal(globalThis.F90Reading.guideFor(a)?.href,transferPath,a.title);
 for(const a of [
  {type:'injury',title:'Арендованный форвард получил травму колена'},
  {type:'news',cat:'Травма',title:'Арендованный форвард получил травму колена'},
  {type:'news',title:'Футболист продлил контракт с клубом'},
  {type:'transfer',cat:'Трансфер',title:'Клуб продлил контракт с игроком'},
  {type:'news',cat:'Трансфер',title:'Клуб объявил о продлении контракта с вратарём'},
  {type:'news',cat:'Слух',title:'Зидан может возглавить Реал'},
  {type:'news',title:'Клуб выиграл матч',body:['Клуб арендовал вратаря с опцией выкупа.']},
  {type:'transfer',title:'Клуб подписал игрока',publicationStatus:'review'},
  {type:'transfer',title:'Клуб подписал игрока',supersededBy:'new'},
  {type:'telegram',cat:'Трансфер',title:'Клуб подписал игрока'}
 ])assert.equal(globalThis.F90Reading.guideFor(a),null,a.title);
 assert.equal(globalThis.F90Reading.guideFor({type:'transfer',title:'Рыночная стоимость футболиста выросла'}).href,guidePath);
});

test('The existing transfer URL explains options and obligations with sources and an explicit fictional example',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-transfer-guide-'));
 try{
  fs.writeFileSync(path.join(root,'articles.js'),'window.ARTICLES=[];');buildPages(root);
  const $=load(fs.readFileSync(path.join(root,transferPath),'utf8'));
  assert.equal($('link[rel=canonical]').attr('href'),'https://90plus.ru/'+transferPath);
  assert.match($('h1').text(),/Трансфер, аренда или слух/);assert.equal($('.guide-comparison tbody tr').length,5);
  assert.match($('#loan').text(),/Опция выкупа/);assert.match($('#loan').text(),/Обязательный выкуп/);
  assert.match($('#loan').text(),/прошлых публикаций/);assert.match($('.guide-example').text(),/вымышленный/);
  assert.equal($('a[href^="https://support.fifatms.com/"]').length,1);
  assert.equal($('a[href^="https://ipt.fifa.com/"]').length,1);
  assert.equal($('a[href^="https://www.fcbarcelona.com/"]').length,2);
  for(const a of $('.section-nav a').toArray()){const u=new URL($(a).attr('href'),'https://90plus.ru/');assert.equal(u.pathname,'/'+transferPath);assert.equal($(u.hash).length,1);}
  assert.equal($('.related').length,0);
  const graph=JSON.parse($('script[type="application/ld+json"]').text())['@graph'];assert.ok(!graph[0].dateModified);
  const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');assert.equal(sitemap.split('<loc>https://90plus.ru/'+transferPath+'</loc>').length,2);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});

test('Transfer news and the guide link both ways, preserving rumor labels, published dates and collection boundaries',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-transfer-links-'));
 try{
  const stories=Array.from({length:6},(_,i)=>({id:'transfer'+i,type:'news',cat:'Слух',rubric:'Россия',title:'Клуб хочет арендовать игрока '+i,lede:'Источник сообщает о переговорах.',added:'2026-12-'+String(10+i)+'T12:00:00Z'}));
  const input='window.ARTICLES='+JSON.stringify([...stories,
   {...stories[5],id:'review',publicationStatus:'review'},
   {...stories[5],id:'merged',supersededBy:'transfer5'},
   {id:'valuation',title:'Рыночная стоимость футболиста выросла',type:'news',added:'2026-12-17T12:00:00Z'}])+';';
  fs.writeFileSync(path.join(root,'articles.js'),input);buildPages(root);
  const $=load(fs.readFileSync(path.join(root,transferPath),'utf8'));
  assert.deepEqual($('.related a').map((_,a)=>$(a).text()).get(),stories.slice(2).reverse().map(a=>a.title));
  assert.match($('.related .meta').first().text(),/Слух.*15 декабря 2026/);
  const article=load(fs.readFileSync(path.join(root,'news/transfer5.html'),'utf8'));
  assert.equal(article('.article-guide a').attr('href'),transferPath);assert.equal(article('time').attr('datetime'),stories[5].added.replace('Z','.000Z'));
  const market=load(fs.readFileSync(path.join(root,guidePath),'utf8'));assert.equal(market('.related a').length,1);assert.match(market('.related').text(),/стоимость/);
  assert.equal(fs.readFileSync(path.join(root,'articles.js'),'utf8'),input);
  const html=fs.readFileSync(path.join(root,transferPath),'utf8');buildPages(root);assert.equal(fs.readFileSync(path.join(root,transferPath),'utf8'),html);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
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
