import test from 'node:test';import assert from 'node:assert/strict';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {load} from 'cheerio';
import {buildSections,articleBreadcrumb,SECTIONS} from '../auto/section-pages.mjs';
import {sectionTopics} from '../auto/section-topics.mjs';
import {buildPages} from '../auto/build-pages.mjs';
const item=(id,rubric='Россия')=>({id,title:'Новость '+id,lede:'Подтверждённое событие.',type:'news',cat:'Новости',rubric,body:[],added:'2026-12-16T12:00:00Z'});
test('Section archives have crawlable pagination, their own canonical URLs, and exclude superseded and unavailable videos',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-sections-'));
 try{
  const articles=[...Array.from({length:5},(_,i)=>item('r'+i)),item('english','Англия'),{...item('retired'),supersededBy:'r0'},{...item('broken-video'),type:'telegram',tg:'test/1'},{...item('working-video'),type:'telegram',clip:'assets/video/telegram-test-2.mp4'}];
  const urls=buildSections(root,articles,{pageSize:2}),first=load(fs.readFileSync(path.join(root,'sections/russia.html'),'utf8')),second=load(fs.readFileSync(path.join(root,'sections/russia-2.html'),'utf8'));
  assert.equal(first('link[rel=canonical]').attr('href'),'https://90plus.ru/sections/russia.html');
  assert.equal(second('link[rel=canonical]').attr('href'),'https://90plus.ru/sections/russia-2.html');assert.match(second('title').text(),/страница 2/);
  assert.equal(second('a[rel=prev]').attr('href'),'sections/russia.html');assert.equal(second('a[rel=next]').attr('href'),'sections/russia-3.html');
  assert.equal(first('[aria-current=page]').text(),'Россия');assert.equal(first('.news-list article').length,2);
  const all=Array.from({length:3},(_,i)=>fs.readFileSync(path.join(root,'sections/russia'+(i?'-'+(i+1):'')+'.html'),'utf8')).join('');
  assert.ok(!all.includes('news/retired.html'));assert.ok(!all.includes('news/broken-video.html'));assert.ok(!all.includes('news/english.html'));assert.ok(all.includes('news/working-video.html'));
  assert.ok(urls.includes('https://90plus.ru/sections/russia-3.html'));assert.ok(!urls.includes('https://90plus.ru/sections/conference-league.html'));
  const empty=load(fs.readFileSync(path.join(root,'sections/conference-league.html'),'utf8'));assert.equal(empty('meta[name=robots]').attr('content'),'noindex, follow');assert.match(empty('main').text(),/Пока нет опубликованных/);
  fs.writeFileSync(path.join(root,'sections/manual.html'),'Preserve manual page');buildSections(root,[item('only')],{pageSize:2});
  assert.ok(!fs.existsSync(path.join(root,'sections/russia-2.html')));assert.ok(!fs.existsSync(path.join(root,'sections/russia-3.html')));assert.equal(fs.readFileSync(path.join(root,'sections/manual.html'),'utf8'),'Preserve manual page');
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});

test('Section topics find recent stories beyond page one, keep rumor labels and stay within their own country',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-section-topics-'));
 try{
  const articles=[item('new1'),item('new2'),{...item('old-rumor'),cat:'Слух',added:'2026-12-15T12:00:00Z'},
   {...item('injury'),type:'injury'}, {...item('match'),type:'match'},
   {...item('english-transfer','Англия'),type:'transfer'},
   {...item('review'),cat:'Слух',publicationStatus:'review'},
   {...item('duplicate'),cat:'Слух',supersededBy:'old-rumor'},
   {...item('video'),type:'video',cat:'Трансфер'}];
  buildSections(root,articles,{pageSize:2});
  const $=load(fs.readFileSync(path.join(root,'sections/russia.html'),'utf8'));
  assert.equal($('.news-list article').length,2);
  assert.equal($('#transfers .club-topic-links a').length,1);
  assert.equal($('#transfers .club-topic-links a').attr('href'),'news/old-rumor.html');
  assert.match($('#transfers .meta').text(),/Слух.*15 декабря 2026/);
  assert.ok(!$('.section-topic').text().includes('english-transfer'));
  assert.ok(!$('.section-topic').text().includes('review'));
  assert.equal($('#transfers a[href="guides/transfer-status.html"]').length,1);
  for(const link of $('nav[aria-label="Темы раздела"] a').toArray()){
   const url=new URL($(link).attr('href'),'https://90plus.ru/');
   assert.equal(url.pathname,'/sections/russia.html');assert.equal($(url.hash).length,1);
  }
  const older=load(fs.readFileSync(path.join(root,'sections/russia-2.html'),'utf8'));
  assert.equal(older('.section-topic,nav[aria-label="Темы раздела"]').length,0);
  assert.match(older('h1').text(),/страница 2/);
  assert.equal(older('.breadcrumbs a').last().attr('href'),'sections/russia.html');
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});

