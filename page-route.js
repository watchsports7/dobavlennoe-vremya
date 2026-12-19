(function(){
 'use strict';
 // After refreshing a pushed article URL, the browser now holds static article HTML.
 // A same-document Back entry must load the HTML that belongs to its restored path.
 var loadedPath=location.pathname;
 window.addEventListener('popstate',function(){if(location.pathname!==loadedPath){
  if((location.pathname==='/'||location.pathname==='/index.html')&&history.state&&history.state.f90Feed){try{history.replaceState(Object.assign({},history.state,{f90FeedReturn:true}),'',location.href);}catch(_){}}
  location.reload();
 }});
 var toolbar=document.querySelector('.article-toolbar');if(!toolbar)return;
 var mobile=matchMedia('(max-width: 767px), (max-width: 1024px) and (pointer: coarse)');
 function mobileLayout(){document.documentElement.classList.toggle('is-mobile',mobile.matches);window.dispatchEvent(new Event('resize'));}
 if(mobile.addEventListener)mobile.addEventListener('change',mobileLayout);else mobile.addListener(mobileLayout);mobileLayout();
 function reserveToolbar(){
  var atEnd=mobile.matches&&scrollY+innerHeight>=document.documentElement.scrollHeight-2;
  document.documentElement.style.setProperty('--article-toolbar-space',Math.ceil(toolbar.getBoundingClientRect().height+12)+'px');
  if(atEnd)window.scrollTo(0,document.documentElement.scrollHeight);
 }
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(reserveToolbar).observe(toolbar);
 window.addEventListener('resize',reserveToolbar);reserveToolbar();
 var button=document.getElementById('article-share'),status=document.getElementById('article-share-status'),manual=document.getElementById('article-share-manual'),input=document.getElementById('article-share-url');
 var canonical=document.querySelector('link[rel="canonical"]'),title=document.querySelector('h1'),lede=document.querySelector('main article .lede');
 if(!canonical||!title)return;
 var url=canonical.href;button.hidden=false;
 function success(method){if(window.F90Analytics)window.F90Analytics.event('share_success',{article_id:toolbar.dataset.articleId,method:method});}
 async function copy(){
  try{if(!navigator.clipboard||!navigator.clipboard.writeText)throw new Error('unavailable');await navigator.clipboard.writeText(url);status.textContent='Ссылка скопирована';success('clipboard');}
  catch(_){status.textContent='Скопируйте ссылку из поля ниже';manual.hidden=false;input.value=url;input.focus({preventScroll:true});input.select();}
 }
 button.addEventListener('click',async function(){
  if(button.disabled)return;button.disabled=true;status.textContent='';manual.hidden=true;
  try{
   if(navigator.share){try{await navigator.share({title:title.textContent,text:lede?lede.textContent:'',url:url});success('native');}catch(e){if(!e||e.name!=='AbortError')await copy();}}
   else await copy();
  }finally{button.disabled=false;}
 });
})();
