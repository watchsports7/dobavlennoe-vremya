import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {duplicateOf} from '../auto/quality.mjs';
import {parseOfficialArticle,OFFICIAL_SOURCES} from '../auto/official-sources.mjs';
import {tableFacts} from '../auto/insights.mjs';
import {plural} from '../auto/club-pages.mjs';
import {digestItems} from '../auto/digest.mjs';
import '../reading.js';

test('An alternative valuation headline is one event; another player and a later update are separate',()=>{
 const first={title:'Алексей Петров достиг оценки в 250 млн евро',lede:'Рыночная стоимость игрока обновлена.',type:'news',added:'2026-12-15T12:00:00Z'};
 assert.equal(duplicateOf({...first,title:'Мировой рекорд стоимости Алексея Петрова',lede:'Transfermarkt оценил футболиста в 250 млн евро.'},[first]),first);
 assert.equal(duplicateOf({...first,title:'Михаил Сидоров достиг оценки в 250 млн евро'},[first]),null);
 assert.equal(duplicateOf({...first,added:'2026-12-20T12:00:00Z'},[first]),null);
});
test('Additional names, numbers and terms survive removal of restated summaries',()=>{
 const article={title:'Клуб продлил контракт',lede:'Футболист продлил контракт с московским клубом.',body:['Футболист продлил контракт с московским клубом.','Срок договора — до 2029 года.','Договор подписал Иван Петров.']};
 assert.equal(F90Reading.details(article).length,2);
});
test('Reader modes retain unread state and the return boundary through a reload',()=>{
 const source=fs.readFileSync(new URL('../reader.js',import.meta.url),'utf8'),values=new Map(),now=Date.now();
 values.set('f90-reader-v1',JSON.stringify({read:{old:now-1000,expired:now-40*86400000},lastVisit:now-3600000}));
 const create=()=>{const ctx={Date,localStorage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)}};vm.runInNewContext(source,ctx);return ctx.F90Reader;};
 const first=create(),item={id:'new',title:'Факт',lede:'Описание',added:new Date(now-10000).toISOString()};
 assert.equal(first.filter([item],'catchup').length,1);assert.equal(create().previous,first.previous);
 first.mark(item.id);assert.equal(first.unread(item),false);assert.equal(create().unread(item),false);
 assert.equal(create().unread({id:'expired'}),true);
 assert.equal(first.digest([{...item,type:'telegram'}]).length,0);
});
test('Official source dates are required; navigation and undated fragments cannot become news',()=>{
 const source=OFFICIAL_SOURCES[0];
 const html='<h1>Клуб назначил нового тренера</h1><div class="article-cont-inner-date">13:52, 15 декабря 2026</div><div class="imperavi-content"><p>Иван Петров стал главным тренером клуба после подписания договора.</p></div>';
 const item=parseOfficialArticle(html,'https://rfs.ru/news/12345',source);
 assert.equal(item.date.toISOString(),'2026-12-15T10:52:00.000Z');assert.equal(item.primary,true);
 assert.equal(parseOfficialArticle('<h1>Новости сайта</h1>','https://rfs.ru/news',source),null);
});
test('Own table calculations require complete data and correct grammatical forms',()=>{
 assert.equal(tableFacts([{team:'Клуб',p:0,pts:0}]),null);
 const rows=Array.from({length:16},(_,i)=>({team:'Клуб '+i,p:17,pts:36-i}));
 const facts=tableFacts(rows);assert.equal(facts.gap,1);assert.equal(facts.played,136);assert.equal(facts.rows[0].perGame,'2,12');
 assert.equal(plural(36,'очко','очка','очков'),'очков');assert.equal(plural(21,'матч','матча','матчей'),'матч');assert.equal(plural(12,'матч','матча','матчей'),'матчей');
});

test('A digest fits its stated budget and excludes video and superseded events',()=>{
 const items=Array.from({length:20},(_,i)=>({id:'id'+i,title:'Событие '+i,lede:'Проверенный факт.',type:'news'}));
 const result=digestItems([{id:'video',type:'telegram'}, {id:'old',supersededBy:'id1'},...items]);
 assert.ok(result.seconds<=90);assert.ok(result.items.length<=10);assert.ok(!result.items.some(a=>a.id==='video'||a.id==='old'));
});
