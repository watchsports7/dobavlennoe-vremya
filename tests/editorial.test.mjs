import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import {excludedReason,rubricOf,validateCard,duplicateOf,parseModelJson,remainingNewsBudget,remainingVideoBudget,entityPosition} from '../auto/quality.mjs';
import {createCardModel,createFactVerifier} from '../auto/model.mjs';
import {articleLinks,imageCandidates,matchArticle,createPhotoFinder} from '../auto/photos.mjs';

const news={skip:false,type:'news',cat:'Новости',title:'РФС утвердил календарь',lede:'РФС утвердил календарь сезона.',body:['РФС утвердил календарь сезона.']};
test('СВО распознаётся как аббревиатура, а не часть слова',()=>{
 assert.equal(excludedReason({title:'Игрок подписал свой первый контракт',text:''},['СВО']), '');
 assert.equal(excludedReason({title:'Клуб сообщил о СВО',text:''},['СВО']),'политика');
 assert.equal(excludedReason({title:'Футболист стал почётным консулом',text:''},[]),'политика');
});
test('Рубрика следует соревнованию, а не упоминанию прошлого турнира',()=>{
 assert.equal(rubricOf({title:'Игрок вспомнил Лигу чемпионов',text:'',cats:['Футбол - Испания']}),'Испания');
 assert.equal(rubricOf({title:'Результат матча',text:'',cats:['Футбол','Лига чемпионов']}),'Лига чемпионов');
 assert.equal(rubricOf({title:'Рекорд в АПЛ',text:'',cats:[]}),'Англия');
});
test('Неподтверждённые цифры и подмена пенальти отбрасываются',()=>{
 const item={title:'Судья назначил восемь пенальти',text:'В восьми матчах.'};
 assert.equal(validateCard({...news,title:'Судья назначил 8 пенальти',lede:'Судья назначил восемь пенальти.',body:['В восьми матчах.']},item),'');
 assert.match(validateCard({...news,title:'Судья назначил 9 пенальти'},item),/число/);
 assert.match(validateCard({...news,title:'Судья назначил восемь пенальти',lede:'Судья назначил восемь штрафных.',body:['В восьми матчах.']},item),/штрафными/);
});
test('Счёт проверяется вместе с командами; цвета оформления не считаются фактами',()=>{
 const item={title:'Вердер проиграл Байеру 0:3',text:''};
 const card={...news,type:'match',cat:'Матч',title:'Вердер проиграл Байеру 0:3',lede:'Вердер проиграл Байеру 0:3.',body:['Вердер проиграл Байеру 0:3.'],match:{home:'Вердер',away:'Байер',hs:0,as:3,hc:'hsl(58 70% 55%)',ac:'hsl(109 70% 55%)'}};
 assert.equal(validateCard(card,item),'');
 assert.match(validateCard({...card,match:{...card.match,home:'Байер',away:'Вердер'}},item),/порядок/);
 assert.match(validateCard({...card,match:{...card.match,home:'Зенит'}},item),/команды/);
});
test('Названия клубов распознаются в падежах без совпадений с чужими клубами',()=>{
 for(const text of ['игрок Астон Виллы','выступает за «Астон Виллу»','встреча с Астон Виллой'])assert.ok(entityPosition(text,'Астон Вилла')>=0,text);
 assert.ok(entityPosition('матч против Санкт-Петербурга','Санкт-Петербург')>=0);
 assert.ok(entityPosition('игра с «Балтикой»','ФК Балтика')>=0);
 for(const [text,name] of [['Байерн','Байер'],['Байерна','Байер'],['Спартаковец','Спартак'],['Динамо Махачкала','Динамо Москва'],['Манчестер Сити','Манчестер Юнайтед'],['Зенитовый','Зенит']])assert.equal(entityPosition(text,name),-1,text+' / '+name);
});

