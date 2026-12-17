import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import {load} from 'cheerio';
import {prepareArticleUrls} from '../auto/article-urls.mjs';
import {buildPages} from '../auto/build-pages.mjs';
const title='Глушенков стал пятым самым дорогим российским футболистом';
const expected='glushenkov-stal-pyatym-samym-dorogim-rossiyskim-futbolistom';
const temp=()=>fs.mkdtempSync(path.join(os.tmpdir(),'f90-urls-'));
test('Russian headlines produce safe word-based addresses without exposing IDs',()=>{
 const {slug}=globalThis.F90ArticleURL;
 assert.equal(slug(title),expected);
 assert.equal(slug('«Хёйсен»: 2:1 — новый контракт!'),'khyoysen-2-1-novyy-kontrakt');
 assert.equal(slug('⚽️'), 'novost');
 assert.match(slug('Очень длинный заголовок '.repeat(30)),/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
 assert.ok(slug('Очень длинный заголовок '.repeat(30)).length<=150);
});
test('Published URLs survive title edits, collisions, feed rotation and deletion',()=>{
 const root=temp();try{
  let items=prepareArticleUrls(root,[{id:'a',title},{id:'b',title},{id:'c',title:'index'},{id:'d',title:'page 2'}]);
  assert.equal(items[0].slug,expected);assert.equal(items[1].slug,expected+'-2');
  assert.equal(items[2].slug,'index-2');assert.equal(items[3].slug,'page-2-2');
  items=prepareArticleUrls(root,[{id:'a',title:'Редактор полностью изменил заголовок'},{id:'new',title}]);
  assert.equal(items[0].slug,expected);assert.equal(items[1].slug,expected+'-3');
  const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'article-links.js'),'utf8'),ctx);
  assert.equal(ctx.window.F90ArticleSlugs.a,expected);assert.equal(ctx.window.F90ArticleSlugs.b,undefined);
  assert.equal(JSON.parse(fs.readFileSync(path.join(root,'auto/article-urls.json'),'utf8')).b,expected+'-2');
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
test('Static pages, share paths, canonical, schema, archives and sitemap agree; old URLs keep working',()=>{
 const root=temp();try{
  const a={id:'aqv7w1s-u6ix',title,lede:'Стоимость футболиста выросла.',body:[],rubric:'Россия',cat:'Новости',added:'2026-12-17T04:00:00Z'};
  const old={...a,id:'old-copy',title:'Предыдущий заголовок',supersededBy:a.id};
  fs.writeFileSync(path.join(root,'articles.js'),'window.ARTICLES='+JSON.stringify([a,old])+';');buildPages(root);
  const url='https://90plus.ru/news/'+expected+'.html';
  const article=load(fs.readFileSync(path.join(root,'news',expected+'.html'),'utf8'));
  assert.equal(article('h1').text(),title);assert.equal(article('link[rel=canonical]').attr('href'),url);
  assert.equal(article('meta[property="og:url"]').attr('content'),url);
  assert.equal(JSON.parse(article('script[type="application/ld+json"]').text()).mainEntityOfPage,url);
  assert.equal(article('meta[http-equiv=refresh]').length,0);
  for(const id of [a.id,old.id]){
   const alias=load(fs.readFileSync(path.join(root,'news',id+'.html'),'utf8'));
   assert.equal(alias('meta[http-equiv=refresh]').attr('content'),'0;url='+url);
   assert.equal(alias('link[rel=canonical]').attr('href'),url);
  }
  const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');assert.ok(sitemap.includes(url));assert.ok(!sitemap.includes('/news/'+a.id+'.html'));assert.ok(!sitemap.includes('predydushchiy-zagolovok.html'));
  for(const file of ['news/index.html','sections/russia.html','digest/2026-12-17.html'])assert.ok(fs.readFileSync(path.join(root,file),'utf8').includes('href="news/'+expected+'.html"'));
  const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'article-links.js'),'utf8'),ctx);vm.runInNewContext(fs.readFileSync(new URL('../article-url.js',import.meta.url),'utf8'),ctx);
  assert.equal(ctx.window.F90ArticleURL.path(a.id),'news/'+expected+'.html');
  fs.writeFileSync(path.join(root,'articles.js'),'window.ARTICLES=[];');buildPages(root);
  assert.ok(fs.existsSync(path.join(root,'news',expected+'.html')));
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
