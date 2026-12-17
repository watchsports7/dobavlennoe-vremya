import test from 'node:test';
import assert from 'node:assert/strict';
import {duplicateOf,contractUpdateOf} from '../auto/quality.mjs';

test('An explicit alternate first-name spelling and a leading role do not hide the same named contract event',()=>{
 const old={id:'old',type:'news',cat:'Новости',title:'«Маяк» продлил контракт с Бруннером до 2030 года',lede:'Нападающий Парис Бруннер подписал новый контракт с клубом «Маяк».',sourcePublished:'2026-12-16T10:00:00Z'};
 const incoming={...old,id:'new',title:'Париш Бруннер продлил контракт с клубом «Маяк» до 2030 года',lede:'Нападающий клуба «Маяк» Париш Бруннер продлил контракт.',sourcePublished:'2026-12-17T09:00:00Z'};
 assert.equal(contractUpdateOf(incoming,[old]),old);
 assert.equal(contractUpdateOf({...incoming,title:'Париш Иванов продлил контракт с «Маяком»',lede:'Париш Иванов продлил контракт с «Маяком».'},[old]),null);
 assert.equal(contractUpdateOf({...incoming,title:'Париш Бруннер продлил контракт с «Севером»',lede:'Париш Бруннер продлил контракт с «Севером».'},[old]),null);
 assert.equal(contractUpdateOf({...incoming,lede:incoming.lede+' За игроком также следит «Север».'},[old]),null);
});
import {reviewContractUpdate} from '../auto/news-selection.mjs';
test('Different spellings of Alexander-Arnold do not create two cards',()=>{
 const old={type:'news',title:'Александер-Арнолд может покинуть «Реал»'};
 assert.equal(duplicateOf({type:'news',title:'Александер-Арнольд может покинуть «Реал»'},[old]),old);
});
test('New numerical detail, a new date or a different event is not discarded',()=>{
 const old={type:'news',title:'Петров продлил контракт с клубом',lede:'Договор подписан.',added:'2026-12-01T12:00:00Z'};
 assert.equal(duplicateOf({...old,lede:'Договор до 2029 года.'},[old]),null);
 assert.equal(duplicateOf({...old,added:'2026-12-15T12:00:00Z'},[old]),null);
 assert.equal(duplicateOf({type:'injury',title:'Петров получил травму'},[old]),null);
});

const renewal={id:'old',type:'news',title:'Парисом Бруннер остаётся в «Монако»',lede:'Французский клуб «Монако» объявил о продлении контракта с нападающим Парисом Бруннером.',added:'2026-12-16T11:00:00Z'};
test('A rewritten renewal with a known player and club is one event; new terms require editorial review',()=>{
 const same={type:'news',title:'«Монако» продлил контракт с Бруннером',lede:'Парис Бруннер продлил контракт с «Монако».',date:'2026-12-16T12:00:00Z'};
 assert.equal(contractUpdateOf(same,[renewal]),renewal);
 assert.equal(reviewContractUpdate({item:same,assessment:{action:'publish'}},[renewal]).action,'review');
 const update={...same,title:'Парис Бруннер продлил контракт с «Монако» до 2030 года',lede:'Парис Бруннер подписал соглашение с «Монако» до июня 2030 года.'};
 assert.equal(duplicateOf(update,[renewal]),null);assert.equal(contractUpdateOf(update,[renewal]),renewal);
 assert.equal(reviewContractUpdate({item:update,assessment:{action:'publish'}},[renewal]).action,'review');
 assert.equal(reviewContractUpdate({item:update,assessment:{action:'skip'}},[renewal]).action,'skip');
});
test('Renewal matching keeps different people, clubs, intentions and later events separate',()=>{
 for(const changes of [
  {title:'Парис Иванов продлил контракт с «Монако»',lede:'Парис Иванов остаётся в клубе.'},
  {title:'Парис Бруннер продлил контракт с «Арсеналом»',lede:'Парис Бруннер остаётся в «Арсенале».'},
  {title:'«Монако» хочет продлить контракт с Парисом Бруннером',lede:'Переговоры продолжаются.'},
  {title:'Парис Бруннер не продлил контракт с «Монако»',lede:'Игрок покинет клуб.'},
  {title:'Парис Бруннер продлил контракт с «Монако»',lede:'Договор подписан.',added:'2026-12-20T11:00:00Z'},
  {title:'Бруннер продлил контракт с «Монако»',lede:'Условия не раскрываются.'}
 ])assert.equal(contractUpdateOf({...renewal,id:'new',...changes},[renewal]),null);
 assert.equal(contractUpdateOf({...renewal,id:'new'},[{...renewal,supersededBy:'new'}]),null);
});
