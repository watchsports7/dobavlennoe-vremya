(function(root){
 'use strict';
 var KEY='f90-reader-v1',MAX=30*86400000,now=Date.now(),state={read:{},lastVisit:0,previousVisit:0},sessionStart=now;
 try{var saved=JSON.parse(localStorage.getItem(KEY));if(saved&&typeof saved==='object')state={read:saved.read||{},lastVisit:Number(saved.lastVisit)||0,previousVisit:Number(saved.previousVisit)||0};}catch(_){}
 if(!state.read||typeof state.read!=='object'||Array.isArray(state.read))state.read={};
 var previous=state.lastVisit>0&&now-state.lastVisit>30*60000?state.lastVisit:(state.previousVisit||0);
 state.previousVisit=previous;
 Object.keys(state.read).forEach(function(id){if(!Number.isFinite(state.read[id])||state.read[id]<now-MAX)delete state.read[id];});
 function persist(){try{state.lastVisit=Date.now();localStorage.setItem(KEY,JSON.stringify(state));}catch(_){} }
 function mark(id){if(!/^[a-zA-Z0-9_-]+$/.test(id))return;state.read[id]=Date.now();var keys=Object.keys(state.read).sort(function(a,b){return state.read[b]-state.read[a];});keys.slice(1000).forEach(function(k){delete state.read[k];});persist();}
 function unread(a){return !Object.prototype.hasOwnProperty.call(state.read,a.id);}
 function day(value){return new Date(value+3*3600000).toISOString().slice(0,10);}
 function dayItems(items,mode,time){
  if(mode!=='today'&&mode!=='yesterday')return items;
  var current=typeof time==='number'?time:Date.now(),target=day(current-(mode==='yesterday'?86400000:0));
  return items.filter(function(a){var date=Date.parse(a.added);if(!Number.isFinite(date))date=Date.parse(a.sourcePublished);return Number.isFinite(date)&&date<=current&&day(date)===target;});
 }
 function nextDay(time){var current=typeof time==='number'?time:Date.now();return Date.parse(day(current)+'T00:00:00+03:00')+86400000;}
 function catchup(a){var date=Date.parse(a.added);return previous>0&&Number.isFinite(date)&&date>previous&&date<=sessionStart&&unread(a);}
 function digest(items){
  var count=0,used=0,today=items.filter(function(a){return Date.parse(a.added)>now-86400000&&Date.parse(a.added)<=now&&!['telegram','video'].includes(a.type);});
  return today.filter(function(a){var seconds=Math.max(5,Math.ceil((String(a.title)+' '+String(a.lede)).split(/\s+/).length/200*60));if(used+seconds>90||count>=10)return false;used+=seconds;count++;return true;});
 }
 persist();
 root.F90Reader={day:day,dayItems:dayItems,nextDay:nextDay,mark:mark,unread:unread,catchup:catchup,digest:digest,previous:previous,filter:function(items,mode){return mode==='unread'?items.filter(unread):mode==='catchup'?items.filter(catchup):mode==='digest'?digest(items):items;}};
 if(typeof document!=='undefined')document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')persist();});
})(globalThis);
