import test from 'node:test';import assert from 'node:assert/strict';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {load} from 'cheerio';
import {buildSections,articleBreadcrumb} from '../auto/section-pages.mjs';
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
