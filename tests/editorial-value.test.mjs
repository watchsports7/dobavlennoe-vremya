import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {sourceQualityIssue,editorialIssue} from '../auto/quality.mjs';
test('A source announcing an unnamed opponent cannot become an empty news card',()=>{
 assert.match(sourceQualityIssue({title:'Сборная России объявила имя первого соперника на 2027 год',text:'Пресс-служба сборной России объявила имя первого соперника на 2027 год.'}),/не называет/);
 for(const opponent of ['Оман','Венгрия','Намибия'])assert.equal(sourceQualityIssue({title:'Сборная России объявила имя первого соперника',text:'Первым соперником станет '+opponent}), '');
});
test('Source processing language is rejected, genuine attribution is allowed',()=>{
 for(const text of ['В заголовке источник называет игрока лучшим бомбардиром.','В тексте источника не названы причины.','Подтверждённых переговоров в тексте нет.','Об этом со ссылкой на Marca пишет источник.'])assert.match(editorialIssue({title:'Новость',lede:text,body:[]}),/служебный/);
 assert.equal(editorialIssue({title:'Клуб подписал игрока',lede:'По данным Marca, клуб подписал игрока.',body:[]}), '');
});
const c={};vm.runInNewContext(fs.readFileSync(new URL('../reading.js',import.meta.url),'utf8'),c);
test('Short cards show seconds, duplicate paragraphs disappear, new facts remain',()=>{
 const a={title:'Россия сыграет с Оманом',lede:'Матч состоится в марте.',body:['Матч состоится в марте.','Соперником будет Оман.']};
 assert.equal(c.F90Reading.details(a).length,1);assert.match(c.F90Reading.time(a),/сек/);
 assert.equal(c.F90Reading.details({...a,body:[a.lede]}).length,0);
 assert.equal(c.F90Reading.details({...a,body:['Счёт 2:0.']}).length,1);
});
