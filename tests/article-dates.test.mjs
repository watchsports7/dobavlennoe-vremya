import test from 'node:test';import assert from 'node:assert/strict';
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';
import {stampArticleChanges,articleLastmod} from '../auto/article-dates.mjs';
import {buildPages} from '../auto/build-pages.mjs';
const now=new Date('2026-12-17T12:00:00Z'),article={id:'one',title:'Проверенная новость',lede:'Главный факт.',body:[],background:[],added:'2026-12-15T10:00:00Z'};
test('Only actual article changes update modified; ordering and editorial bookkeeping do not refresh old news',()=>{
 const old={...article,modified:'2026-12-16T11:00:00Z'},same={...old,editorialReviewed:{at:now.toISOString()},featured:true,modified:now.toISOString()},changed={...old,body:['Новая подтверждённая подробность.']},fresh={...article,id:'new'};
 stampArticleChanges([same,changed,fresh],[old],now);
 assert.equal(same.modified,old.modified);assert.equal(changed.modified,now.toISOString());assert.equal(changed.added,article.added);assert.equal(fresh.modified,undefined);
 const bogus={...article,modified:now.toISOString()};stampArticleChanges([bogus],[article],now);assert.equal(bogus.modified,undefined);
 assert.equal(articleLastmod(changed,+now),now.toISOString());
 assert.equal(articleLastmod({...article,modified:'2099-01-01'},+now),'2026-12-15T10:00:00.000Z');
 assert.equal(articleLastmod({modified:'bad'},+now),null);
});
test('Sitemap dates remain stable across rebuilds and belong only to public canonical stories with known dates',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-sitemap-dates-'));
 try{
  fs.writeFileSync(path.join(root,'articles.js'),'window.ARTICLES='+JSON.stringify([article,{...article,id:'undated',title:'Без даты',added:undefined},{...article,id:'held',publicationStatus:'review'},{...article,id:'old',supersededBy:article.id}])+';');
  buildPages(root);const first=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');buildPages(root);assert.equal(fs.readFileSync(path.join(root,'sitemap.xml'),'utf8'),first);
  assert.ok(first.includes('<lastmod>2026-12-15T10:00:00.000Z</lastmod>'));assert.equal((first.match(/<lastmod>/g)||[]).length,1);assert.ok(!first.includes('news/held.html'));
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
