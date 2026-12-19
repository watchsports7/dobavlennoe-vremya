// Offline browser check: node tests/article-navigation.browser.mjs
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';import {chromium} from 'playwright';
import {articlePage} from '../auto/build-pages.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const cards=['nav-a','nav-b','nav-c'].map((id,i)=>({id,type:'news',cat:'Новости',rubric:'Россия',title:'Иван Петров '+['продлил контракт с «Зенитом»','подписал новый контракт с «Зенитом»','рассказал о контракте с «Зенитом»'][i],lede:'Иван Петров подписал соглашение с клубом.',body:['Соглашение действует до 2029 года.'],added:new Date().toISOString()}));
for(const a of cards)a.slug=globalThis.F90ArticleURL.slug(a.title);
const urls=Object.fromEntries(cards.map(a=>[a.id,'https://90plus.ru/news/'+a.slug+'.html']));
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
  if(url.pathname==='/article-links.js')return route.fulfill({contentType:'text/javascript',body:'window.F90ArticleSlugs='+JSON.stringify(Object.fromEntries(cards.map(a=>[a.id,a.slug])))});
  if(url.pathname==='/articles.js')return route.fulfill({contentType:'text/javascript',body:'window.SITE={demo:false};window.ARTICLES='+JSON.stringify(cards)});
  const article=cards.find(a=>url.pathname==='/news/'+a.id+'.html'||url.href===urls[a.id]);if(article){let html=articlePage(article);if(url.pathname==='/news/'+article.id+'.html')html=html.replace('<meta charset="utf-8">','<meta charset="utf-8"><meta http-equiv="refresh" content="0;url='+urls[article.id]+'">');return route.fulfill({contentType:'text/html; charset=utf-8',body:html});}
  const file=path.resolve(root,url.pathname==='/'?'index.html':url.pathname.slice(1));
  if(!file.startsWith(root)||!fs.existsSync(file)||fs.statSync(file).isDirectory())return route.fulfill({status:404,body:''});
  return route.fulfill({contentType:({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.png':'image/png'})[path.extname(file)]||'application/octet-stream',body:fs.readFileSync(file)});
 });
 await page.goto('https://90plus.ru/?f90_test=1');
 await page.locator('[data-id="nav-b"] .more').click();
 await page.waitForURL(urls['nav-b']);
 const position=await page.locator('#feed').evaluate(el=>el.scrollTop);
 assert.equal(await page.locator('#sheet').evaluate(el=>el.open),true);
 assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),urls['nav-b']);
 assert.ok((await page.title()).includes(cards[1].title));
 assert.equal(await page.locator('.header-clubs').getAttribute('href'),'teams/');
 assert.equal(await page.locator('.header-clubs').evaluate(el=>el.href),'https://90plus.ru/teams/');
 await page.locator('#sheet [data-related-open="nav-a"]').click();await page.waitForURL(urls['nav-a']);
 await page.goBack();await page.waitForURL(urls['nav-b']);await page.waitForFunction(title=>document.getElementById('sheet-title').textContent===title,cards[1].title);
 await page.goForward();await page.waitForURL(urls['nav-a']);await page.waitForFunction(title=>document.getElementById('sheet-title').textContent===title,cards[0].title);
 await page.locator('#sheet-close').click();await page.waitForURL('https://90plus.ru/?f90_test=1');
 assert.equal(await page.locator('#sheet').evaluate(el=>el.open),false);
 assert.ok(Math.abs((await page.locator('#feed').evaluate(el=>el.scrollTop))-position)<2);
 await page.goForward();await page.waitForURL(urls['nav-b']);assert.equal(await page.locator('#sheet').evaluate(el=>el.open),true);
 await page.reload();assert.equal(await page.locator('h1').innerText(),cards[1].title);
 await page.goBack();await page.waitForURL('https://90plus.ru/?f90_test=1');await page.waitForFunction(()=>document.getElementById('sheet')?.open===false);
 await page.goto('https://90plus.ru/?f90_test=1#nav-b');await page.waitForURL(urls['nav-b'],{timeout:5000}).catch(()=>{throw Error(JSON.stringify({url:page.url(),errors}));});
 if(width===390){await page.locator('#sheet-share').click();assert.equal(await page.evaluate(()=>window.copiedLink),urls['nav-b']);}
 await page.locator('#sheet').evaluate(el=>el.close());await page.waitForURL('https://90plus.ru/?f90_test=1#nav-b');
 assert.equal(await page.locator('.rail button').count(),0);
 await page.goto('https://90plus.ru/news/nav-b.html');await page.waitForURL(urls['nav-b']);assert.equal(await page.locator('h1').innerText(),cards[1].title);
 assert.deepEqual(errors,[]);console.log(width+'px: address, related stories, back/forward, close and feed position, reload, legacy hash, share URL OK');
 await page.close();
}}finally{await browser.close();}
