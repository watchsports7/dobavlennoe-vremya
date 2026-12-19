// Real Service Worker and Cache Storage against a loopback server only.
import fs from 'node:fs';import path from 'node:path';import http from 'node:http';import os from 'node:os';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';import {chromium} from 'playwright';
const root=fileURLToPath(new URL('../',import.meta.url)),out=path.join(os.tmpdir(),'f90-connection');fs.mkdirSync(out,{recursive:true});
let mode='fresh',generation=1,documents=0,articleRequests=0;
const delays=new Set();
const stories=()=>Array.from({length:10},(_,i)=>({id:'connection-'+i,type:'news',cat:'Новости',rubric:'Россия',title:'Версия '+generation+': новости клуба '+i,lede:'Новость для проверки чтения при нестабильном соединении.',body:['Подробности сохранённой новости.'],added:new Date(Date.now()-i*60000).toISOString()}));
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 res.setHeader('Cache-Control','no-store');
 if(pathname==='/api/private'){res.setHeader('Content-Type','text/plain');return res.end('private-test-fixture');}
 if(pathname==='/articles.js'){
  articleRequests++;if(mode==='broken'){req.socket.destroy();return;}
  const body='window.SITE={demo:false};window.ARTICLES='+JSON.stringify(stories())+';';
  res.setHeader('Content-Type','text/javascript; charset=utf-8');
  if(mode==='slow'){const timer=setTimeout(()=>{delays.delete(timer);res.end(body);},6500);delays.add(timer);return;}
  return res.end(body);
 }
 if(pathname==='/'||pathname==='/index.html')documents++;
 const file=path.resolve(root,pathname==='/'?'index.html':pathname.slice(1));
 if(!file.startsWith(root)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.statusCode=404;return res.end('');}
 res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.ico':'image/x-icon','.webmanifest':'application/manifest+json'})[path.extname(file)]||'application/octet-stream');
 if(mode==='slow'&&pathname==='/styles.css'){const timer=setTimeout(()=>{delays.delete(timer);res.end(fs.readFileSync(file));},6500);delays.add(timer);return;}
 res.end(fs.readFileSync(file));
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin='http://127.0.0.1:'+server.address().port,home=origin+'/?f90_test=1';
const browser=await chromium.launch({headless:true});
try{for(const [width,height] of [[320,640],[390,844],[844,430],[1440,900]]){
 mode='fresh';generation=1;
 const context=await browser.newContext({viewport:{width,height},isMobile:width<1000,hasTouch:width<1000,serviceWorkers:'allow'}),page=await context.newPage(),errors=[];
 page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(e.message));
 await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
 await page.goto(home);await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);await page.reload();await page.waitForSelector('article.card');
 assert.equal(await page.locator('#connection-status').isVisible(),false);
 assert.match(await page.locator('article.card h2').first().textContent(),/Версия 1/);
 await page.locator('#feed').evaluate(el=>el.scrollTop=500);const before=documents;
 await context.setOffline(true);await page.waitForFunction(()=>!document.getElementById('connection-status').hidden);
 assert.match(await page.locator('#connection-message').textContent(),/Нет связи/);assert.equal(await page.locator('#connection-retry').isVisible(),false);assert.equal(documents,before);assert.ok(await page.locator('#feed').evaluate(el=>el.scrollTop)>0);
 await page.locator('[data-id="connection-3"] .more').click();assert.equal(await page.locator('#sheet').evaluate(el=>el.open),true);await page.locator('#sheet-close').click();await page.waitForURL(home);
 // An offline reload must use the actual saved shell and article payload.
 await page.reload();await page.waitForSelector('article.card');assert.match(await page.locator('article.card h2').first().textContent(),/Версия 1/);assert.match(await page.locator('#connection-message').textContent(),/Нет связи/);
 await context.setOffline(false);await page.waitForFunction(()=>!document.getElementById('connection-retry').hidden);
 const afterOffline=documents,requestsBeforeRefresh=articleRequests;generation=2;
 assert.equal(documents,afterOffline);assert.equal(articleRequests,requestsBeforeRefresh);assert.match(await page.locator('article.card h2').first().textContent(),/Версия 1/,'Reconnection must not silently replace current reading');
 await page.locator('#connection-retry').click();await page.waitForFunction(()=>document.querySelector('article.card h2')?.textContent.includes('Версия 2'));assert.equal(await page.locator('#connection-status').isVisible(),false);
 // A failed server request with navigator.onLine=true still identifies saved news.
 mode='broken';await page.reload();await page.waitForFunction(()=>document.getElementById('connection-message')?.textContent==='Показана сохранённая лента.');
 assert.equal(await page.evaluate(()=>navigator.onLine),true);assert.match(await page.locator('article.card h2').first().textContent(),/Версия 2/);assert.equal(await page.locator('#connection-retry').isVisible(),true);
 const fit=await page.evaluate(()=>({width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,header:document.querySelector('.top').getBoundingClientRect().bottom,nav:document.getElementById('chips').getBoundingClientRect().top,button:document.getElementById('connection-retry').getBoundingClientRect().height}));
 assert.equal(fit.overflow,false);assert.ok(fit.button>=44);if(width<1000)assert.ok(fit.header<fit.nav,JSON.stringify(fit));
 if(width===390)await page.screenshot({path:path.join(out,'saved-feed-390.png')});
 mode='fresh';await page.locator('#connection-retry').click();await page.waitForFunction(()=>document.getElementById('connection-status')?.hidden===true);
 if(width===390){
  mode='slow';generation=3;const started=Date.now();await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.getElementById('connection-message')?.textContent==='Показана сохранённая лента.');
  assert.ok(Date.now()-started<6000,'Saved shell should be usable before the slow response finishes');assert.match(await page.locator('article.card h2').first().textContent(),/Версия 2/);
  const loads=documents;
  await page.waitForFunction(async()=>{const keys=await caches.keys(),cache=await caches.open(keys.find(k=>k.startsWith('f90-app-'))),response=await cache.match(location.origin+'/articles.js');return response&&(await response.text()).includes('Версия 3');});
  assert.equal(documents,loads);assert.match(await page.locator('article.card h2').first().textContent(),/Версия 2/,'Late data may update the cache, not the visible article list');
  mode='fresh';await page.locator('#connection-retry').click();await page.waitForFunction(()=>document.querySelector('article.card h2')?.textContent.includes('Версия 3'));
 }
 await page.evaluate(()=>fetch('/api/private').then(r=>r.text()));
 assert.equal(await page.evaluate(async()=>{for(const key of await caches.keys()){if(await (await caches.open(key)).match(location.origin+'/api/private'))return true;}return false;}),false,'Private endpoints must not enter the offline cache');
 assert.deepEqual(errors,[]);await context.close();console.log(`${width}×${height}: real offline reload, saved-feed status, manual reconnection, usable controls and no private caching OK`);
}console.log('Slow response and late cache update OK; preview: '+out);}finally{
 await browser.close();for(const timer of delays)clearTimeout(timer);server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
}
