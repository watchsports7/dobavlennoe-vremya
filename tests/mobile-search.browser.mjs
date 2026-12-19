// Search checks use local files and fixtures; no analytics or external requests.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';

const root=fileURLToPath(new URL('../',import.meta.url)),home='https://90plus.ru/?f90_test=1';
const out=path.join(os.tmpdir(),'f90-mobile-search');fs.mkdirSync(out,{recursive:true});
const stories=[
 {id:'search-1',title:'Хёйсен подписал контракт',rubric:'Англия',added:new Date().toISOString()},
 {id:'search-2',title:'Клуб продлил контракт с игроком',rubric:'Россия',added:new Date(Date.now()-3*86400000).toISOString()},
 {id:'search-3',title:'Игрок подписал контракт с клубом',rubric:'Испания',added:new Date().toISOString()},
 {id:'search-4',title:'Защитник получил травму колена',rubric:'Россия',added:new Date().toISOString()},
].map(a=>({...a,type:'news',cat:'Новости',lede:'Все проверенные сведения о событии.',body:['Подробности события.']}));
const browser=await chromium.launch({headless:true});
try{for(const [width,height] of [[320,640],[390,844],[844,430],[1440,900]]){
 const mobile=width<1000,context=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block'}),page=await context.newPage(),errors=[];
 page.setDefaultTimeout(7000);page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async route=>{
  const u=new URL(route.request().url());if(u.hostname!=='90plus.ru')return route.abort();
  if(u.pathname==='/articles.js')return route.fulfill({contentType:'text/javascript',body:'window.SITE={demo:false};window.ARTICLES='+JSON.stringify(stories)+';'});
  const file=path.resolve(root,u.pathname==='/'?'index.html':u.pathname.slice(1));
  if(!file.startsWith(root)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404,body:''});
  return route.fulfill({contentType:({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'})[path.extname(file)]||'application/octet-stream',body:fs.readFileSync(file)});
 });
 await page.goto(home);await page.evaluate(()=>document.fonts.ready);
 async function openSearch(){if(mobile)await page.locator('#mobile-tools-button').click();else if(!await page.locator('#search-input').isVisible())await page.locator('#search-button').click();}
 async function immediate(value,action='enter'){
  await page.evaluate(({value,action})=>{
   const input=document.getElementById('search-input');input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));
   if(action==='done')document.getElementById('mobile-tools-done').click();
   else input.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));
  },{value,action});
 }
 await openSearch();await immediate('Хейсен контракт');
 assert.equal(await page.locator('article.card').count(),1,'Enter must commit the query before the debounce');
 assert.equal(await page.locator('article.card').getAttribute('data-id'),'search-1','ё and е must match');
 if(!mobile){assert.equal(await page.locator('#feed-context').isVisible(),false);assert.equal(await page.locator('#search-input').isVisible(),true);await context.close();console.log('1440×900: desktop search and Enter preserved');continue;}
 await page.waitForFunction(()=>!document.getElementById('mobile-tools').open);
 assert.equal(await page.locator('#feed-context [data-clear-filter=query]').textContent(),'Поиск: Хейсен контракт×');
 assert.equal(await page.locator('#search-input').evaluate(el=>el===document.activeElement),false);
 await page.locator('[data-clear-filter=query]').click();assert.equal(await page.locator('article.card').count(),4);
 assert.equal(await page.locator('#feed-context').isVisible(),false);

 // A period and tournament hide an older story. Widening must retain the query.
 await openSearch();await page.selectOption('#tournament-filter','Россия');await page.selectOption('#reader-mode','all');await immediate('контракт');
 await page.waitForFunction(()=>!document.getElementById('mobile-tools').open);
 assert.equal(await page.locator('article.card').count(),0);
 assert.equal(await page.locator('#feed-context button').count(),3);
 const fit=await page.evaluate(()=>({page:document.documentElement.scrollWidth,width:innerWidth,top:document.querySelector('.top').getBoundingClientRect().bottom,content:document.querySelector('.end').getBoundingClientRect().top,nav:document.getElementById('chips').getBoundingClientRect().top}));
 assert.ok(fit.page<=fit.width+1,JSON.stringify(fit));assert.ok(fit.content>=fit.top-1&&fit.top<fit.nav,JSON.stringify(fit));
 if(width===390)await page.screenshot({path:path.join(out,'active-search-390.png')});
 await page.locator('[data-widen-search]').click();assert.equal(await page.locator('article.card').count(),3);
 assert.equal(await page.locator('#search-input').inputValue(),'контракт');assert.equal(await page.locator('#reader-mode').inputValue(),'archive');assert.equal(await page.locator('#tournament-filter').inputValue(),'Все');
 assert.equal(await page.locator('#feed-context button').count(),1);

 // Clearing each filter leaves the other selections intact.
 await openSearch();await page.selectOption('#tournament-filter','Россия');await page.selectOption('#reader-mode','all');await page.locator('#mobile-tools-done').click();
 await page.locator('[data-clear-filter=period]').click();assert.equal(await page.locator('article.card').count(),1);assert.equal(await page.locator('#search-input').inputValue(),'контракт');
 await page.locator('[data-clear-filter=tournament]').click();assert.equal(await page.locator('article.card').count(),3);
 await page.locator('[data-clear-filter=query]').click();assert.equal(await page.locator('article.card').count(),4);

 // The panel offers the same expansion even from an empty Video section.
 await page.locator('[data-section="Видео"]').click();await openSearch();await page.locator('#search-input').fill('контракт');
 await page.waitForFunction(()=>document.getElementById('search-widen').textContent.endsWith('· 3'));
 await page.locator('#search-widen').click();assert.equal(await page.locator('article.card').count(),3);assert.equal(await page.locator('[data-section="Все"]').getAttribute('aria-pressed'),'true');

 // Tapping Done quickly also applies the final keystrokes.
 await openSearch();await immediate('травм','done');await page.waitForFunction(()=>!document.getElementById('mobile-tools').open);
 assert.equal(await page.locator('article.card').count(),1);assert.equal(await page.locator('article.card').getAttribute('data-id'),'search-4');
 await openSearch();await immediate('   ','done');await page.waitForFunction(()=>!document.getElementById('mobile-tools').open);
 assert.equal(await page.locator('article.card').count(),4);assert.equal(await page.locator('#active-filter-count').isVisible(),false);

 // IME confirmation must not close the panel or submit a partial word.
 await openSearch();await page.evaluate(()=>{
  const i=document.getElementById('search-input');i.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true}));i.value='контракт';i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',isComposing:true,bubbles:true}));
 });
 assert.equal(await page.locator('#mobile-tools').evaluate(el=>el.open),true);assert.equal(await page.locator('article.card').count(),4);
 await page.evaluate(()=>document.getElementById('search-input').dispatchEvent(new CompositionEvent('compositionend',{bubbles:true})));
 await page.locator('#search-input').press('Enter');await page.waitForFunction(()=>!document.getElementById('mobile-tools').open);assert.equal(await page.locator('article.card').count(),3);

 await openSearch();const hostile='<img src=x onerror="window.searchInjection=true"> & '+ 'длинныйзапрос'.repeat(30);await immediate(hostile);
 await page.waitForFunction(()=>!document.getElementById('mobile-tools').open);
 assert.equal(await page.locator('#feed-context img').count(),0);assert.equal(await page.evaluate(()=>!!window.searchInjection),false);
 assert.equal(await page.locator('[data-clear-filter=query]').getAttribute('aria-label'),'Убрать фильтр: Поиск: '+hostile);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await page.locator('[data-clear-filter=query]').click();assert.equal(await page.locator('article.card').count(),4);
 await page.locator('[data-section="Видео"]').click();await page.locator('[data-reset-feed]').click();
 assert.equal(await page.locator('article.card').count(),4,'All news must include older days on phones');
 assert.equal(await page.locator('#reader-mode').inputValue(),'archive');
 assert.deepEqual(errors,[]);console.log(`${width}×${height}: immediate keyboard search, visible filters, individual reset, wider scope, IME and escaping OK`);
 await context.close();
}console.log('Preview: '+out);}finally{await browser.close();}
