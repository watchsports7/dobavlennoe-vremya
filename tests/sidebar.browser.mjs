// Local, intercepted browser check: node tests/sidebar.browser.mjs
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';import os from 'node:os';import {chromium} from 'playwright';
const root=fileURLToPath(new URL('../',import.meta.url)),now=Date.now();
const leagues=['РПЛ','АПЛ','Ла Лига','Бундеслига','Лига 1','Лига чемпионов','Лига Европы','Лига конференций','Евро','ЧМ','Кубок России','Сборная России','Неизвестный турнир'];
const cards=Array.from({length:27},(_,i)=>({id:'side-'+i,title:['ЦСКА объявил о продлении контракта','Арсенал готовится к ближайшему матчу','Клуб подтвердил переход игрока'][i%3]+' '+i,lede:'Футбольный клуб сообщил подробности события.',type:'news',cat:'Новости',league:leagues[i%leagues.length],rubric:['Россия','Англия','Испания','Германия','Франция','Лига чемпионов','Лига Европы','Лига конференций'][i%8],added:new Date(now-(i<24?0:i===24?86400000:172800000)).toISOString()}));
const browser=await chromium.launch({headless:true}),out=path.join(os.tmpdir(),'f90-sidebar-preview');fs.mkdirSync(out,{recursive:true});
try{for(const width of [1440,390]){
 const page=await browser.newPage({viewport:{width,height:1000},serviceWorkers:'block'}),errors=[];page.setDefaultTimeout(8000);page.setDefaultNavigationTimeout(8000);page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async route=>{
  const u=new URL(route.request().url());if(u.hostname!=='90plus.ru')return route.abort();
  if(u.pathname==='/articles.js')return route.fulfill({contentType:'text/javascript',body:'window.SITE={demo:false};window.ARTICLES='+JSON.stringify(cards)+';'});
  const file=path.resolve(root,u.pathname.endsWith('/')?u.pathname.slice(1)+'index.html':u.pathname.slice(1));if(!file.startsWith(root)||!fs.existsSync(file)||fs.statSync(file).isDirectory())return route.fulfill({status:404,body:''});
  return route.fulfill({contentType:({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.ico':'image/x-icon'})[path.extname(file)]||'application/octet-stream',body:fs.readFileSync(file)});
 });
 await page.goto('https://90plus.ru/?f90_test=1');
 assert.equal(await page.locator('#side-l [data-side-open]').count(),27);
 assert.equal(await page.locator('#side-l .side__n,[data-side-day]').count(),0);
 assert.equal(await page.locator('#side-l .side__archive').innerText(),'Все новости →');
 assert.equal(await page.locator('#side-l .side__archive').getAttribute('href'),'news/');
 if(width===1440){
  await page.selectOption('#reader-mode','yesterday');assert.equal(await page.locator('#feed article.card').count(),1);assert.equal(await page.locator('#side-l [data-side-open]').count(),27);
  await page.selectOption('#reader-mode','all');
  await page.locator('#side-l [data-side-open="side-25"]').click();assert.equal(await page.locator('#sheet-title').textContent(),cards[25].title);assert.ok(new URL(page.url()).pathname.startsWith('/news/'));
  await page.locator('#sheet-close').click();await page.waitForURL('https://90plus.ru/?f90_test=1');assert.equal(await page.locator('#feed article.card').count(),24);
  const imgs=page.locator('#side-l img');for(const img of await imgs.all()){await img.scrollIntoViewIfNeeded();await img.evaluate(e=>e.decode());}
  await page.locator('#side-l').evaluate(e=>e.scrollTop=0);await page.screenshot({path:path.join(out,'desktop.png')});
  await page.locator('#side-l .side__archive').click();await page.waitForURL('https://90plus.ru/news/');assert.ok((await page.locator('h1').textContent()).includes('Все новости'));
 }else{assert.equal(await page.locator('#side-l').isVisible(),false);await page.selectOption('#reader-mode','archive');assert.equal(await page.locator('#feed article.card').count(),27);}
 assert.equal(await page.locator('html').evaluate(e=>e.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);await page.close();console.log(width+'px: continuous list across days, article links, archive page and layout OK');
}}finally{await browser.close();}
console.log('Preview: '+out);
