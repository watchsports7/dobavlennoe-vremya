import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {load} from 'cheerio';
import {clubPage,buildClubPages,readRussianClubs} from '../auto/club-pages.mjs';
import {clubPageData} from '../auto/club-content.mjs';
const club={id:'club-5',name:'ЦСКА',aliases:['цска'],rubric:'Россия'};
const now=Date.parse('2026-12-17T10:00:00Z');
const league={table:[{team:'ЦСКА',n:5,pts:26,p:17,gd:1}],calendar:[
 {h:'ЦСКА',a:'Спартак',t:'2027-03-01T10:00:00Z'},
 {h:'Ростов',a:'ЦСКА',t:'2027-02-27T12:15:00Z'},
 {h:'ЦСКА',a:'Старый соперник',t:'2026-01-01T10:00:00Z'},
 {h:'ЦСКА',a:'Без даты',t:'неизвестно'}
],results:[{name:'17 тур',games:[
 {h:'ЦСКА',a:'Рубин',hs:1,as:0,t:'2026-12-01T10:00:00Z'},
 {h:'Балтика',a:'ЦСКА',hs:2,as:3,t:'2026-12-10T10:00:00Z'},
 {h:'ЦСКА',a:'Будущий результат',hs:4,as:1,t:'2027-03-01T10:00:00Z'},
 {h:'ЦСКА',a:'Нет счёта',hs:null,as:null,t:'2026-12-11T10:00:00Z'}
]}]};
test('Club search answers use the nearest future RPL fixture and latest completed score',()=>{
 const $=load(clubPage(club,[],league,now));
 const answers=$('.club-answers').text();
 assert.match(answers,/Ростов — ЦСКА/);assert.match(answers,/15:15/);
 assert.match(answers,/Балтика 2:3 ЦСКА/);assert.equal($('#standing .is-current td').first().text(),'5');
 assert.match($('main').text(),/относятся к РПЛ/);
 for(const absent of ['Старый соперник','Без даты','Будущий результат','Нет счёта'])assert.ok(!$('main').text().includes(absent));
 assert.match($('title').text(),/ФК ЦСКА.*РПЛ/);
 assert.equal($('link[rel=canonical]').attr('href'),'https://90plus.ru/teams/club-5.html');
});
test('Club section navigation stays on its own page despite the parent base URL',()=>{
 const stories=[{id:'a1',title:'ЦСКА подписал игрока',lede:'Подробности',type:'transfer',cat:'Трансфер',added:'2026-12-16T08:00:00Z'}];
 const $=load(clubPage(club,stories,league,now));
 for(const a of $('.club-section-nav a,.club-answer').toArray()){
  const u=new URL($(a).attr('href'),'https://90plus.ru/');
  assert.equal(u.pathname,'/teams/club-5.html');assert.equal($(u.hash).length,1);
 }
 assert.equal($('#transfers article').length,0);assert.equal($('#transfers .club-topic-links a').length,1);
 assert.equal($('#transfers a[href="guides/transfer-status.html"]').length,1);
 assert.equal($('[href$="#injuries"],[href$="#videos"]').length,0);
});
test('Club collections exclude review, superseded and unplayable video items',()=>{
 const articles=[
  {id:'held',title:'ЦСКА',publicationStatus:'review'},
  {id:'old',title:'ЦСКА',supersededBy:'new'},
  {id:'clip',title:'ЦСКА',type:'telegram',videoUnavailable:true},
  {id:'new',title:'ЦСКА выиграл',added:'2026-12-16T09:00:00Z'}
 ];
 assert.deepEqual(clubPageData(club,articles,{},now).news.map(a=>a.id),['new']);
 assert.equal(clubPageData(club,articles,{},now).videos.length,0);
});
test('Club structured data is valid, escaped and does not invent modification dates',()=>{
 const malicious={id:'club-test',name:'Клуб </script><script>test</script>'};
 const html=clubPage(malicious,[],{},now),$=load(html);
 const json=$('script[type="application/ld+json"]').text(),data=JSON.parse(json)['@graph'];
 assert.ok(!json.includes('<'));assert.equal(data[0].name,'ФК '+malicious.name);
 assert.equal(data[1].about['@id'],data[0]['@id']);assert.ok(!data[1].dateModified);
 const dated=load(clubPage(club,[{id:'a',title:'ЦСКА',added:'2026-12-15T00:00:00Z',modified:'2026-12-16T10:00:00Z'}],{},now));
 assert.equal(JSON.parse(dated('script[type="application/ld+json"]').text())['@graph'][1].dateModified,'2026-12-16T10:00:00.000Z');
});
test('Truly empty club pages are excluded from the sitemap list and keep their useful directory link',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-club-search-'));
 try{
  const urls=buildClubPages(root,[],[club]);
  assert.deepEqual(urls,['https://90plus.ru/teams/']);
  const $=load(fs.readFileSync(path.join(root,'teams/club-5.html'),'utf8'));
  assert.equal($('meta[name=robots]').attr('content'),'noindex, follow');
  assert.equal($('.club-answers,.club-section-nav').length,0);
  assert.ok(fs.readFileSync(path.join(root,'teams/index.html'),'utf8').includes('teams/club-5.html'));
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
test('Every RPL club sees all league rows with only its own team highlighted',()=>{
 const root=fileURLToPath(new URL('../',import.meta.url)),ctx={window:{}};
 vm.runInNewContext(fs.readFileSync(path.join(root,'tables.js'),'utf8'),ctx);
 const league=ctx.window.TABLES['Россия'],clubs=readRussianClubs(root);
 assert.equal(clubs.length,16);
 for(const c of clubs){
  const $=load(clubPage(c,[],league,now));
  const rows=$('#standing tbody tr'),selected=rows.filter('.is-current');
  assert.equal(rows.length,16,c.name);assert.equal(selected.length,1,c.name);
  assert.equal(selected.attr('aria-current'),'true');
  assert.equal(selected.attr('id'),'standing-team');
  assert.equal($('#standing .club-find-row').attr('href'),'teams/'+c.id+'.html#standing-team');
  const own=clubPageData(c,[],league,now).row;
  assert.equal(selected.find('th[scope=row]').text(),own.team,c.name);
  assert.equal(selected.find('.club-table-points').text(),String(own.pts));
  assert.equal($('.club-answers [href$="#standing"]').length,0);
  assert.equal($('#standing thead th').length,5);
  assert.equal($('#standing a[href="guides/how-to-read-rpl-table.html"]').length,1,c.name);
  const stories=[{id:'phone-'+c.id,title:c.name+': подтверждённая новость',clubs:[c.id],added:'2026-12-16T10:00:00Z'}];
  const withNews=load(clubPage(c,stories,league,now)),order=withNews('main>section[id]').map((_,el)=>withNews(el).attr('id')).get();
  assert.ok(order.indexOf('news')<order.indexOf('standing'),c.name);
 }
});
