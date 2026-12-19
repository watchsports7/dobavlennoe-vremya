// Headless browsers have no software keyboard: explicitly emulate VisualViewport sizes.
// All resources are local, and no search text or visits reach analytics.
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';import {chromium} from 'playwright';
const root=fileURLToPath(new URL('../',import.meta.url)),out=path.join(os.tmpdir(),'f90-mobile-keyboard');fs.mkdirSync(out,{recursive:true});
const stories=Array.from({length:6},(_,i)=>({id:'keyboard-'+i,type:'news',cat:'Новости',rubric:i%3?'Англия':'Россия',title:i%2?'Команда завершила подготовку к матчу':'Клуб продлил контракт с футболистом',lede:'Проверенные сведения о событии.',body:['Подробности события.'],added:new Date(Date.now()-i*60000).toISOString()}));
const browser=await chromium.launch({headless:true});
try{for(const [width,height] of [[320,640],[390,844],[844,430],[320,300]]){
 const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:'block'}),page=await context.newPage(),errors=[];page.setDefaultTimeout(7000);page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async route=>{const u=new URL(route.request().url());if(u.hostname!=='90plus.ru')return route.abort();if(u.pathname==='/articles.js')return route.fulfill({contentType:'text/javascript',body:'window.SITE={demo:false};window.ARTICLES='+JSON.stringify(stories)+';'});const file=path.resolve(root,u.pathname==='/'?'index.html':u.pathname.slice(1));if(!file.startsWith(root)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404,body:''});return route.fulfill({contentType:({'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'})[path.extname(file)]||'application/octet-stream',body:fs.readFileSync(file)});});
 await page.goto('https://90plus.ru/?f90_test=1');await page.evaluate(()=>document.fonts.ready);await page.locator('#mobile-tools-button').click();assert.equal(await page.locator('#search-input').evaluate(el=>el===document.activeElement),false);
 await page.selectOption('#tournament-filter','Россия');await page.locator('#search-input').fill('контракт');await page.waitForFunction(()=>document.querySelectorAll('article.card').length===1);
 await page.evaluate(()=>{window.keyboardViewportDescriptor=Object.getOwnPropertyDescriptor(window,'visualViewport');window.keyboardViewportOriginal=window.visualViewport;});
 async function keyboard(visibleHeight,offsetTop){await page.evaluate(({visibleHeight,offsetTop})=>{Object.defineProperty(window,'visualViewport',{configurable:true,value:Object.assign(new EventTarget(),{height:visibleHeight,offsetTop})});window.dispatchEvent(new Event('resize'));},{visibleHeight,offsetTop});}
 async function dismissKeyboard(){await page.evaluate(()=>{if(window.keyboardViewportDescriptor)Object.defineProperty(window,'visualViewport',window.keyboardViewportDescriptor);else{delete window.visualViewport;if(!window.visualViewport)Object.defineProperty(window,'visualViewport',{configurable:true,value:window.keyboardViewportOriginal});}window.dispatchEvent(new Event('resize'));});}
 for(const [visibleHeight,offsetTop] of [[230,20],[180,0],[150,40]]){
  await page.locator('#search-input').focus();await keyboard(visibleHeight,offsetTop);
  assert.equal(await page.locator('#mobile-tools').evaluate(el=>el.classList.contains('is-typing')),true);
  const geometry=await page.evaluate(()=>{
   const rect=selector=>{const r=document.querySelector(selector).getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,width:r.width,height:r.height};},hit=selector=>{const el=document.querySelector(selector),r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));};
   return {panel:rect('#mobile-tools'),body:rect('.mobile-tools__body'),input:rect('#search-input'),close:rect('#mobile-tools-close'),footer:rect('.mobile-tools__footer'),done:rect('#mobile-tools-done'),inputHit:hit('#search-input'),closeHit:hit('#mobile-tools-close'),doneHit:hit('#mobile-tools-done'),overflow:document.getElementById('mobile-tools').scrollWidth>document.getElementById('mobile-tools').clientWidth};
  });
  assert.ok(geometry.panel.top>=offsetTop-1&&geometry.panel.bottom<=offsetTop+visibleHeight+1,JSON.stringify(geometry));
  assert.ok(geometry.input.top>=geometry.body.top-1&&geometry.input.bottom<=geometry.body.bottom+1&&geometry.input.bottom<=geometry.footer.top+1,JSON.stringify(geometry));
  assert.ok(geometry.close.height>=44&&geometry.done.height>=44&&geometry.inputHit&&geometry.closeHit&&geometry.doneHit&&!geometry.overflow,JSON.stringify(geometry));
  assert.match(await page.locator('#mobile-tools-done').textContent(),/· 1$/);
  if(width===390&&visibleHeight===180)await page.screenshot({path:path.join(out,'keyboard-390.png'),clip:{x:0,y:0,width,height:visibleHeight}});
  await dismissKeyboard();assert.equal(await page.locator('#mobile-tools').evaluate(el=>el.classList.contains('is-typing')),false);assert.equal(await page.locator('#tournament-filter').isVisible(),true);assert.equal(await page.locator('#tournament-filter').inputValue(),'Россия');assert.equal(await page.locator('#search-input').inputValue(),'контракт');
 }
 // Enter applies the search and closes the panel without clearing its filters.
 await page.locator('#search-input').focus();await keyboard(150,40);await page.locator('#search-input').press('Enter');assert.equal(await page.locator('#mobile-tools').evaluate(el=>el.open),false);assert.equal(await page.locator('article.card').count(),1);
 await dismissKeyboard();await page.locator('#mobile-tools-button').click();assert.equal(await page.locator('#search-input').evaluate(el=>el===document.activeElement),false);assert.equal(await page.locator('#tournament-filter').inputValue(),'Россия');assert.equal(await page.locator('#search-input').inputValue(),'контракт');
 // Both Reset and Show remain clickable in the constrained viewport.
 await page.locator('#search-input').focus();await keyboard(180,0);await page.locator('#mobile-tools-reset').click();assert.equal(await page.locator('#search-input').inputValue(),'');assert.equal(await page.locator('#tournament-filter').inputValue(),'Все');assert.match(await page.locator('#mobile-tools-done').textContent(),/· 6$/);await page.locator('#mobile-tools-done').click();assert.equal(await page.locator('#mobile-tools').evaluate(el=>el.open),false);
 await dismissKeyboard();assert.equal(await page.locator('article.card').count(),6);assert.deepEqual(errors,[]);await context.close();console.log(`${width}×${height}: input and actions fit a 150–230px keyboard viewport, counts update, filters return, Enter and Reset work`);
}console.log('Emulated keyboard preview: '+out);}finally{await browser.close();}
