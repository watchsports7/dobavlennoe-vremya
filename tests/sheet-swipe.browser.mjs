// Native Chromium touch input against intercepted local pages, without analytics.
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';import {chromium} from 'playwright';
const root=fileURLToPath(new URL('../',import.meta.url)),home='https://90plus.ru/?f90_test=1';
const body=Array.from({length:2},(_,p)=>Array.from({length:80},(_,i)=>'Проверочный абзац '+p+', строка '+i+': подробности события для проверки прокрутки длинной новости.').join(' '));
const cards=['swipe-a','swipe-b'].map((id,i)=>({id,type:'news',cat:'Новости',rubric:'Россия',title:'Новость для проверки жеста '+(i+1),lede:'Карточка открывается из ленты и возвращает читателя на прежнее место.',body,added:new Date().toISOString()}));
async function routes(page){await page.route('**/*',async route=>{
 const u=new URL(route.request().url());if(u.hostname!=='90plus.ru')return route.abort();
 if(u.pathname==='/articles.js')return route.fulfill({contentType:'text/javascript',body:'window.SITE={demo:false};window.ARTICLES='+JSON.stringify(cards)+';'});
 const file=path.resolve(root,u.pathname==='/'?'index.html':u.pathname.slice(1));
 if(!file.startsWith(root)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404,body:''});
 return route.fulfill({contentType:({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'})[path.extname(file)]||'application/octet-stream',body:fs.readFileSync(file)});
});}
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function swipe(cdp,x,y,dx,dy,{duration=210,cancel=false}={}){
 const steps=duration<80?2:7;
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
 for(let i=1;i<=steps;i++){await pause(duration/steps);await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*i/steps,y:y+dy*i/steps,id:1}]});}
 await cdp.send('Input.dispatchTouchEvent',{type:cancel?'touchCancel':'touchEnd',touchPoints:[]});await pause(220);
}
const browser=await chromium.launch({headless:true});
try{for(const [width,height] of [[390,844],[844,430]]){
 const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:'block'}),page=await context.newPage(),cdp=await context.newCDPSession(page),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(8000);await routes(page);
 await page.goto(home);await page.locator('[data-id="swipe-b"]').scrollIntoViewIfNeeded();
 const position=await page.locator('#feed').evaluate(el=>el.scrollTop);
 async function open(){await page.locator('[data-id="swipe-b"] [data-open]').first().click();await page.locator('#sheet').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));assert.equal(await page.locator('#sheet').evaluate(el=>el.open),true);}
 async function closed(){await page.waitForURL(home);assert.equal(await page.locator('#sheet').evaluate(el=>el.open),false);assert.ok(Math.abs(await page.locator('#feed').evaluate(el=>el.scrollTop)-position)<2);assert.equal(await page.locator('#sheet').evaluate(el=>el.style.transform),'');}
 async function point(selector){const r=await page.locator(selector).boundingBox();return {x:r.x+r.width/2,y:r.y+Math.min(20,r.height/2)};}
 await open();let p=await point('.sheet__grab');await swipe(cdp,p.x,p.y,0,140);await closed();
 await open();p=await point('#sheet-title');await swipe(cdp,p.x,p.y,0,130);await closed();
 if(width===390){await open();p=await point('#sheet-lede');await swipe(cdp,p.x,p.y,0,130);await closed();}
 await open();p=await point('#sheet-title');await swipe(cdp,p.x,p.y,0,24,{duration:350});assert.equal(await page.locator('#sheet').evaluate(el=>el.open),true);assert.equal(await page.locator('#sheet').evaluate(el=>el.style.transform),'');
 await swipe(cdp,p.x,p.y,90,10);assert.equal(await page.locator('#sheet').evaluate(el=>el.open),true);
 await swipe(cdp,p.x,p.y,0,70,{cancel:true});assert.equal(await page.locator('#sheet').evaluate(el=>el.open),true);assert.equal(await page.locator('#sheet').evaluate(el=>el.style.transform),'');
 // Touches starting on controls must retain their native behaviour.
 p=await point('#sheet-close');await swipe(cdp,p.x,p.y,0,120);assert.equal(await page.locator('#sheet').evaluate(el=>el.open),true);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:90,y:180,id:1},{x:190,y:180,id:2}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:90,y:200,id:1},{x:190,y:200,id:2}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});assert.equal(await page.locator('#sheet').evaluate(el=>el.open),true);
 const inner=page.locator('.sheet__inner');assert.ok(await inner.evaluate(el=>el.scrollHeight>el.clientHeight));await inner.evaluate(el=>el.scrollTop=600);
 const r=await inner.boundingBox(),touchY=r.y+Math.min(140,r.height*.45);await swipe(cdp,r.x+r.width/2,touchY,0,100);assert.equal(await page.locator('#sheet').evaluate(el=>el.open),true);assert.ok(await inner.evaluate(el=>el.scrollTop<600));
 await inner.evaluate(el=>el.scrollTop=0);await swipe(cdp,r.x+r.width/2,touchY,0,-90);assert.equal(await page.locator('#sheet').evaluate(el=>el.open),true);assert.ok(await inner.evaluate(el=>el.scrollTop>0));
 // The handle closes the card even after reading far down the text.
 p=await point('.sheet__grab');await swipe(cdp,p.x,p.y,0,120);await closed();
 await open();await inner.evaluate(el=>el.scrollTop=0);p=await point('#sheet-title');await swipe(cdp,p.x,p.y,0,55,{duration:35});await closed();
 assert.deepEqual(errors,[]);console.log(width+'×'+height+': native downward drag, title swipe, fast flick, short/cancelled/horizontal gestures, article scrolling, URL and feed position OK');await context.close();
}}finally{await browser.close();}
