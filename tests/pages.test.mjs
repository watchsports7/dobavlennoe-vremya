import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {articlePage,buildPages} from '../auto/build-pages.mjs';
test('Article HTML escapes text, has its own canonical and does not invent dates',()=>{
 const html=articlePage({id:'test-news',title:'Тест </script><img>',lede:'Анонс "новости"',body:['Подробности.'],src:{name:'Источник',url:'javascript:alert(1)'}});
 assert.ok(html.includes('news/test-news.html'));
 assert.ok(html.includes('&lt;/script&gt;'));
 assert.ok(!html.includes('javascript:'));
 const json=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
 assert.equal(json.headline,'Тест </script><img>');assert.equal(json.datePublished,undefined);
 assert.throws(()=>articlePage({id:'../../outside'}),/ID/);
});
test('Pages and sitemap follow the feed; deleted generated pages are removed safely',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-pages-'));
 try{
  fs.writeFileSync(path.join(root,'articles.js'),'window.ARTICLES=[{id:"a1",title:"Новость",lede:"Факт",body:["Факт"]}];');
  assert.equal(buildPages(root),1);
  assert.ok(fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').includes('/news/a1.html'));
  fs.writeFileSync(path.join(root,'news','manual.html'),'Preserve this file');
  fs.writeFileSync(path.join(root,'articles.js'),'window.ARTICLES=[];');buildPages(root);
  assert.equal(fs.existsSync(path.join(root,'news','a1.html')),false);
  assert.equal(fs.readFileSync(path.join(root,'news','manual.html'),'utf8'),'Preserve this file');
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
