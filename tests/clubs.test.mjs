import test from 'node:test';
import assert from 'node:assert/strict';
import {matchesClub,clubPage} from '../auto/club-pages.mjs';
const club={id:'club-5',name:'ЦСКА',aliases:['цска'],rubric:'Россия'};
test('Club news matching uses names and explicit IDs without confusing Dynamo teams',()=>{
 assert.equal(matchesClub({title:'ЦСКА объявил о переходе'},club),true);
 assert.equal(matchesClub({title:'Игра Спартака'},club),false);
 assert.equal(matchesClub({title:'Новость',clubs:['club-5']},club),true);
 const dynamo={id:'club-1',name:'Динамо',aliases:['динамо москва','московское динамо','динамов']};
 assert.equal(matchesClub({title:'Динамо Махачкала подписало игрока'},dynamo),false);
 assert.equal(matchesClub({title:'Московское «Динамо» подписало игрока'},dynamo),true);
 const paris={id:'club-59',name:'Париж',aliases:['париж']};
 assert.equal(matchesClub({title:'ПСЖ объявил состав',lede:'Парижский клуб готовится к матчу.'},paris),false);
 assert.equal(matchesClub({title:'Париж готовится к матчу',sourceSnapshot:{cats:['ФК Париж']}},paris),true);
 const atletico={id:'club-39',name:'Атлетико',aliases:['атлетико']};
 assert.equal(matchesClub({title:'Игрок «Атлетико Паранаэнсе» переходит в ЦСКА'},atletico),false);
 assert.equal(matchesClub({title:'«Атлетико» сыграет с «Реалом»'},atletico),true);
});
test('Club pages hide missing sections and separate upcoming matches from results',()=>{
 const now=Date.parse('2026-12-15T00:00:00Z');
 const league={table:[{team:'ЦСКА',n:5,pts:26,p:17,gd:'-1'}],calendar:[{h:'ЦСКА',a:'Зенит',t:'2027-02-20T10:00:00Z'},{h:'ЦСКА',a:'Рубин',t:'2026-01-20T10:00:00Z'}],results:[{games:[{h:'ЦСКА',a:'Балтика',hs:2,as:1,t:'2026-12-01T10:00:00Z'}]}]};
 const html=clubPage(club,[],league,now);
 assert.ok(html.includes('Ближайшие матчи'));assert.ok(html.includes('Последние результаты'));assert.ok(html.includes('2:1'));
 assert.ok(!html.includes('Рубин'));assert.ok(html.includes('Пока нет опубликованных новостей'));assert.ok(!html.includes('Видео команды'));
 assert.ok(html.includes('data-follow-club="club-5"'));assert.ok(html.includes('teams/club-5.html'));
});
