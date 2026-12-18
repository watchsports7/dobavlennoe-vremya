// Local HTML only: every request is intercepted; analytics and remote assets are blocked.
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';import {chromium} from 'playwright';
const root=fileURLToPath(new URL('../',import.meta.url)),out=path.join(os.tmpdir(),'f90-section-topics');fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});
try{
 for(const width of [375,1280]){
  const page=await browser.newPage({viewport:{width,height:950},javaScriptEnabled:false,serviceWorkers:'block'});
  await page.route('**/*',async route=>{
   const u=new URL(route.request().url());if(u.hostname!=='90plus.ru'||u.pathname.endsWith('.js'))return route.abort();
   const file=path.resolve(root,u.pathname.endsWith('/')?u.pathname.slice(1)+'index.html':u.pathname.slice(1));
   if(!file.startsWith(root)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404,body:''});
   const type={'.html':'text/html; charset=utf-8','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml'}[path.extname(file)]||'application/octet-stream';
   return route.fulfill({contentType:type,body:fs.readFileSync(file)});
  });
  for(const id of ['russia','england','spain','france','germany','champions-league','europa-league','conference-league']){
   await page.goto('https://90plus.ru/sections/'+id+'.html?f90_test=1');
   assert.equal(await page.locator('h1').count(),1);
   assert.equal(await page.locator('html').evaluate(el=>el.scrollWidth>innerWidth),false,id+' '+width);
   const links=page.locator('nav[aria-label="Темы раздела"] a'),count=await links.count();
   for(let i=0;i<count;i++){
    await links.nth(i).click();const u=new URL(page.url());assert.equal(u.pathname,'/sections/'+id+'.html');
    assert.equal(await page.locator(u.hash).count(),1);assert.equal(await page.locator(u.hash).isVisible(),true);
   }
   if(id==='england'){
    await page.locator('a[href="sections/england.html#transfers"]').click();
    await page.screenshot({path:path.join(out,'england-transfers-'+width+'.png')});
    const story=page.locator('#transfers .club-topic-links a').first(),href=await story.getAttribute('href');
    await story.click();assert.equal(new URL(page.url()).pathname,'/'+href);assert.equal(await page.locator('h1').count(),1);
   }
  }
  await page.close();console.log(width+'px: all 8 section pages, topic anchors and story links work without JavaScript');
 }
 console.log('Preview: '+out);
}finally{await browser.close();}
