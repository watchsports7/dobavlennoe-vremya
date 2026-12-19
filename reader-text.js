(function(){
 'use strict';
 var sheet=document.getElementById('sheet'),article=document.querySelector('.article-page main>article'),surface=sheet||article;
 if(!surface)return;
 var key='f90-text-size',labels=['Обычный текст','Увеличенный текст','Крупный текст'],size=0;
 function valid(value){return ['0','1','2'].indexOf(value)>=0?Number(value):0;}
 function read(){try{return valid(localStorage.getItem(key));}catch(_){return null;}}
 var controls=document.createElement('div');controls.className='reader-text-controls';controls.setAttribute('role','group');controls.setAttribute('aria-label','Размер текста новости');
 controls.innerHTML='<span class="reader-text-label">Размер текста</span><button type="button" data-text-step="-1" aria-label="Уменьшить текст">А−</button><button type="button" data-text-step="1" aria-label="Увеличить текст">А+</button><span class="reader-text-status" role="status" aria-live="polite"></span>';
 var notice=document.createElement('p');notice.className='reader-text-notice';notice.hidden=true;notice.setAttribute('role','status');
 if(sheet){var head=sheet.querySelector('.sheet__head');head.appendChild(controls);head.after(notice);}
 else{var meta=article.querySelector('.meta');(meta||article.querySelector('h1')).after(controls);controls.after(notice);}
 var decrease=controls.querySelector('[data-text-step="-1"]'),increase=controls.querySelector('[data-text-step="1"]'),status=controls.querySelector('.reader-text-status');
 function anchor(){
  if(sheet&&!sheet.open)return null;
  var inner=sheet&&sheet.querySelector('.sheet__inner'),edge=inner?Math.max(inner.getBoundingClientRect().top,sheet.querySelector('.sheet__head').getBoundingClientRect().bottom):0;
  var bottom=inner?inner.getBoundingClientRect().bottom:innerHeight;
  var paragraphs=surface.querySelectorAll(sheet?'.sheet__lede,.sheet__body p':':scope>p:not(.meta):not(.source):not(.reader-text-notice)');
  for(var i=0;i<paragraphs.length;i++){var rect=paragraphs[i].getBoundingClientRect();if(rect.bottom>edge&&rect.top<bottom)return {node:paragraphs[i],top:rect.top,inner:inner};}
  return null;
 }
 function restore(saved){
  if(saved){var delta=saved.node.getBoundingClientRect().top-saved.top;if(saved.inner)saved.inner.scrollTop+=delta;else window.scrollBy({top:delta,behavior:'instant'});}
 }
 function apply(next,keepPlace,announce){
  var saved=keepPlace?anchor():null;
  size=next;surface.dataset.readerSize=String(size);decrease.disabled=size===0;increase.disabled=size===2;
  controls.title=labels[size];if(announce)status.textContent=labels[size];
  restore(saved);
 }
 apply(read()||0,false,false);
 controls.addEventListener('pointerdown',function(e){var button=e.target.closest('[data-text-step]');if(button&&!button.disabled&&e.button===0&&e.isPrimary!==false){e.preventDefault();button.focus({preventScroll:true});}});
 controls.addEventListener('click',function(e){
  var button=e.target.closest('[data-text-step]');if(!button||button.disabled)return;
  var saved=anchor();apply(Math.max(0,Math.min(2,size+Number(button.dataset.textStep))),false,true);
  try{if(size===0)localStorage.removeItem(key);else localStorage.setItem(key,String(size));notice.hidden=true;notice.textContent='';}
  catch(_){notice.textContent='Размер изменён. Браузер не разрешил сохранить его для следующего посещения.';notice.hidden=false;}
  restore(saved);
 });
 window.addEventListener('storage',function(e){if(e.key===key||e.key===null){var saved=anchor();apply(valid(e.newValue),false,true);notice.hidden=true;notice.textContent='';restore(saved);}});
 window.addEventListener('pageshow',function(e){if(e.persisted){var saved=read();if(saved!==null)apply(saved,true,false);}});
})();