test('Topic collections are bounded, newest first and never infer event types from historical background',()=>{
 const articles=Array.from({length:6},(_,i)=>({...item('t'+i),type:'transfer',added:'2026-12-'+String(10+i)+'T12:00:00Z'}));
 const before=articles.map(a=>a.id);
 const groups=sectionTopics([...articles,{...item('history'),body:['Футболист получил травму и сменил клуб.']},{...item('video'),type:'telegram',cat:'Трансфер',clip:'assets/video/telegram-test-2.mp4'}]);
 assert.deepEqual(groups.map(g=>g.id),['transfers']);assert.deepEqual(groups[0].items.map(a=>a.id),['t5','t4','t3']);
 assert.deepEqual(articles.map(a=>a.id),before);
});

test('Structured section lists match the visible archive page, escape headlines and have no made-up dates',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-section-schema-'));
 try{
  const articles=[{...item('hostile'),title:'Тест </script><script>alert(1)</script>',cat:'Слух'},item('second'),item('third')];
  buildSections(root,articles,{pageSize:2});
  for(const file of ['russia.html','russia-2.html']){
   const $=load(fs.readFileSync(path.join(root,'sections',file),'utf8')),json=$('script[type="application/ld+json"]').text(),graph=JSON.parse(json)['@graph'];
   assert.ok(!json.includes('<'));assert.equal($('script').length,3);
   const page=graph.find(g=>g['@type']==='CollectionPage'),crumb=graph.find(g=>g['@type']==='BreadcrumbList');
   assert.equal(page.url,$('link[rel=canonical]').attr('href'));assert.ok(!page.dateModified&&!page.datePublished);
   assert.equal(page.mainEntity.numberOfItems,$('.news-list article').length);
   assert.deepEqual(page.mainEntity.itemListElement.map(x=>x.url),$('.news-list h2 a').map((_,a)=>new URL($(a).attr('href'),'https://90plus.ru/').href).get());
   assert.equal(crumb.itemListElement.at(-1).item,page.url);
  }
  const empty=load(fs.readFileSync(path.join(root,'sections/germany.html'),'utf8'));
  assert.equal(empty('.section-topic,nav[aria-label="Темы раздела"]').length,0);
  assert.equal(JSON.parse(empty('script[type="application/ld+json"]').text())['@graph'][0].mainEntity.numberOfItems,0);
  assert.equal(new Set(SECTIONS.map(s=>s.description)).size,SECTIONS.length);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
test('New and archived articles remain linked through section navigation and sitemap; hostile text is escaped',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-section-links-'));
 try{
  const first={...item('old'),title:'Заголовок <img src=x onerror=alert(1)>',lede:'Описание "новости"'};
  fs.writeFileSync(path.join(root,'articles.js'),'window.ARTICLES='+JSON.stringify([first])+';');buildPages(root);
  const html=load(fs.readFileSync(path.join(root,'sections/russia.html'),'utf8'));assert.equal(html('img').length,0);assert.equal(html('.news-list h2').text(),first.title);assert.ok(html('script[src="analytics.js?v=1"]').length);
  const article=load(fs.readFileSync(path.join(root,'news/old.html'),'utf8'));assert.equal(article('.breadcrumbs a').last().attr('href'),'sections/russia.html');
  fs.writeFileSync(path.join(root,'articles.js'),'window.ARTICLES='+JSON.stringify([item('new','Англия')])+';');buildPages(root);
  const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');assert.ok(sitemap.includes('https://90plus.ru/sections/england.html'));assert.ok(sitemap.includes('https://90plus.ru/sections/russia.html'));assert.ok(!sitemap.includes('https://90plus.ru/sections/conference-league.html'));
  assert.ok(fs.readFileSync(path.join(root,'sections/russia.html'),'utf8').includes('news/'+JSON.parse(fs.readFileSync(path.join(root,'auto/article-urls.json'),'utf8')).old+'.html'));assert.ok(fs.readFileSync(path.join(root,'sections/england.html'),'utf8').includes('news/novost-new.html'));
  const archive=load(fs.readFileSync(path.join(root,'news/index.html'),'utf8'));assert.ok(archive('a[href="sections/russia.html"]').length);
  assert.ok(!articleBreadcrumb({rubric:'<unsafe>'}).includes('<unsafe>'));assert.throws(()=>buildSections(root,[],{pageSize:0}),/размер/);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
