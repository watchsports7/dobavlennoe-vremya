// Local page files only; remote assets and analytics never reach the network.
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';import {chromium} from 'playwright';
const root=fileURLToPath(new URL('../',import.meta.url)),out=path.join(os.tmpdir(),'f90-mobile-clubs');fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});
try{for(const [width,height] of [[320,640],[390,844],[844,430],[1440,900]]){
 const context=await browser.newContext({viewport:{width,height},hasTouch:width<1000,isMobile:width<1000,serviceWorkers:'block'}),page=await context.newPage(),errors=[];page.setDefaultTimeout(8000);page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async route=>{const u=new URL(route.request().url());if(u.hostname!=='90plus.ru')return route.abort();const file=path.resolve(root,u.pathname.endsWith('/')?u.pathname.slice(1)+'index.html':u.pathname.slice(1));if(!file.startsWith(root)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404,body:''});return route.fulfill({contentType:({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'})[path.extname(file)]||'application/octet-stream',body:fs.readFileSync(file)});});
 for(const id of ['club-5','club-14','club-16']){
  const local='https://90plus.ru/teams/'+id+'.html';await page.goto(local+'?f90_test=1');await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.locator('html').evaluate(el=>el.scrollWidth>innerWidth+1),false,id+' page overflow');
  const news=page.locator('#news'),table=page.locator('#standing');if(await news.count())assert.ok((await news.boundingBox()).y<(await table.boundingBox()).y,id+' news must precede table');
  const nav=page.locator('.club-section-nav'),links=nav.locator('a'),count=await links.count();
  if(width===390&&id==='club-5')await page.screenshot({path:path.join(out,'club-390.png')});
  for(let i=0;i<count;i++){
   const link=links.nth(i),href=await link.getAttribute('href'),hash=new URL(href,'https://90plus.ru/').hash;await link.click();assert.equal(new URL(page.url()).pathname,'/teams/'+id+'.html');assert.equal(new URL(page.url()).hash,hash);await page.waitForFunction(key=>document.querySelector('.club-section-nav a[aria-current=location]')?.hash===key,hash);
   const target=await page.locator(hash).boundingBox(),bar=await nav.boundingBox();if(width<1000){assert.ok(bar.y>=-1&&bar.y<=1,'sticky navigation '+JSON.stringify(bar));assert.ok(target.y>=bar.y+bar.height-1,'anchor covered by navigation '+hash);assert.ok((await link.boundingBox()).height>=44);assert.equal(await link.getAttribute('aria-current'),'location');}
  }
  await nav.locator('a[href$="#standing"]').click();await page.locator('.club-find-row').click();assert.equal(new URL(page.url()).hash,'#standing-team');await page.waitForFunction(()=>document.querySelector('.club-section-nav a[aria-current=location]')?.hash==='#standing');const row=await page.locator('#standing-team').boundingBox(),bar=await nav.boundingBox();assert.ok(row.y+row.height>0&&row.y<height);if(width<1000)assert.ok(row.y>=bar.y+bar.height,'own row covered');assert.equal(await page.locator('.club-league-table .is-current').count(),1);assert.equal(await nav.locator('a[href$="#standing"]').getAttribute('aria-current'),'location');
  if(width===390&&id==='club-5')await page.screenshot({path:path.join(out,'table-390.png')});
  await page.locator('[data-follow-club]').click();assert.equal(await page.locator('[data-follow-club]').getAttribute('aria-pressed'),'true');await page.reload();assert.equal(await page.locator('[data-follow-club]').getAttribute('aria-pressed'),'true');await page.locator('[data-follow-club]').click();assert.equal(await page.locator('[data-follow-club]').getAttribute('aria-pressed'),'false');
 }
 assert.deepEqual(errors,[]);await context.close();console.log(width+'×'+height+': compact club pages, news first, section links, own table row and saved follow choice OK');
}console.log('Preview: '+out);}finally{await browser.close();}
