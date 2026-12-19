// Intercepted local browser checks: no real visits, external media or analytics.
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';import {chromium} from 'playwright';
const root=fileURLToPath(new URL('../',import.meta.url)),out=path.join(os.tmpdir(),'f90-desktop-layout');fs.mkdirSync(out,{recursive:true});
const story={id:'layout-news',type:'news',cat:'Новости',rubric:'Россия',league:'РПЛ',title:'Московский футбольный клуб объявил о продлении контракта с полузащитником команды',lede:'Клуб сообщил о подписании нового соглашения с футболистом. Прежний контракт действовал до конца сезона; условия нового соглашения опубликованы в объявлении команды.',body:['Контроль переноса длинного текста: '+ 'длинноесловобезпробелов'.repeat(9)],added:new Date().toISOString()};
const stories=[story,{...story,id:'layout-match',type:'match',cat:'Матч',title:'Матч завершился со счётом 2:1',match:{home:'Длинное название хозяев',away:'Длинное название гостей',hs:2,as:1,min:'Завершён',hc:'#123456',ac:'#654321'}},
 {...story,id:'layout-transfer',type:'transfer',cat:'Трансфер',title:'Клуб объявил о переходе футболиста',transfer:{player:'Игрок с длинным именем',from:'Длинное название прежнего клуба',to:'Длинное название нового клуба',fee:'Условия не раскрыты'}},
 {...story,id:'layout-table',type:'table',title:'Положение команд в чемпионате',table:{rows:Array.from({length:16},(_,i)=>({team:'Команда '+(i+1),pts:40-i,gd:'+2',c:'#345678'}))}}];
