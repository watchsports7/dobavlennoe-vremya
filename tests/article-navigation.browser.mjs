// Offline browser check: node tests/article-navigation.browser.mjs
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';import {chromium} from 'playwright';
import {articlePage} from '../auto/build-pages.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const cards=['nav-a','nav-b','nav-c'].map((id,i)=>({id,type:'news',cat:'Новости',rubric:'Россия',title:'Иван Петров '+['продлил контракт с «Зенитом»','подписал новый контракт с «Зенитом»','рассказал о контракте с «Зенитом»'][i],lede:'Иван Петров подписал соглашение с клубом.',body:['Соглашение действует до 2029 года.'],added:new Date().toISOString()}));
const browser=await chromium.launch({headless:true});
try{for(const width of [390,1440]){
 const page=await browser.newPage({viewport:{width,height:900},serviceWorkers:'block'}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'share',{value:undefined});
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copiedLink=text;}}});
 });
 await page.route('**/*',async route=>{
  const url=new URL(route.request().url());if(url.origin!=='https://90plus.ru')return route.abort();
  if(url.pathname==='/articles.js')return route.fulfill({contentType:'text/javascript',body:'window.SITE={demo:false};window.ARTICLES='+JSON.stringify(cards)});
  const article=cards.find(a=>url.pathname==='/news/'+a.id+'.html');if(article)return route.fulfill({contentType:'text/html; charset=utf-8',body:articlePage(article)});
  const file=path.resolve(root,url.pathname==='/'?'index.html':url.pathname.slice(1));
  if(!file.startsWith(root)||!fs.existsSync(file)||fs.statSync(file).isDirectory())return route.fulfill({status:404,body:''});
  return route.fulfill({contentType:({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.png':'image/png'})[path.extname(file)]||'application/octet-stream',body:fs.readFileSync(file)});
 });
 await page.goto('https://90plus.ru/?f90_test=1');
 await page.locator('[data-id="nav-b"] .more').click();
 await page.waitForURL('**/news/nav-b.html');
 const position=await page.locator('#feed').evaluate(el=>el.scrollTop);
 assert.equal(await page.locator('#sheet').evaluate(el=>el.open),true);
 assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),'https://90plus.ru/news/nav-b.html');
 assert.ok((await page.title()).includes(cards[1].title));
 assert.equal(await page.locator('.header-clubs').getAttribute('href'),'teams/');
 assert.equal(await page.locator('.header-clubs').evaluate(el=>el.href),'https://90plus.ru/teams/');
 await page.locator('#sheet [data-related-open="nav-a"]').click();await page.waitForURL('**/news/nav-a.html');
 await page.goBack();await page.waitForURL('**/news/nav-b.html');await page.waitForFunction(title=>document.getElementById('sheet-title').textContent===title,cards[1].title);
 await page.goForward();await page.waitForURL('**/news/nav-a.html');await page.waitForFunction(title=>document.getElementById('sheet-title').textContent===title,cards[0].title);
 await page.locator('#sheet-close').click();await page.waitForURL('https://90plus.ru/?f90_test=1');
 assert.equal(await page.locator('#sheet').evaluate(el=>el.open),false);
 assert.ok(Math.abs((await page.locator('#feed').evaluate(el=>el.scrollTop))-position)<2);
 await page.goForward();await page.waitForURL('**/news/nav-b.html');assert.equal(await page.locator('#sheet').evaluate(el=>el.open),true);
 await page.reload();assert.equal(await page.locator('h1').innerText(),cards[1].title);
 await page.goBack();await page.waitForURL('https://90plus.ru/?f90_test=1');await page.waitForFunction(()=>document.getElementById('sheet')?.open===false);
 await page.goto('https://90plus.ru/?f90_test=1#nav-b');await page.waitForURL('**/news/nav-b.html',{timeout:5000}).catch(()=>{throw Error(JSON.stringify({url:page.url(),errors}));});
 await page.locator('#sheet').evaluate(el=>el.close());await page.waitForURL('https://90plus.ru/?f90_test=1#nav-b');
 await page.locator('[data-id="nav-b"] [data-act="share"]').click();
 assert.equal(await page.evaluate(()=>window.copiedLink),'https://90plus.ru/news/nav-b.html');
 assert.deepEqual(errors,[]);console.log(width+'px: address, related stories, back/forward, close and feed position, reload, legacy hash, share URL OK');
 await page.close();
}}finally{await browser.close();}
