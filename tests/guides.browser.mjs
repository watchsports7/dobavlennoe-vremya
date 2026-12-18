// Local, intercepted browser check: node tests/guides.browser.mjs
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';import {chromium} from 'playwright';
const root=fileURLToPath(new URL('../',import.meta.url)),out=path.join(os.tmpdir(),'f90-market-guide');fs.mkdirSync(out,{recursive:true});
const article={id:'guide-market',type:'news',cat:'Новости',rubric:'Россия',league:'РПЛ',title:'Transfermarkt оценил игрока в 16 млн евро',lede:'Рыночная стоимость игрока выросла.',body:['Портал опубликовал новое значение.'],added:new Date().toISOString()};
const transfer={id:'guide-transfer',type:'news',cat:'Слух',rubric:'Россия',title:'Клуб хочет арендовать футболиста с опцией выкупа',lede:'Источник сообщает о переговорах.',added:new Date().toISOString()};
async function routes(page){await page.route('**/*',async route=>{
 const u=new URL(route.request().url());if(u.hostname!=='90plus.ru')return route.abort();
 if(u.pathname==='/articles.js')return route.fulfill({contentType:'text/javascript',body:'window.SITE={demo:false};window.ARTICLES='+JSON.stringify([article,transfer])+';'});
 const file=path.resolve(root,u.pathname.endsWith('/')?u.pathname.slice(1)+'index.html':u.pathname.slice(1));
 if(!file.startsWith(root)||!fs.existsSync(file)||fs.statSync(file).isDirectory())return route.fulfill({status:404,body:''});
 return route.fulfill({contentType:({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.png':'image/png','.svg':'image/svg+xml'})[path.extname(file)]||'application/octet-stream',body:fs.readFileSync(file)});
});}
const browser=await chromium.launch({headless:true});
try{for(const width of [375,1280]){
 const page=await browser.newPage({viewport:{width,height:950},serviceWorkers:'block'}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(8000);await routes(page);
 await page.goto('https://90plus.ru/?f90_test=1');await page.locator('[data-id="guide-market"] [data-open]').first().click();
 assert.equal(await page.locator('#sheet .article-guide a').count(),1);
 await page.locator('#sheet .article-guide a').click();await page.waitForURL('https://90plus.ru/guides/market-value-vs-transfer-fee.html');
 assert.match(await page.locator('h1').textContent(),/Рыночная стоимость/);assert.equal(await page.locator('html').evaluate(el=>el.scrollWidth>innerWidth),false);
 await page.locator('.section-nav a[href$="#example"]').click();assert.equal(new URL(page.url()).hash,'#example');assert.match(await page.locator('#example').textContent(),/Условный пример/);
 await page.goto('https://90plus.ru/guides/market-value-vs-transfer-fee.html?f90_test=1');await page.screenshot({path:path.join(out,'guide-'+width+'.png')});
 await page.goto('https://90plus.ru/teams/club-5.html?f90_test=1');await page.locator('#standing a[href="guides/how-to-read-rpl-table.html"]').click();await page.waitForURL('https://90plus.ru/guides/how-to-read-rpl-table.html');
 assert.match(await page.locator('h1').textContent(),/Как читать таблицу РПЛ/);assert.equal(await page.locator('.guide-comparison tbody tr').count(),7);
 assert.equal(await page.locator('html').evaluate(el=>el.scrollWidth>innerWidth),false);await page.locator('.section-nav a[href$="#goals"]').click();assert.equal(new URL(page.url()).hash,'#goals');
 await page.goto('https://90plus.ru/guides/how-to-read-rpl-table.html?f90_test=1');await page.screenshot({path:path.join(out,'standings-'+width+'.png')});
 await page.goto('https://90plus.ru/?f90_test=1');await page.locator('[data-id="guide-transfer"] [data-open]').first().click();
 assert.equal(await page.locator('#sheet .article-guide a').getAttribute('href'),'guides/transfer-status.html');
 await page.locator('#sheet .article-guide a').click();await page.waitForURL('https://90plus.ru/guides/transfer-status.html');
 assert.match(await page.locator('h1').textContent(),/Трансфер, аренда или слух/);assert.equal(await page.locator('.guide-comparison tbody tr').count(),5);
 assert.equal(await page.locator('html').evaluate(el=>el.scrollWidth>innerWidth),false);await page.locator('.section-nav a[href$="#loan"]').click();assert.equal(new URL(page.url()).hash,'#loan');
 await page.goto('https://90plus.ru/guides/transfer-status.html?f90_test=1');await page.screenshot({path:path.join(out,'transfer-'+width+'.png')});
 await page.goto('https://90plus.ru/teams/club-5.html?f90_test=1');await page.locator('#transfers a[href="guides/transfer-status.html"]').click();await page.waitForURL('https://90plus.ru/guides/transfer-status.html');
 assert.deepEqual(errors,[]);await page.close();console.log(width+'px: valuation, standings and transfer guides; article and club links; tables and anchors OK');
 }
 const page=await browser.newPage({javaScriptEnabled:false,viewport:{width:375,height:950}});await routes(page);await page.goto('https://90plus.ru/guides/market-value-vs-transfer-fee.html?f90_test=1');assert.equal(await page.locator('h1').count(),1);assert.equal(await page.locator('.guide-comparison tbody tr').count(),4);
 await page.goto('https://90plus.ru/guides/transfer-status.html?f90_test=1');assert.equal(await page.locator('h1').count(),1);assert.equal(await page.locator('.guide-comparison tbody tr').count(),5);assert.equal(await page.locator('#loan').count(),1);
 await page.close();console.log('Guide content available without JavaScript. Preview: '+out);
}finally{await browser.close();}