test('Склонение названия не мешает проверить матч, но неверный счёт и команды отклоняются',()=>{
 const item={title:'Зенит дома обыграл Балтику 3:0',text:'Зенит победил Балтику со счётом 3:0.'};
 const card={...news,type:'match',cat:'Матч',title:item.title,lede:item.text,body:[],match:{home:'Зенит',away:'Балтика',hs:3,as:0}};
 assert.equal(validateCard(card,item),'');
 assert.match(validateCard({...card,match:{...card.match,hs:0,as:3}},item),/счёт/);
 assert.match(validateCard({...card,match:{...card.match,home:'Балтика',away:'Зенит'}},item),/порядок/);
 assert.match(validateCard({...card,match:{...card.match,away:'Бавария'}},item),/команды/);
 assert.match(validateCard({...card,match:{...card.match,away:'Зенит'}},item),/одна/);
 assert.match(validateCard({...card,match:{...card.match,hs:'3'}},item),/целых числа/);
});

test('Дубли и новые события одной команды различаются',()=>{
 const old={type:'news',title:'Валид Реграги возглавил Ренн'};
 assert.equal(duplicateOf({...old,title:'Валид Реграги стал тренером Ренна'},[old]),old);
 assert.equal(duplicateOf({type:'transfer',cat:'Трансфер',title:'Зенит подписал Иванова'},[{type:'news',cat:'Слух',title:'Зенит интересуется Ивановым'}]),null);
 assert.equal(duplicateOf({type:'telegram',tg:'baza_sport/5807',title:'Другой заголовок'},[{type:'telegram',tg:'baza_sport/5807',title:'Ролик'}]).tg,'baza_sport/5807');
});
test('Три новости и одно видео имеют независимые часовые лимиты',()=>{
 const now=Date.now(),config={maxPerHour:3,telegram:{maxPerHour:1},sources:[]};
 const recent=[{origin:'auto',added:new Date(now-10000).toISOString()},{origin:'auto',type:'telegram',added:new Date(now-30000).toISOString()}];
 assert.equal(remainingNewsBudget(recent,config,now),2);
 assert.equal(remainingVideoBudget(recent,config,now),0);
 const threeNews=[0,1,2].map(i=>({origin:'auto',type:'news',added:new Date(now-i*60000).toISOString()}));
 assert.equal(remainingNewsBudget(threeNews,config,now),0);
 assert.equal(remainingVideoBudget(threeNews,config,now),1);
 const complete=[...threeNews,recent[1]];
 assert.equal(remainingNewsBudget(complete,config,now),0);
 assert.equal(remainingVideoBudget(complete,config,now),0);
 assert.equal(remainingNewsBudget([recent[1]],config,now),3);
 assert.equal(remainingNewsBudget([{...recent[1],type:'video'}],config,now),3);
 assert.equal(remainingNewsBudget([{origin:'manual',added:new Date(now).toISOString()}],config,now),3);
});

