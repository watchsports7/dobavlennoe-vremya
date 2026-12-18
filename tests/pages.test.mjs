import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {articlePage,buildPages} from '../auto/build-pages.mjs';
import {updateArchive} from '../auto/article-archive.mjs';
import {load} from 'cheerio';
test('Article HTML escapes text, has its own canonical and does not invent dates',()=>{
 const html=articlePage({id:'test-news',title:'Тест </script><img>',lede:'Анонс "новости"',body:['Подробности.'],src:{name:'Источник',url:'javascript:alert(1)'}});
 assert.ok(html.includes('news/test-news.html'));
 assert.ok(html.includes('&lt;/script&gt;'));
 assert.ok(!html.includes('javascript:'));
 const json=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
 assert.equal(json.headline,'Тест </script><img>');assert.equal(json.datePublished,undefined);
 assert.throws(()=>articlePage({id:'../../outside'}),/ID/);
});

test('A merged duplicate keeps its old page while pointing readers and search to the complete version',()=>{
 const html=articlePage({id:'old',supersededBy:'complete',title:'Событие',lede:'Кратко',body:[]});
 assert.ok(html.includes('rel="canonical" href="https://90plus.ru/news/complete.html"'));
 assert.ok(html.includes('уточнённая публикация'));
 const schema=JSON.parse(articlePage({id:'updated',title:'Факт',author:'Редактор',rubric:'Россия',added:'2026-12-15T10:00:00Z',modified:'2026-12-16T10:00:00Z',body:[]}).match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
 assert.equal(schema.author.name,'Редактор');assert.equal(schema.dateModified,'2026-12-16T10:00:00.000Z');assert.ok(schema.publisher.logo.url.endsWith('.png'));
});
test('Archive survives feed rotation; explicit editorial deletion removes the page',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-pages-'));
 try{
  fs.writeFileSync(path.join(root,'articles.js'),'window.ARTICLES=[{id:"a1",title:"Новость",lede:"Факт",body:["Факт"]}];');
  assert.equal(buildPages(root),1);
  assert.ok(fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').includes('/news/novost.html'));
  fs.writeFileSync(path.join(root,'news','manual.html'),'Preserve this file');
  fs.writeFileSync(path.join(root,'articles.js'),'window.ARTICLES=[];');buildPages(root);
  assert.equal(fs.existsSync(path.join(root,'news','a1.html')),true);
  assert.ok(fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').includes('/news/novost.html'));
  updateArchive(root,[],{remove:['a1']});buildPages(root);
  assert.equal(fs.existsSync(path.join(root,'news','a1.html')),false);
  assert.equal(fs.readFileSync(path.join(root,'news','manual.html'),'utf8'),'Preserve this file');
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});

 test('Archive pages are paginated, canonical and linked from the sitemap',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-archive-pages-'));
 try{
 const all=Array.from({length:65},(_,i)=>({id:'a'+i,title:'News '+i,body:[],added:new Date(1700000000000+i*1000).toISOString()}));
 fs.writeFileSync(path.join(root,'articles.js'),'window.ARTICLES='+JSON.stringify(all)+';');buildPages(root);
 const second=fs.readFileSync(path.join(root,'news','page-2.html'),'utf8');
 assert.ok(second.includes('canonical" href="https://90plus.ru/news/page-2.html'));
 assert.ok(second.includes('news/page-3.html'));assert.ok(second.includes('Страница 2 из 3'));
 const $=load(second),expected=all.slice().reverse().slice(30,60);
 assert.equal($('.news-list article').length,30);
 assert.deepEqual($('.news-list h2').map((_,el)=>$(el).text()).get(),expected.map(a=>a.title));
 assert.deepEqual($('.news-list time').map((_,el)=>$(el).attr('datetime')).get(),expected.map(a=>a.added));
 assert.equal($('.archive-pages').length,2);assert.equal($('.archive-pages a[rel=prev]').first().attr('href'),'news/');assert.equal($('.archive-rubrics a[aria-current=page]').text(),'Все новости');
 fs.writeFileSync(path.join(root,'articles.js'),'window.ARTICLES=[];');assert.equal(buildPages(root),65);
 assert.ok(fs.existsSync(path.join(root,'news','a0.html')));
 }finally{fs.rmSync(root,{recursive:true,force:true});}
 });
