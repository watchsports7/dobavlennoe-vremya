import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {load} from 'cheerio';
import {buildPages} from '../auto/build-pages.mjs';
import {articleClubLinks,clubByTeam,russianClubNav} from '../auto/club-links.mjs';
const clubs=[
 {id:'club-1',name:'Динамо',rubric:'Россия',aliases:['динамо москва','московское динамо']},
 {id:'club-14',name:'Динамо Махачкала',rubric:'Россия',aliases:['динамо махачкала']},
 {id:'club-5',name:'ЦСКА',rubric:'Россия',aliases:['цска']},
 {id:'club-2',name:'Зенит',rubric:'Россия',aliases:['зенит']}
];
test('Club topic links follow current subjects, distinguish Dynamo clubs and escape navigation labels',()=>{
 const a={title:'ЦСКА продлил контракт',lede:'Клуб объявил о новом соглашении.',body:['Ранее игрок выступал за Зенит.'],background:['Играл за московское Динамо.']};
 const $=load(articleClubLinks(a,clubs));
 assert.equal($('a').length,1);assert.equal($('a').attr('href'),'teams/club-5.html');
 assert.equal(clubByTeam('Динамо Москва',clubs).id,'club-1');
 assert.equal(clubByTeam('Динамо Махачкала',clubs).id,'club-14');
 assert.equal(clubByTeam('Неизвестная команда',clubs),undefined);
 const nav=load(russianClubNav([...clubs,{id:'unsafe/../../',name:'Плохой путь',rubric:'Россия'},{id:'club-x',name:'<img src=x>',rubric:'Россия'},{id:'club-england',name:'Иностранный клуб',rubric:'Англия'}]));
 assert.equal(nav('img').length,0);assert.equal(nav('a[href="teams/club-x.html"]').text(),'<img src=x>');
 assert.ok(!nav.text().includes('Плохой путь'));assert.ok(!nav.text().includes('Иностранный клуб'));
});
test('Built archives, Russian section and club tables connect through real existing club URLs',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-club-links-'));
 try{
  fs.writeFileSync(path.join(root,'clubs.js'),'window.CLUBS='+JSON.stringify(clubs)+';');
  fs.writeFileSync(path.join(root,'tables.js'),'window.TABLES='+JSON.stringify({'Россия':{table:[{team:'ЦСКА',n:1,p:17,pts:36,gd:12},{team:'Зенит',n:2,p:17,pts:35,gd:10}]}})+';');
  const articles=Array.from({length:31},(_,i)=>({id:'a'+i,title:'ЦСКА объявил новость '+i,lede:'Футбольный клуб подтвердил событие.',type:'news',rubric:'Россия',cat:'Новости',added:'2026-12-17T10:00:00Z'}));
  fs.writeFileSync(path.join(root,'articles.js'),'window.ARTICLES='+JSON.stringify(articles)+';');buildPages(root);
  const read=f=>load(fs.readFileSync(path.join(root,f),'utf8'));
  for(const f of ['news/index.html','news/page-2.html','sections/russia.html','sections/russia-2.html']){
   const $=read(f);assert.ok($('.news-list .archive-clubs a[href="teams/club-5.html"]').length,f);
   for(const a of $('a[href^="teams/club-"]').toArray())assert.ok(fs.existsSync(path.join(root,$(a).attr('href'))));
  }
  assert.equal(read('sections/russia.html')('.rpl-club-links a').length,4);
  assert.equal(read('sections/russia-2.html')('.rpl-club-links').length,0);
  assert.equal(read('sections/england.html')('.rpl-club-links').length,0);
  const table=read('teams/club-5.html');
  assert.equal(table('#standing .is-current a').length,0);
  assert.equal(table('#standing a[href="teams/club-2.html"]').text(),'Зенит');
  assert.equal(table('#standing a[href="teams/club-5.html"]').length,0);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