test('Видео публикуется не чаще одного за 60 минут, независимо от числа запусков',()=>{
 const now=Date.parse('2026-12-15T14:41:00Z'),config={maxPerHour:3,telegram:{maxPerHour:1},sources:[]};
 const recent=[{origin:'auto',type:'news',added:new Date(now-10000).toISOString()}];
 assert.equal(remainingVideoBudget(recent,config,now),1);
 const video={origin:'auto',type:'telegram',added:new Date(now-30*60000).toISOString()};
 assert.equal(remainingVideoBudget([...recent,video],config,now),0);
 assert.equal(remainingNewsBudget([...recent,video],config,now),2);
 assert.equal(remainingVideoBudget([video],config,now+30*60000-1),0);
 assert.equal(remainingVideoBudget([video],config,now+30*60000),1);
 assert.equal(remainingVideoBudget([{...video,type:'video'}],config,now),0);
 assert.equal(remainingVideoBudget([{...video,origin:'manual'}],config,now),1);
 assert.equal(remainingVideoBudget([],{...config,telegram:{maxPerHour:0}},now),0);
});
test('JSON разбирается даже с ограждением и скобками внутри строк',()=>{
 assert.deepEqual(parseModelJson('```json\n{"skip":false,"title":"{пример}"}\n```'),{skip:false,title:'{пример}'});
 assert.throws(()=>parseModelJson('{"skip":false'),/JSON/);
});
test('Модель запрашивает структурированный ответ и повторяет обрезанный',async()=>{
 const requests=[];
 const ask=createCardModel({model:'test-model'},'system',{apiKey:'local-test-only',fetchImpl:async(_url,options)=>{
  requests.push(JSON.parse(options.body));
  const result=requests.length===1?{stop_reason:'max_tokens',content:[{type:'text',text:'{"skip":false'}]}:{stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify(news)}]};
  return new Response(JSON.stringify(result),{headers:{'content-type':'application/json'}});
 }});
 assert.deepEqual(await ask({source:'Test',title:'Заголовок',text:'Текст',rubric:'Россия'},[]),news);
 assert.equal(requests.length,2);
 assert.equal(requests[0].output_config.format.type,'json_schema');
 assert.ok(requests[1].max_tokens>requests[0].max_tokens);
});
test('Отдельная проверка фактов возвращает замечания, а не публикует сомнительный текст',async()=>{
 let request;
 const verify=createFactVerifier({model:'test-model'},{apiKey:'local-test-only',fetchImpl:async(_url,options)=>{
  request=JSON.parse(options.body);
  return new Response(JSON.stringify({stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify({supported:false,complete:true,issues:['Способ поездки не указан']})}]}));
 }});
 const result=await verify({...news,title:'Команда полетела в Доху'},{title:'Команда отправилась в Доху',text:''});
 assert.equal(result.supported,false);assert.equal(result.issues.length,1);assert.equal(request.output_config.format.schema.properties.supported.type,'boolean');
});
test('Официальные статьи: меню и внешние ссылки не становятся кандидатами',()=>{
 const html='<a href="/news/">Новости</a><a href="https://other.test/news/item">Чужой клуб подписал игрока</a><a href="/news/contract"><h3>Зенит подписал контракт с Ивановым</h3></a>';
 const links=articleLinks(html,'https://official.test/news/');assert.equal(links.length,1);
 assert.equal(matchArticle({title:'Зенит подписал контракт с Ивановым'}, {match:['Зенит']},links).length,1);
 assert.deepEqual(imageCandidates('<meta property="og:image" content="/logo.png"><img alt="article main img" src="/upload/photo.jpg">','https://official.test/news/item'),['https://official.test/upload/photo.jpg']);
});
test('Фото загружается только из совпавшей официальной статьи и сжимается',async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-photo-test-'));
 const image=await sharp({create:{width:900,height:500,channels:3,background:'#335544'}}).jpeg().toBuffer();
 const finder=createPhotoFinder({root,photos:{enabled:true,fromSites:true,maxBytes:900000,clubs:[{name:'Зенит',match:['Зенит'],url:'https://official.test/',news:'https://official.test/news/',credit:'Официальный клуб'}]},fetchImpl:async url=>{
  const text=url.endsWith('robots.txt')?'User-agent: *\nAllow: /':url.endsWith('/news/')?'<a href="/news/contract">Зенит подписал контракт с Ивановым</a>':'<img alt="article main img" src="/upload/photo.jpg">';
  return url.endsWith('.jpg')?new Response(image,{headers:{'content-type':'image/jpeg'}}):new Response(text);
 }});
 const photo=await finder({title:'Зенит подписал контракт с Ивановым',text:''},'test');
 assert.equal(photo.url,'https://official.test/news/contract');
 const meta=await sharp(path.join(root,photo.src)).metadata();assert.equal(meta.format,'webp');
 assert.ok(fs.statSync(path.join(root,photo.src)).size<900000);
 const resolved=path.resolve(root);if(!resolved.startsWith(path.resolve(os.tmpdir())+path.sep))throw Error('Invalid temp path');try{fs.rmSync(resolved,{recursive:true,maxRetries:3,retryDelay:100});}catch(e){if(e.code!=='EPERM')throw e;}
});
