// Exercise the current publication data, rather than fixtures that assume the
// two bottom-navigation destinations are legitimately empty.
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import vm from 'node:vm';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';import {chromium} from 'playwright';
import '../video-media.js';import '../highlights.js';
const root=path.resolve(fileURLToPath(new URL('../',import.meta.url))),home='https://90plus.ru/?f90_test=1',out=path.join(os.tmpdir(),'f90-feed-sections');fs.mkdirSync(out,{recursive:true});
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'articles.js'),'utf8'),ctx);
const published=JSON.parse(JSON.stringify(ctx.window.ARTICLES)).filter(globalThis.F90Video.visible),expected=globalThis.F90Highlights.selection(published),videos=published.filter(a=>['telegram','video'].includes(a.type));
assert.ok(expected.items.length>0);assert.ok(videos.length>0,'Current release must contain a playable published video');
const browser=await chromium.launch({headless:true});
try{for(const [width,height] of [[320,640],[390,844],[844,430],[1440,900]]){
 const context=await browser.newContext({viewport:{width,height},isMobile:width<1024,hasTouch:width<1024,serviceWorkers:'block'}),page=await context.newPage(),errors=[];let mediaRequests=0,legacyHelper=false;
 page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(10000);
 await page.route('**/*',async route=>{
  const u=new URL(route.request().url());if(u.hostname!=='90plus.ru')return route.abort();
  if(legacyHelper&&u.pathname==='/highlights.js')return route.fulfill({contentType:'text/javascript',body:'window.F90Highlights={active:function(){return false;}};'});
  const file=path.resolve(root,u.pathname==='/'?'index.html':u.pathname.slice(1));if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404,body:''});
  if(file.endsWith('.mp4'))mediaRequests++;
  return route.fulfill({contentType:({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.mp4':'video/mp4'})[path.extname(file)]||'application/octet-stream',body:fs.readFileSync(file)});
 });
 await page.goto(home);await page.evaluate(()=>document.fonts.ready);
 await page.locator('[data-section="Главное"]').click();
 assert.deepEqual(await page.locator('article.card').evaluateAll(nodes=>nodes.map(n=>n.dataset.id).sort()),expected.items.map(a=>a.id).sort());
 assert.equal(await page.locator('.feed-overview').count(),expected.editorial?0:1);assert.equal(await page.locator('.highlight-stamp').count(),expected.editorial?expected.items.length:0);
 const id=expected.items[0].id;await page.locator('[data-id="'+id+'"] .more').click();assert.equal(await page.locator('#sheet').evaluate(el=>el.open),true);await page.locator('#sheet-close').click();await page.waitForURL(home);
 assert.equal(await page.locator('[data-section="Главное"]').getAttribute('aria-pressed'),'true');
 if(width===390)await page.screenshot({path:path.join(out,'main-390.png')});
 await page.locator('[data-section="Видео"]').click();assert.equal(await page.locator('article.card').count(),videos.length);assert.equal(await page.locator('[data-id="aptjpio-yeun"]').count(),0,'Broken clip must remain hidden');assert.equal(mediaRequests,0,'Opening Video must not download all clips');
 for(const video of videos){
  await page.locator('[data-id="'+video.id+'"] .more').click();const player=page.locator('#sheet video');assert.equal(await player.count(),1);assert.equal(await player.getAttribute('preload'),'none');assert.equal(await player.getAttribute('src'),video.clip||video.video.src);
  assert.equal(mediaRequests,0);await player.scrollIntoViewIfNeeded();await player.evaluate(v=>v.play());await page.waitForFunction(()=>document.querySelector('#sheet video').currentTime>.1);
  await page.locator('#sheet-close').click();await page.waitForURL(home);
  // Further article opens may reuse an already downloaded player file, but must
  // not fetch the other, unopened video.
  mediaRequests=0;
 }
 if(width===390){
  await page.locator('#feed img.card__img').evaluateAll(images=>images.forEach(img=>{img.hidden=true;}));
  assert.equal(await page.locator('#feed .play:visible').count(),0,'A failed preview must not leave the play button on top of the headline');
  await page.screenshot({path:path.join(out,'video-390.png')});
 }
 if(width===390){
  await page.locator('#mobile-tools-button').click();await page.locator('#search-input').fill('НетТакойНовости123456');await page.locator('#mobile-tools-done').click();assert.equal(await page.locator('article.card').count(),0);
  await page.locator('[data-section="Главное"]').click();assert.equal(await page.locator('article.card').count(),0,'Fallback must respect active search');
  await page.locator('[data-clear-filter="query"]').click();assert.equal(await page.locator('article.card').count(),expected.items.length);
  legacyHelper=true;await page.reload();await page.locator('[data-section="Главное"]').click();assert.ok(await page.locator('article.card').count()>0,'An older cached helper must not break the updated app');
 }
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);
 await context.close();console.log(`${width}×${height}: current Main selection, article return, published videos play, broken clip excluded, no video preloading or JS errors`);
}console.log('Preview: '+out);}finally{await browser.close();}
