// Actual local MP4 playback; all pages, requests and media are intercepted locally.
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';import {chromium} from 'playwright';import {articlePage} from '../auto/build-pages.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),home='https://90plus.ru/?f90_test=1',clip='assets/video/telegram-player_test-123.mp4',out=path.join(os.tmpdir(),'f90-mobile-video');fs.mkdirSync(out,{recursive:true});
const media=fs.readFileSync(path.join(root,'assets/video/telegram-baza_sport-5807.mp4'));
const video={id:'video-test',slug:'video-test',title:'Видео тренировки футбольного клуба',type:'telegram',cat:'Видео',rubric:'Россия',tg:'player_test/123',clip,poster:'assets/brand/icon-192.png',lede:'Видео для проверки проигрывателя на телефоне.',body:Array.from({length:12},(_,i)=>'Абзац '+i+'. '+'Подробности события для проверки прокрутки и остановки видео. '.repeat(5)),added:new Date().toISOString()};
const generic={...video,id:'generic-video',slug:'generic-video',type:'video',clip:undefined,video:{src:clip,len:'0:20'},title:'Другое видео команды'};
const browser=await chromium.launch({headless:true});
try{for(const [width,height] of [[320,640],[390,844],[844,430]])for(const view of ['list','cards']){
 const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:'block'}),page=await context.newPage(),errors=[];let broken=false,requests=0;
 page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(view=>localStorage.setItem('f90-feed-view',view),view);
 await page.route('**/*',async route=>{
  const u=new URL(route.request().url());if(u.hostname!=='90plus.ru')return route.abort();
  if(u.pathname==='/articles.js')return route.fulfill({contentType:'text/javascript',body:'window.SITE={demo:false};window.ARTICLES='+JSON.stringify([video,generic])+';'});
  if(u.pathname==='/news/video-test.html')return route.fulfill({contentType:'text/html; charset=utf-8',body:articlePage(video)});
  if(u.pathname==='/'+clip){requests++;return broken?route.fulfill({status:404,body:''}):route.fulfill({contentType:'video/mp4',headers:{'accept-ranges':'bytes'},body:media});}
  const file=path.resolve(root,u.pathname==='/'?'index.html':u.pathname.slice(1));if(!file.startsWith(root)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404,body:''});
  return route.fulfill({contentType:({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'})[path.extname(file)]||'application/octet-stream',body:fs.readFileSync(file)});
 });
 await page.goto(home);await page.evaluate(()=>document.fonts.ready);assert.equal(requests,0,'Feed previews must not download video on phones');
 assert.equal(await page.locator('#feed video').evaluate(v=>v.paused),true);assert.equal(await page.locator('#feed video').getAttribute('preload'),'none');
 await page.locator('[data-id="video-test"] .more').click();await page.locator('#sheet').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
 const player=page.locator('#sheet video');assert.equal(await player.getAttribute('preload'),'none');assert.equal(requests,0,'Opening an article must not start the MP4 download');
 assert.equal(await player.evaluate(v=>v.controls&&v.playsInline&&!v.autoplay&&!v.muted),true);
 await player.scrollIntoViewIfNeeded();await player.evaluate(v=>v.play());await page.waitForFunction(()=>document.querySelector('#sheet video').currentTime>.1);
 assert.equal(await page.locator('#feed video').evaluate(v=>v.paused),true);assert.equal(await page.locator('.news-video__status').isVisible(),false);
 if(width===390&&view==='list')await page.screenshot({path:path.join(out,'player-390.png')});
 await page.locator('.sheet__inner').evaluate(el=>el.scrollTop=el.scrollHeight);await page.waitForFunction(()=>document.querySelector('#sheet video').paused);
 await player.scrollIntoViewIfNeeded();assert.equal(await player.evaluate(v=>v.paused),true,'Returning to the player must not silently resume playback');
 await player.evaluate(v=>v.play());await page.locator('#sheet-close').click();await page.waitForURL(home);assert.equal(await page.locator('#sheet video').count(),0);
 // A generic video opens the same native player on a phone.
 await page.locator('[data-id="generic-video"] .more').click();assert.equal(await page.locator('#sheet video').count(),1);await page.locator('#sheet-close').click();await page.waitForURL(home);
 // A genuine HTTP error offers a working retry, with native controls still present.
 broken=true;await page.locator('[data-id="video-test"] .more').click();await player.scrollIntoViewIfNeeded();await player.evaluate(v=>v.play().catch(()=>{}));
 await page.waitForFunction(()=>!document.querySelector('#sheet .news-video__retry').hidden);assert.match(await page.locator('#sheet .news-video__status').textContent(),/Не удалось/);
 assert.ok((await page.locator('#sheet .news-video__retry').boundingBox()).height>=44);broken=false;await page.locator('#sheet .news-video__retry').click();await page.waitForFunction(()=>!document.querySelector('#sheet video').paused&&document.querySelector('#sheet video').readyState>=3);
 assert.equal(await page.locator('#sheet .news-video__retry').isVisible(),false);
 assert.equal(await page.locator('#sheet').evaluate(el=>el.scrollWidth>el.clientWidth+1),false);await page.locator('#sheet-close').click();await page.waitForURL(home);
 // Direct article links use the same player, including pausing on real navigation.
 await page.goto('https://90plus.ru/news/video-test.html?f90_test=1');await page.waitForSelector('.news-video');const direct=page.locator('.news-video video');
 assert.equal(await direct.getAttribute('preload'),'none');await direct.scrollIntoViewIfNeeded();await direct.evaluate(v=>v.play());
 if(width===390&&view==='list'){await page.evaluate(async src=>{const second=document.createElement('video');second.src=src;second.muted=true;second.playsInline=true;second.id='second-test-video';document.body.appendChild(second);await second.play();},clip);assert.equal(await direct.evaluate(v=>v.paused),true,'Only one video may play at once');await page.evaluate(()=>{const v=document.getElementById('second-test-video');v.pause();v.remove();});await direct.evaluate(v=>v.play());}
 await page.evaluate(()=>window.addEventListener('pagehide',()=>sessionStorage.setItem('video-left-paused',String(document.querySelector('.news-video video').paused)),{once:true}));
 await page.goto('https://90plus.ru/about.html?f90_test=1');assert.equal(await page.evaluate(()=>sessionStorage.getItem('video-left-paused')),'true');
 assert.deepEqual(errors,[]);await context.close();console.log(`${width}×${height} ${view}: no autoplay/preload, real playback, scroll pause, generic video, error/retry, direct article and navigation pause OK`);
}console.log('Preview: '+out);}finally{await browser.close();}
