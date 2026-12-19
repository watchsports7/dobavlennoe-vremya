import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {publicFiles} from '../auto/publish-public.mjs';
import {fileURLToPath} from 'node:url';
import {assignCompetition} from '../auto/competition.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),ctx={window:{}};
vm.runInNewContext(fs.readFileSync(new URL('../league-badges.js',import.meta.url),'utf8'),ctx);
const badge=ctx.window.F90LeagueBadge;

test('An unbundled or unknown competition never inherits a domestic badge from the country or saved metadata',()=>{
 const card={title:'Ли Джонсон назначен главным тренером «Нью-Йорк Сити»',league:'МЛС',rubric:'Англия',competitionId:'epl',sourceSnapshot:{cats:['Футбол','МЛС','Англия']}};
 assert.equal(badge.resolve(card).id,'football');assignCompetition(card);assert.equal(card.competitionId,'football');
 assert.equal(badge.resolve({league:'Неизвестный турнир',rubric:'Англия',competitionId:'epl'}).id,'football');
 assert.equal(badge.resolve({rubric:'Англия',sourceSnapshot:{cats:['MLS']}}).id,'football');
 assert.equal(badge.resolve({league:'Серия А',rubric:'Франция'}).id,'football');
 assert.equal(badge.resolve({league:'АПЛ',rubric:'Англия',sourceSnapshot:{cats:['АПЛ']}}).id,'epl');
});
test('League badges use identified competitions and never turn national teams or cups into domestic leagues',()=>{
 assert.equal(badge.resolve({league:'АПЛ',rubric:'Англия'}).id,'epl');
 assert.equal(badge.resolve({league:'Россия',sourceSnapshot:{cats:['Футбол - РПЛ']}}).id,'rpl');
 assert.equal(badge.resolve({league:'Испания',title:'Реал готовится к матчу Кубка Испании'}).id,'cup-spain');
 assert.equal(badge.resolve({league:'Россия',rubric:'Россия',title:'Сборная России сыграет с Оманом',sourceSnapshot:{cats:['РПЛ']}}).id,'national');
 assert.equal(badge.resolve({league:'Англия',title:'Ливерпуль сыграет в Кубке английской лиги'}).name,'Кубок английской лиги');
 assert.equal(badge.resolve({league:'Спартак U-17 · Турнир в Чили',sourceSnapshot:{cats:['РПЛ']}}).id,'youth');
 for(const [rubric,id] of [['Россия','rpl'],['Англия','epl'],['Испания','laliga'],['Германия','bundesliga'],['Франция','ligue1']])assert.equal(badge.resolve({rubric,league:rubric}).id,id);
 assert.equal(badge.resolve({league:'Испания',sourceSnapshot:{cats:['РПЛ','АПЛ']}}).id,'football');
 assert.equal(badge.resolve({league:'Франция',title:'ПСЖ выиграл Межконтинентальный кубок'}).id,'intercontinental');
 assert.equal(badge.resolve({rubric:'Англия',title:'Вратарь сборной Англии продлил контракт с клубом'}).id,'epl');
});
test('Badge assets are local, publishable and included in offline cache; unknown text is escaped',()=>{
 const files=publicFiles(root),sw=fs.readFileSync(new URL('../sw.js',import.meta.url),'utf8');
 for(const league of ['РПЛ','АПЛ','Ла Лига','Бундеслига','Лига 1','Лига чемпионов','Лига Европы','Лига конференций','Евро','ЧМ','Кубок России','РФС','Неизвестный турнир']){
  const b=badge.resolve({league});assert.ok(b.src,league);
  assert.ok(files.includes(b.src),b.src);assert.ok(sw.includes("'"+b.src+"'"));
 }
 assert.ok(files.includes('league-badges.js'));
 assert.ok(!badge.markup({name:'<img src=x>',short:'<tag>'}).includes('<img src=x>'));
});
test('EURO and national World Cup remain distinct from currency, youth events, club World Cup and Europa League',()=>{
 for(const league of ['Евро','ЕВРО-2028','UEFA EURO 2028','Чемпионат Европы','ЧЕ-2028','Евро 2028 Отбор'])assert.equal(badge.resolve({league}).id,'euro',league);
 for(const league of ['ЧМ','ЧМ-2030','Чемпионат мира','FIFA World Cup 2030','ЧМ-2030. Отбор'])assert.equal(badge.resolve({league}).id,'world-cup',league);
 assert.equal(badge.resolve({title:'Сборная Англии вышла на Евро',rubric:'Англия'}).id,'euro');
 assert.equal(badge.resolve({title:'Евро: объявлены даты жеребьёвки'}).id,'euro');
 assert.equal(badge.resolve({title:'Сборная Франции победила в отборе к ЧМ-2030',rubric:'Франция'}).id,'world-cup');
 assert.equal(badge.resolve({title:'Сборная Англии объявила состав',sourceSnapshot:{cats:['Футбол - ЧМ-2030']}}).id,'world-cup');
 for(const title of ['ПСЖ выиграл клубный ЧМ','ЧМ среди клубов завершён','FIFA Club World Cup'])assert.equal(badge.resolve({title}).id,'club-world-cup',title);
 assert.equal(badge.resolve({title:'Монако оценил игрока в 30 миллионов евро',rubric:'Франция'}).id,'ligue1');
 assert.equal(badge.resolve({league:'АПЛ',title:'Арсенал объявил состав на матч',sourceSnapshot:{cats:['АПЛ','ЧМ-2026']}}).id,'epl');
 assert.equal(badge.resolve({league:'Лига Европы'}).id,'uel');
 assert.equal(badge.resolve({title:'Сборная U-21 сыграет на Евро-2027'}).id,'youth');
 const card={rubric:'Россия',title:'Сборная вышла на чемпионат мира'};assignCompetition(card);assert.equal(card.competitionId,'world-cup');
});
test('Bot competition metadata is stored without altering text, uses source event and is recalculated after editor changes',()=>{
 const card={league:'Россия',rubric:'Россия',title:'Локомотив подтвердил состав',body:['Текст события.'],sourceSnapshot:{title:'Локомотив сыграет в Кубке России',cats:['РПЛ']}};
 const body=card.body;assignCompetition(card);assert.equal(card.competitionId,'cup-russia');assert.equal(card.body,body);
 assert.equal(badge.resolve(card).id,'cup-russia');
 card.sourceSnapshot={};card.league='Лига Европы';assignCompetition(card);assert.equal(card.competitionId,'uel');
 card.league='Англия';card.rubric='Англия';assignCompetition(card);assert.equal(card.competitionId,'epl');assert.equal(card.competitionBasis,'rubric');
 assert.equal(badge.resolve({competitionId:'https://invalid.example/icon.svg'}).id,'football');
});
