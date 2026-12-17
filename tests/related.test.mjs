import test from 'node:test';import assert from 'node:assert/strict';
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {load} from 'cheerio';
import '../club-matching.js';import '../video-media.js';import '../related.js';
import {buildPages} from '../auto/build-pages.mjs';
const clubs=[{id:'zenit',name:'Зенит',aliases:['зенит']},{id:'spartak',name:'Спартак',aliases:['спартак']},{id:'dynamo',name:'Динамо',aliases:['динамо москва','московское динамо']},{id:'makhachkala',name:'Динамо Махачкала',aliases:['динамо махачкала']}];
const news=(id,title,extra={})=>({id,title,lede:'',body:[],type:'news',rubric:'Россия',added:'2026-12-16T12:00:00Z',...extra});
test('Related stories rank a shared person and event before a generic club link; geography alone never qualifies',()=>{
 const current=news('current','Зенит продлил контракт с Иваном Петровым'),sameEvent=news('event','Иван Петров рассказал о продлении контракта с «Зенитом»',{added:'2026-12-15T12:00:00Z'}),otherClub=news('other','Спартак объявил состав'),sameClub=news('club','Зенит начал подготовку к матчу');
 const select=F90Related.create([current,otherClub,sameClub,sameEvent],clubs);
 assert.deepEqual(select(current).map(a=>a.id),['event','club']);
 assert.deepEqual(F90Related.create([current,otherClub],clubs)(current),[]);
 const abroad=news('abroad','Матвей Сафонов провёл тренировку',{rubric:'Франция'}),international=news('europe','Матвей Сафонов сыграет в финале',{rubric:'Лига чемпионов'});
 assert.deepEqual(F90Related.create([abroad,international],[])(abroad).map(a=>a.id),['europe']);
 const inflected=news('inflected','Решение связано с Матвеем Сафоновым',{rubric:'Лига чемпионов',sourceSnapshot:{cats:['Матвей Сафонов']}});
 assert.deepEqual(F90Related.create([abroad,inflected],[])(abroad).map(a=>a.id),['inflected']);
});
test('Historical background, ambiguous Dynamo names and generic football words do not create a topic match',()=>{
 const current=news('current','Зенит объявил состав'),history=news('history','Спартак назначил тренера',{body:['Ранее специалист работал в «Зените».'],background:['Зенит выиграл прошлую встречу.']}),noise=news('noise','Названы новости футбола России');
 assert.deepEqual(F90Related.create([current,history,noise],clubs)(current),[]);
 const moscow=news('moscow','Динамо Москва открыло продажу абонементов'),dagestan=news('dagestan','Динамо Махачкала начало подготовку к матчу');
 assert.deepEqual(F90Related.create([moscow,dagestan],clubs)(moscow),[]);
});
test('Selection excludes itself, merged pages, broken media, stale or undated items and duplicate suggestions',()=>{
 const current=news('current','Зенит объявил состав'),valid=news('valid','Зенит назначил тренера',{src:{url:'https://example.org/coach'}});
 const items=[current,valid,{...valid,id:'copy'},news('retired','Зенит подписал контракт',{supersededBy:'valid'}),news('broken','Зенит показал тренировку',{type:'telegram',tg:'test/1'}),news('stale','Зенит завершил сезон',{added:'2026-10-01T12:00:00Z'}),news('undated','Зенит начал сбор',{added:null})];
 const selected=F90Related.create(items,clubs)(current);assert.equal(selected.length,1);assert.equal(selected[0].src.url,valid.src.url);
 assert.equal(F90Related.create([current,...Array.from({length:6},(_,i)=>news('item'+i,'Зенит сообщил новость '+i))],clubs)(current).length,3);
 assert.deepEqual(F90Related.create(items,clubs,{limit:0})(current),[]);
});
test('Archived HTML recommendations refresh when a related story arrives after the source leaves the feed',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-related-pages-'));
 try{
  fs.writeFileSync(path.join(root,'clubs.js'),'window.CLUBS='+JSON.stringify(clubs)+';');
  const original=news('original','Зенит объявил состав');
  fs.writeFileSync(path.join(root,'articles.js'),'window.ARTICLES='+JSON.stringify([original])+';');buildPages(root);
  assert.equal(load(fs.readFileSync(path.join(root,'news/original.html'),'utf8'))('.related').length,0);
  fs.writeFileSync(path.join(root,'articles.js'),'window.ARTICLES='+JSON.stringify([news('new','Зенит начал тренировку'),news('unrelated','Спартак назначил тренера')])+';');buildPages(root);
  const html=load(fs.readFileSync(path.join(root,'news/original.html'),'utf8'));assert.equal(html('.related a').length,1);assert.equal(html('.related a').attr('href'),'news/zenit-nachal-trenirovku.html');
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
