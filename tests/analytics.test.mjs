import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {articlePage} from '../auto/build-pages.mjs';
import {clubPage} from '../auto/club-pages.mjs';
const source=fs.readFileSync(new URL('../analytics.js',import.meta.url),'utf8');
const key='f90-analytics-consent-v1';
function fixture({url='https://90plus.ru/?private=hidden#fragment',consent,excluded,editor,webdriver=false}={}){
 const scripts=[],handlers={},elements=[],values=new Map(),state={reloads:0};
 if(consent)values.set(key,JSON.stringify(consent));
 if(excluded)values.set('f90-analytics-excluded',excluded);
 if(editor)values.set('f90-editor-tools',editor);
 const location=Object.assign(new URL(url),{reload(){state.reloads++;}});
 const status={textContent:''};
 const document={title:'Футбол 90+',referrer:'https://90plus.ru/login.html?private=hidden',head:{appendChild(s){scripts.push(s);}},body:{appendChild(el){elements.push(el);}},getElementById(){return status;},addEventListener(name,fn){handlers['document:'+name]=fn;},createElement(tag){return {tag,hidden:false,setAttribute(){},querySelector(){return {focus(){}};},addEventListener(name,fn){this[name]=fn;}};}};
 const window={addEventListener(name,fn){handlers[name]=fn;}};
 vm.runInNewContext(source,{window,document,location,navigator:{webdriver},localStorage:{getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)},URL,Date});
 return {scripts,window,values,state,status,handlers,choose(value){elements[0].click({target:{closest(){return {getAttribute(){return value;}};}}});},calls(){return Array.from(window.ym?.a||[],args=>Array.from(args));}};
}
test('Analytics makes no external requests until allowed; decline remains a choice',()=>{
 const f=fixture();assert.equal(f.scripts.length,0);assert.equal(f.window.ym,undefined);
 f.choose('denied');assert.equal(f.scripts.length,0);assert.equal(JSON.parse(f.values.get(key)).value,'denied');
 const next=fixture({consent:JSON.parse(f.values.get(key))});assert.equal(next.scripts.length,0);
 const expired=fixture({consent:{value:'granted',expires:1}});assert.equal(expired.scripts.length,0);
});

test('Editor browsers and automated checks never initialise analytics even with consent',()=>{
 const consent={value:'granted',expires:Date.now()+60000};
 for(const options of [{excluded:'1'},{editor:'1'},{editor:'off'},{webdriver:true},{url:'https://90plus.ru/?f90_test=1'}]){
  const f=fixture({...options,consent});
  assert.equal(f.scripts.length,0);assert.equal(f.calls().length,0);
  assert.equal(f.window.F90Analytics.allowed(),false);
  assert.equal(f.window.F90Analytics.event('article_open',{article_id:'test'}),false);
  f.window.F90Analytics.article('test');f.choose('granted');
  assert.equal(f.calls().length,0);assert.equal(f.scripts.length,0);
 }
});

test('Signing in from another tab stops hits and goals immediately and reloads the loaded counter',()=>{
 const f=fixture({consent:{value:'granted',expires:Date.now()+60000}}),n=f.calls().length;
 f.values.set('f90-analytics-excluded','1');
 f.window.F90Analytics.article('after-login');
 assert.equal(f.window.F90Analytics.event('card_view',{article_id:'test'}),false);
 assert.equal(f.window.F90Analytics.allowed(),false);assert.equal(f.calls().length,n);
 f.handlers.storage({key:'f90-analytics-excluded'});assert.equal(f.state.reloads,1);
});
test('Analytics loads once with correct counter, no replay, and explicit clean page views',()=>{
 const f=fixture();f.choose('granted');f.choose('granted');
 assert.equal(f.scripts.length,1);assert.equal(f.scripts[0].src,'https://mc.yandex.ru/metrika/tag.js?id=115109079');
 const init=f.calls().find(c=>c[1]==='init');assert.equal(init[0],115109079);
 assert.equal(init[2].webvisor,false);assert.equal(init[2].ecommerce,false);assert.equal(init[2].defer,true);
 const hit=f.calls().find(c=>c[1]==='hit');assert.equal(hit[2],'https://90plus.ru/');assert.equal(hit[3].referer,'https://90plus.ru/');
 f.window.F90Analytics.article('test-news','Заголовок новости');assert.equal(f.calls().at(-1)[2],'https://90plus.ru/news/test-news.html');assert.equal(f.calls().at(-1)[3].title,'Заголовок новости');
 const n=f.calls().length;f.window.F90Analytics.article('../../login.html');assert.equal(f.calls().length,n);
 f.choose('denied');assert.equal(f.state.reloads,1);f.window.F90Analytics.feed();assert.equal(f.calls().length,n);
});
test('Analytics excludes login, admin, API, local previews and the old domain even with consent',()=>{
 for(const url of ['https://90plus.ru/login.html#recover=private','https://90plus.ru/admin/','https://90plus.ru/api/data','http://localhost:5180/','https://watchsports7.github.io/dobavlennoe-vremya/']){
  const f=fixture({url,consent:{value:'granted',expires:Date.now()+60000}});assert.equal(f.scripts.length,0);assert.equal(f.window.F90Analytics,undefined);
 }
});
test('New articles and club pages retain the analytics integration',()=>{
 assert.ok(articlePage({id:'test',title:'Тест',body:[]}).includes('analytics.js?v=1'));
 assert.ok(clubPage({id:'club-1',name:'Клуб'},[]).includes('analytics.js?v=1'));
});
test('Campaign labels are retained while private URL parameters are excluded',()=>{
 const f=fixture({url:'https://90plus.ru/?utm_source=telegram&utm_medium=social&utm_campaign=launch&email=private#secret'});f.choose('granted');
 const hit=f.calls().find(c=>c[1]==='hit');assert.ok(hit[2].includes('utm_source=telegram'));assert.ok(!hit[2].includes('private'));assert.ok(!hit[2].includes('secret'));
});

test('Product events require consent, allow only safe parameters and do not inflate page views on closing',()=>{
 const f=fixture();assert.equal(f.window.F90Analytics.event('card_view',{article_id:'news'}),false);
 f.choose('granted');
 assert.equal(f.window.F90Analytics.event('card_view',{article_id:'news-1',email:'private',seconds:9999}),true);
 const goal=f.calls().at(-1);assert.equal(goal[1],'reachGoal');assert.equal(goal[3].email,undefined);assert.equal(goal[3].seconds,600);
 const count=f.calls().filter(c=>c[1]==='hit').length;f.window.F90Analytics.feed();assert.equal(f.calls().filter(c=>c[1]==='hit').length,count);
 const n=f.calls().length;assert.equal(f.window.F90Analytics.event('free_text',{method:'email@private'}),false);assert.equal(f.calls().length,n);
});