async function routes(page){await page.route('**/*',async route=>{
 const u=new URL(route.request().url());if(u.hostname!=='90plus.ru')return route.abort();
 if(u.pathname==='/articles.js')return route.fulfill({contentType:'text/javascript',body:'window.SITE={demo:false};window.ARTICLES='+JSON.stringify(stories)+';'});
 const file=path.resolve(root,u.pathname.endsWith('/')?u.pathname.slice(1)+'index.html':u.pathname.slice(1));
 if(!file.startsWith(root)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404,body:''});
 return route.fulfill({contentType:({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.ico':'image/x-icon'})[path.extname(file)]||'application/octet-stream',body:fs.readFileSync(file)});
});}
const settle=page=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
async function emptyGeometry(page,label){
 await settle(page);
 const g=await page.evaluate(()=>{const head=document.querySelector('.top').getBoundingClientRect(),end=document.querySelector('.end'),h=end.querySelector('h2').getBoundingClientRect(),r=end.getBoundingClientRect();return {header:head.bottom,title:h.top,titleRight:h.right,cardRight:r.right,root:document.documentElement.scrollWidth,viewport:innerWidth,overflow:end.scrollWidth>end.clientWidth+1,links:end.querySelectorAll('.end__links a').length};});
 assert.ok(g.title>=g.header+8,label+' title overlaps toolbar: '+JSON.stringify(g));assert.ok(g.titleRight<=g.cardRight+1,label+' title escapes card');
 assert.equal(g.overflow,false,label+' horizontal empty-state overflow');assert.ok(g.root<=g.viewport+1,label+' page overflow');assert.equal(g.links,3);
}
const browser=await chromium.launch({headless:true});
try{
 for(const [width,height] of [[320,640],[375,667],[390,844],[768,1024],[1024,600],[1093,550],[1180,650],[1280,600],[1366,650],[1440,900],[1920,1080]]){
  const page=await browser.newPage({viewport:{width,height},serviceWorkers:'block'}),errors=[];page.setDefaultTimeout(8000);page.on('pageerror',e=>errors.push(e.message));await routes(page);
  await page.addInitScript(()=>localStorage.setItem('f90-feed-view','cards'));
  await page.goto('https://90plus.ru/?f90_test=1');await page.evaluate(()=>document.fonts.ready);
  await page.locator('[data-section="Все"]').click();await settle(page);
  const content=await page.locator('[data-id="layout-news"] .card__text').evaluate(el=>{const r=el.getBoundingClientRect(),card=el.closest('.card').getBoundingClientRect(),header=document.querySelector('.top').getBoundingClientRect();return {top:r.top,header:header.bottom,bottom:r.bottom,cardBottom:card.bottom,overflow:el.scrollWidth>el.clientWidth+1};});
  assert.ok(content.top>=content.header,width+'px story overlaps toolbar: '+JSON.stringify(content));assert.ok(content.bottom<=content.cardBottom+1,width+'px story escapes card');assert.equal(content.overflow,false,width+'px text overflow');
  for(const id of ['layout-match','layout-transfer','layout-table']){
   const card=page.locator('[data-id="'+id+'"]');await card.scrollIntoViewIfNeeded();await settle(page);
   const g=await card.locator('.card__text').evaluate(el=>({overflow:el.scrollWidth>el.clientWidth+1,top:el.getBoundingClientRect().top,header:document.querySelector('.top').getBoundingClientRect().bottom}));
   assert.equal(g.overflow,false,width+'px '+id+' horizontal overflow');assert.ok(g.top>=g.header,width+'px '+id+' overlaps toolbar');
  }
  await page.locator('[data-id="layout-news"]').scrollIntoViewIfNeeded();await settle(page);
  assert.equal(await page.locator('#side-r').count(),0);
  if(width>=1180){const g=await page.evaluate(()=>{const rect=s=>document.querySelector(s).getBoundingClientRect();return {left:rect('#side-l').left,leftEnd:rect('#side-l').right,feedStart:rect('#feed').left,feedEnd:rect('#feed').right,feedBottom:rect('#feed').bottom,rightStart:rect('#prev').left,rightEnd:rect('#next').right,footerTop:rect('.site-footer').top,width:innerWidth};});assert.ok(g.left>=0&&g.rightEnd<=g.width&&g.leftEnd<g.feedStart&&g.feedEnd<g.rightStart,JSON.stringify(g));assert.ok(g.feedBottom<=g.footerTop+1,JSON.stringify(g));assert.equal(await page.locator('.site-footer a').count(),4);}
  if(width===1366||width===375)await page.screenshot({path:path.join(out,'feed-'+width+'.png')});
  await page.locator('[data-id="layout-news"] [data-open]').first().click();await settle(page);
  await page.locator('#sheet').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
  const modal=await page.locator('#sheet').evaluate(el=>{const inner=el.querySelector('.sheet__inner'),title=el.querySelector('h2').getBoundingClientRect(),close=el.querySelector('.sheet__close').getBoundingClientRect();return {overflow:inner.scrollWidth>inner.clientWidth+1,titleTop:title.top,closeBottom:close.bottom,width:el.getBoundingClientRect().width};});
  assert.equal(modal.overflow,false,width+'px modal overflow');assert.ok(modal.titleTop>=modal.closeBottom,width+'px modal title overlaps close control');if(width>=1180)assert.ok(modal.width>=650);
  if(width===1366)await page.screenshot({path:path.join(out,'article-1366.png')});
  await page.locator('.sheet__inner').evaluate(el=>el.scrollTop=el.scrollHeight);
  const close=await page.locator('#sheet-close').boundingBox();assert.ok(close.y>=0&&close.y+close.height<=height,width+'px close control scrolls out of view');
  await page.locator('#sheet-close').click();
  for(const section of ['Главное','Видео','Мои клубы']){
   await page.locator('[data-section="'+section+'"]').click();
   if(section==='Главное')assert.ok(await page.locator('article.card').count()>0,'Main should fall back to published news');
   else{assert.equal(await page.locator('article.card').count(),0);await emptyGeometry(page,width+'px '+section);}
   if(width===1366||width===375)await page.screenshot({path:path.join(out,({Главное:'highlights',Видео:'video','Мои клубы':'clubs'})[section]+'-'+width+'.png')});
  }
  await page.locator('.end [data-clubs]').click();assert.equal(await page.locator('#clubs-dialog').evaluate(el=>el.open),true);await page.locator('#clubs-done').click();
  const mobile=await page.locator('html').evaluate(el=>el.classList.contains('is-mobile'));
  await page.locator(mobile?'#mobile-tools-button':'#search-button').click();
  await page.selectOption('#tournament-filter','Россия');if(mobile)await page.locator('#mobile-tools-done').click();await emptyGeometry(page,width+'px tournament controls');
  await page.locator('[data-section="Видео"]').click();await page.locator('.end [data-reset-feed]').click();assert.equal(await page.locator('article.card').count(),stories.length);
  await page.locator('#feed').evaluate(el=>el.scrollTop=el.scrollHeight);await emptyGeometry(page,width+'px populated feed end');
  assert.deepEqual(errors,[]);await page.close();console.log(width+'×'+height+': cards, tabs, empty states, search, tournament toolbar, club selection and article layout OK');
 }
 for(const width of [320,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900},javaScriptEnabled:false});await routes(page);
  for(const route of ['teams/club-5.html','news/','sections/england.html','guides/transfer-status.html']){await page.goto('https://90plus.ru/'+route+'?f90_test=1');assert.equal(await page.locator('html').evaluate(el=>el.scrollWidth>innerWidth+1),false,width+'px '+route);}
  await page.close();
 }
 console.log('Preview: '+out);
}finally{await browser.close();}
