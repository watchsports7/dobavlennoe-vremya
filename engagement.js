(function(){
 'use strict';
 var feed=document.getElementById('feed');if(!feed||!window.IntersectionObserver)return;
 var candidates=new Map(),viewed=new Set(),current=null,timer=null,entered=0,analyticsEntered=0;
 function event(name,params){return window.F90Analytics&&window.F90Analytics.event(name,params);}
 function finish(){
  clearTimeout(timer);timer=null;
  if(current&&analyticsEntered&&window.F90Analytics&&window.F90Analytics.allowed()){var seconds=Math.min(600,Math.floor((Date.now()-analyticsEntered)/1000));if(seconds>=2)event('card_attention',{article_id:current.dataset.id,seconds:seconds});}
  current=null;entered=analyticsEntered=0;
 }
 function select(){
  var next=null;
  if(document.visibilityState!=='hidden'&&document.hasFocus()&&!document.querySelector('dialog[open]'))candidates.forEach(function(ratio,el){if(ratio>=0.7&&el.isConnected&&(!next||el.getBoundingClientRect().top<next.getBoundingClientRect().top))next=el;});
  if(next===current)return;
  finish();if(!next)return;current=next;entered=Date.now();
  if(window.F90Analytics&&window.F90Analytics.allowed())analyticsEntered=entered;
  timer=setTimeout(function(){
   if(current!==next)return;
   F90Reader.mark(next.dataset.id);next.classList.add('was-read');
   if(!viewed.has(next.dataset.id)&&event('card_view',{article_id:next.dataset.id}))viewed.add(next.dataset.id);
  },2000);
 }
 var io;
 function watch(){finish();if(io)io.disconnect();candidates.clear();var inset=document.documentElement.classList.contains('feed-list')?Math.ceil(document.querySelector('.top').getBoundingClientRect().bottom):0;io=new IntersectionObserver(function(entries){entries.forEach(function(en){candidates.set(en.target,en.intersectionRatio);});select();},{root:feed,rootMargin:'-'+inset+'px 0px 0px 0px',threshold:[0,0.7,1]});feed.querySelectorAll('.card[data-id]').forEach(function(el){io.observe(el);});}
 new MutationObserver(watch).observe(feed,{childList:true});watch();
 new MutationObserver(select).observe(document.body,{attributes:true,subtree:true,attributeFilter:['open']});
 document.addEventListener('visibilitychange',select);
 window.addEventListener('resize',watch);
 window.addEventListener('pagehide',finish);
 window.addEventListener('blur',finish);window.addEventListener('focus',select);
 window.addEventListener('f90-consent',function(){finish();select();});
 document.addEventListener('play',function(e){if(e.target.tagName==='VIDEO')event('video_play',{article_id:e.target.closest('[data-id]')?.dataset.id||e.target.dataset.articleId||''});},true);
 document.addEventListener('ended',function(e){if(e.target.tagName==='VIDEO')event('video_complete',{article_id:e.target.closest('[data-id]')?.dataset.id||e.target.dataset.articleId||''});},true);
})();
