// Real touch gestures on the home feed, using only intercepted local requests.
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';import {chromium} from 'playwright';
const root=fileURLToPath(new URL('../',import.meta.url)),home='https://90plus.ru/?f90_test=1';
const cards=Array.from({length:3},(_,i)=>({id:'feed-swipe-'+i,type:'news',cat:'Новости',rubric:'Россия',league:'РПЛ',title:'Клуб сообщил подробности события '+(i+1),lede:'Команда опубликовала сообщение. В карточке собраны главные сведения, а подробности доступны в открытой новости.',body:['Дополнительные сведения для проверки перехода из ленты в новость.'],added:new Date().toISOString()}));
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function swipe(cdp,x,y,dy){
 // Explicit timing keeps this a flick even if CDP dispatch is slow. From a
 // summary, the available finger travel can be less than half a full card.
 const start=Date.now()/1000;
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',timestamp:start,touchPoints:[{x,y,id:1}]});
 for(let i=1;i<=8;i++){await pause(16);await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',timestamp:start+i*.016,touchPoints:[{x,y:y+dy*i/8,id:1}]});}
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',timestamp:start+.132,touchPoints:[]});
}
const browser=await chromium.launch({headless:true});
try{for(const [width,height] of [[375,667],[390,844],[844,430]]){
 const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:'block'}),page=await context.newPage(),cdp=await context.newCDPSession(page),errors=[];page.setDefaultTimeout(5000);page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async route=>{
  const u=new URL(route.request().url());if(u.hostname!=='90plus.ru')return route.abort();
  if(u.pathname==='/articles.js')return route.fulfill({contentType:'text/javascript',body:'window.SITE={demo:false};window.ARTICLES='+JSON.stringify(cards)+';'});
  const file=path.resolve(root,u.pathname==='/'?'index.html':u.pathname.slice(1));if(!file.startsWith(root)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404,body:''});
  return route.fulfill({contentType:({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'})[path.extname(file)]||'application/octet-stream',body:fs.readFileSync(file)});
 });
 await page.addInitScript(()=>localStorage.setItem('f90-feed-view','cards'));
 await page.goto(home);await page.evaluate(()=>document.fonts.ready);
 await page.evaluate(()=>{window.feedPositions=[];document.getElementById('feed').addEventListener('scroll',()=>window.feedPositions.push(document.getElementById('feed').scrollTop),{passive:true});});
 async function moved(index){await page.waitForFunction(i=>Math.abs(document.getElementById('feed').scrollTop-i*document.getElementById('feed').clientHeight)<3,index).catch(async()=>{throw Error(JSON.stringify(await page.evaluate(i=>{const feed=document.getElementById('feed');return {expected:i,scroll:feed.scrollTop,height:feed.clientHeight,transform:feed.style.transform,positions:window.feedPositions?.slice(-8)};},index)));});assert.equal(await page.locator('#sheet').evaluate(el=>el.open),false);assert.equal(page.url(),home);}
 async function from(selector,index,direction){
  await page.locator('#feed').evaluate((el,i)=>el.scrollTo({top:i*el.clientHeight,behavior:'instant'}),index);await moved(index);
  const card=page.locator('[data-id="feed-swipe-'+index+'"]'),text=card.locator('.card__text');
  // On a very short landscape screen, first finish reading scrollable text.
  const overflow=await text.evaluate((el,d)=>{el.scrollTop=d==='up'?el.scrollHeight:0;return el.scrollHeight>el.clientHeight+1;},direction);
  const r=await (overflow?text:card.locator(selector)).boundingBox(),x=r.x+Math.min(r.width/2,130),y=Math.min(height-50,Math.max(210,r.y+(overflow?r.height*.7:Math.min(20,r.height/2)))),distance=direction==='up'?-Math.min(height*.65,y-24):Math.min(260,height-y-15);
  await page.evaluate(()=>window.feedPositions=[]);await swipe(cdp,x,y,distance);
  await page.waitForFunction(({index,direction})=>{const start=index*document.getElementById('feed').clientHeight;return window.feedPositions.some(p=>direction==='up'?p>start+40:p<start-40);},{index,direction});
  assert.equal(await page.locator('#sheet').evaluate(el=>el.open),false);assert.equal(page.url(),home);
  if(direction==='up')await moved(index+1);
  else await page.waitForFunction(()=>{const el=document.getElementById('feed');return Math.abs(el.scrollTop-Math.round(el.scrollTop/el.clientHeight)*el.clientHeight)<2;});
 }
 await from('h2',0,'up');await from('h2',1,'down');
 await from('.card__lede',0,'up');await from('.card__lede',1,'down');
 // A normal swipe over card text must not depend on reaching the bottom edge.
 await page.locator('#feed').evaluate(el=>el.scrollTo({top:0,behavior:'instant'}));await moved(0);
 const r=await page.locator('[data-id="feed-swipe-0"] .card__text').boundingBox(),y=Math.min(height-40,r.y+r.height/2);await swipe(cdp,r.x+30,y,-Math.min(height*.65,y-24));await moved(1);
 // The end screen must also let readers swipe back into the news feed.
 await page.locator('#feed').evaluate(el=>el.scrollTo({top:3*el.clientHeight,behavior:'instant'}));await moved(3);
 const end=await page.locator('.end h2').boundingBox(),endY=end.y+Math.min(20,end.height/2);await page.evaluate(()=>window.feedPositions=[]);
 await swipe(cdp,end.x+end.width/2,endY,Math.min(260,height-endY-15));
 await page.waitForFunction(()=>window.feedPositions.some(p=>p<3*document.getElementById('feed').clientHeight-40));
 assert.deepEqual(errors,[]);console.log(width+'×'+height+': feed swipes from headlines/summaries, text scroll boundaries and end screen; no accidental article opening');await context.close();
}}finally{await browser.close();}
