// Ordinary links and native details must work on phones without JavaScript.
// All requests are served from local files; no analytics visits are created.
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';import {chromium} from 'playwright';
const root=fileURLToPath(new URL('../',import.meta.url)),out=path.join(os.tmpdir(),'f90-mobile-archive');fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});
try{for(const [width,height] of [[320,640],[375,667],[390,844],[430,932],[844,430],[1440,900]]){
 const page=await browser.newPage({viewport:{width,height},javaScriptEnabled:false,serviceWorkers:'block'});
 await page.route('**/*',async route=>{const u=new URL(route.request().url());if(u.hostname!=='90plus.ru'||u.pathname.endsWith('.js'))return route.abort();const file=path.resolve(root,u.pathname.endsWith('/')?u.pathname.slice(1)+'index.html':u.pathname.slice(1));if(!file.startsWith(root)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404,body:''});return route.fulfill({contentType:({'.html':'text/html; charset=utf-8','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'})[path.extname(file)]||'application/octet-stream',body:fs.readFileSync(file)});});
 await page.goto('https://90plus.ru/news/?f90_test=1');await page.evaluate(()=>document.fonts.ready);
 const g=await page.evaluate(()=>{const first=document.querySelector('.news-list h2'),nav=document.querySelector('.archive-pages'),buttons=[...nav.querySelectorAll('a,[aria-disabled]')].map(el=>el.getBoundingClientRect());return {overflow:document.documentElement.scrollWidth>innerWidth+1,firstTop:first.getBoundingClientRect().top,firstBottom:first.getBoundingClientRect().bottom,navBottom:nav.getBoundingClientRect().bottom,buttons:buttons.map(b=>({height:b.height,left:b.left,right:b.right})),height:innerHeight,width:innerWidth};});
 assert.equal(g.overflow,false,JSON.stringify(g));assert.ok(g.firstTop<height&&g.firstBottom>g.navBottom,JSON.stringify(g));assert.ok(g.buttons.every(b=>b.height>=44&&b.left>=0&&b.right<=width),JSON.stringify(g));assert.equal(await page.locator('.archive-rubrics').evaluate(el=>el.open),false);assert.equal(await page.locator('.news-list article time').first().getAttribute('datetime').then(Date.parse).then(Number.isFinite),true);
 if(width===390)await page.screenshot({path:path.join(out,'archive-390.png')});
 await page.locator('.archive-rubrics summary').click();assert.equal(await page.locator('.archive-rubrics').evaluate(el=>el.open),true);assert.ok(await page.locator('.archive-rubrics a').count()>1);await page.locator('.archive-rubrics a[href="sections/england.html"]').click();await page.waitForURL('https://90plus.ru/sections/england.html');await page.goBack();await page.locator('.archive-rubrics').evaluate(el=>el.open=false);
 const earlier=page.locator('.archive-pages').first().locator('a[rel="next"]');
 if(await earlier.count()){
  await earlier.click();await page.waitForURL('https://90plus.ru/news/page-2.html');assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),'https://90plus.ru/news/page-2.html');assert.match(await page.locator('.archive-pages__position').first().textContent(),/Страница 2 из/);
  const first=page.locator('.news-list h2 a').first(),title=await first.textContent(),href=await first.getAttribute('href');await first.click();await page.waitForURL('https://90plus.ru/'+href);assert.equal(await page.locator('h1').textContent(),title);await page.goBack();await page.waitForURL('https://90plus.ru/news/page-2.html');
  await page.locator('.archive-pages').last().locator('a[rel="prev"]').click();await page.waitForURL('https://90plus.ru/news/');
 }
 assert.equal(await page.locator('html').evaluate(el=>el.scrollWidth>innerWidth+1),false);await page.close();console.log(width+'×'+height+': compact archive, dates, native rubrics, large pagination, article and return without JavaScript OK');
}console.log('Preview: '+out);}finally{await browser.close();}
