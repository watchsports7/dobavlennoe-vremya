// Local fixtures only. No analytics hits, external media or real share requests.
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';import {chromium} from 'playwright';import {articlePage} from '../auto/build-pages.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),home='https://90plus.ru/?f90_test=1',url='https://90plus.ru/news/reader-text-test.html?f90_test=1',out=path.join(os.tmpdir(),'f90-reader-text');fs.mkdirSync(out,{recursive:true});
const story={id:'reader-text-test',slug:'reader-text-test',title:'Клуб продлил контракт с полузащитником после переговоров',lede:'Клуб сообщил о новом соглашении с футболистом.',type:'news',cat:'Новости',rubric:'Россия',added:new Date().toISOString(),body:Array.from({length:25},(_,i)=>'Абзац '+i+'. '+'Проверяем удобство чтения и сохранение положения длинного текста на экране телефона. '.repeat(4))};
async function routes(page){await page.route('**/*',async route=>{const u=new URL(route.request().url());if(u.hostname!=='90plus.ru')return route.abort();if(u.pathname==='/articles.js')return route.fulfill({contentType:'text/javascript',body:'window.SITE={demo:false};window.ARTICLES='+JSON.stringify([story])+';'});if(u.pathname==='/news/reader-text-test.html')return route.fulfill({contentType:'text/html; charset=utf-8',body:articlePage(story)});const file=path.resolve(root,u.pathname==='/'?'index.html':u.pathname.slice(1));if(!file.startsWith(root)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404,body:''});return route.fulfill({contentType:({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'})[path.extname(file)]||'application/octet-stream',body:fs.readFileSync(file)});});}
const browser=await chromium.launch({headless:true});
try{for(const [width,height] of [[320,640],[390,844],[844,430],[1440,900]]){
 const context=await browser.newContext({viewport:{width,height},isMobile:width<1000,hasTouch:width<1000,serviceWorkers:'block'}),page=await context.newPage(),errors=[];
 page.setDefaultTimeout(7000);page.on('pageerror',e=>errors.push(e.message));await routes(page);await page.goto(home);await page.evaluate(()=>document.fonts.ready);
 await page.locator('article.card .more').click();await page.locator('#sheet').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
 const decrease=page.locator('#sheet [data-text-step="-1"]'),increase=page.locator('#sheet [data-text-step="1"]');
 assert.equal(await decrease.isDisabled(),true);await increase.press('Enter');assert.equal(await page.locator('#sheet').getAttribute('data-reader-size'),'1');
 assert.equal(await page.locator('.sheet__body p').first().evaluate(el=>getComputedStyle(el).fontSize),'20px');await increase.click();assert.equal(await increase.isDisabled(),true);
 assert.equal(await page.locator('.sheet__body p').first().evaluate(el=>getComputedStyle(el).fontSize),'23px');
 assert.equal(await page.locator('#sheet').evaluate(el=>el.scrollWidth>el.clientWidth+1),false);
 if(width===390)await page.screenshot({path:path.join(out,'large-text-390.png')});
 if(width<1000){
  // The controls stay in the sticky article header while reading mid-article.
  await page.locator('.sheet__inner').evaluate(el=>el.scrollTop=1600);
  const before=await page.evaluate(()=>{const inner=document.querySelector('.sheet__inner'),edge=document.querySelector('.sheet__head').getBoundingClientRect().bottom,p=[...document.querySelectorAll('.sheet__lede,.sheet__body p')].find(p=>p.getBoundingClientRect().bottom>edge);return {index:[...document.querySelectorAll('.sheet__lede,.sheet__body p')].indexOf(p),top:p.getBoundingClientRect().top,feed:document.getElementById('feed').scrollTop};});
  const buttonRect=await decrease.boundingBox();await page.touchscreen.tap(buttonRect.x+buttonRect.width/2,buttonRect.y+buttonRect.height/2);const after=await page.evaluate(index=>document.querySelectorAll('.sheet__lede,.sheet__body p')[index].getBoundingClientRect().top,before.index);
  assert.ok(Math.abs(after-before.top)<2,'Changing size must retain the visible paragraph: '+JSON.stringify({before,after,buttonRect,scroll:await page.locator('.sheet__inner').evaluate(el=>el.scrollTop)}));
  assert.ok((await decrease.boundingBox()).y>=0);await page.locator('#sheet-back').click();await page.waitForURL(home);assert.equal(await page.locator('#feed').evaluate(el=>el.scrollTop),before.feed);
 }else await page.locator('#sheet-close').click();
 // Same preference is used by the full article in another tab, and syncs back.
 const direct=await context.newPage();await routes(direct);await direct.goto(url);await direct.evaluate(()=>document.fonts.ready);
 const expected=width<1000?'1':'2';assert.equal(await direct.locator('main>article').getAttribute('data-reader-size'),expected);
 await direct.locator('[data-text-step="-1"]').click();await page.waitForFunction(expected=>document.getElementById('sheet').dataset.readerSize===expected,String(Number(expected)-1));
 await direct.locator('[data-text-step="1"]').click();await direct.reload();assert.equal(await direct.locator('main>article').getAttribute('data-reader-size'),expected);
 await direct.evaluate(()=>window.scrollTo(0,1800));
 const anchor=await direct.evaluate(()=>{const ps=[...document.querySelectorAll('main>article>p:not(.meta):not(.source):not(.reader-text-notice)')],p=ps.find(p=>p.getBoundingClientRect().bottom>0);return {i:ps.indexOf(p),top:p.getBoundingClientRect().top};});
 // Trigger the real control without scrolling the page to that control first.
 await direct.evaluate(()=>document.querySelector('[data-text-step="-1"]').click());
 const top=await direct.evaluate(i=>document.querySelectorAll('main>article>p:not(.meta):not(.source):not(.reader-text-notice)')[i].getBoundingClientRect().top,anchor.i);assert.ok(Math.abs(top-anchor.top)<2,JSON.stringify({anchor,top}));
 await direct.locator('[data-text-step="-1"]').evaluate(el=>{if(!el.disabled)el.click();});
 assert.equal(await direct.locator('main>article').getAttribute('data-reader-size'),'0');assert.equal(await direct.evaluate(()=>localStorage.getItem('f90-text-size')),null);
 await direct.close();
 // Cookie/settings reset also resets text size on the other open page.
 await page.locator('article.card .more').click();await increase.click();const settings=await context.newPage();await routes(settings);await settings.goto('https://90plus.ru/storage.html?f90_test=1');await settings.locator('#reset-preferences').click();await page.waitForFunction(()=>document.getElementById('sheet').dataset.readerSize==='0');await settings.close();
 assert.deepEqual(errors,[]);await context.close();console.log(`${width}×${height}: text sizes, limits, reading position, direct links, reload, cross-tab sync and reset OK`);
}
for(const broken of [true,false]){
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'}),page=await context.newPage();await routes(page);
 await page.addInitScript(broken=>{if(broken){const get=Storage.prototype.getItem;Storage.prototype.getItem=function(k){if(k==='f90-text-size')throw Error('blocked');return get.call(this,k);};Storage.prototype.setItem=function(){throw Error('blocked');};}else localStorage.setItem('f90-text-size','unexpected-value');},broken);
 await page.goto(url);assert.equal(await page.locator('main>article').getAttribute('data-reader-size'),'0');await page.locator('[data-text-step="1"]').click();assert.equal(await page.locator('main>article').getAttribute('data-reader-size'),'1');assert.equal(await page.locator('.reader-text-notice').isVisible(),broken);await context.close();
}console.log('Blocked storage and malformed preferences handled; preview: '+out);}finally{await browser.close();}
