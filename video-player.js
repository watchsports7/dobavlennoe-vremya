(function(){
 'use strict';
 var players=new WeakMap();
 function fullscreen(video){return document.fullscreenElement===video||document.fullscreenElement===video.parentElement||video.webkitDisplayingFullscreen;}
 var observer=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(function(entries){entries.forEach(function(entry){var state=players.get(entry.target);if(!state)return;state.visible=entry.isIntersecting&&entry.intersectionRatio>=.1;if(!state.visible&&!fullscreen(entry.target))entry.target.pause();});},{threshold:[0,.1]});
 function attach(container){
  container.querySelectorAll('video[data-news-video]').forEach(function(video){
   if(players.has(video))return;
   var wrapper=document.createElement('div');wrapper.className='news-video';video.before(wrapper);wrapper.appendChild(video);
   var status=document.createElement('p');status.className='news-video__status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.hidden=true;wrapper.appendChild(status);
   var retry=document.createElement('button');retry.type='button';retry.className='news-video__retry';retry.textContent='Повторить загрузку';retry.hidden=true;wrapper.appendChild(retry);
   var state={live:true,visible:true,timer:null,attempt:0,resume:0};players.set(video,state);
   function clearTimer(){clearTimeout(state.timer);state.timer=null;}
   function message(text,canRetry){if(!state.live)return;status.textContent=text;status.hidden=!text;retry.hidden=!canRetry;}
   function ready(){clearTimer();retry.disabled=false;message('',false);}
   function loading(){
    if(!state.live)return;clearTimer();message('Видео загружается…',false);
    state.timer=setTimeout(function(){retry.disabled=false;message('Загрузка занимает больше времени. Можно попробовать ещё раз.',true);},12000);
   }
   function failed(){clearTimer();retry.disabled=false;message(navigator.onLine===false?'Нет связи. Повторите загрузку после подключения.':'Не удалось загрузить видео. Попробуйте ещё раз.',true);}
   video.addEventListener('waiting',loading);video.addEventListener('stalled',function(){if(!video.paused)loading();});
   video.addEventListener('play',function(){if(video.readyState<3)loading();});
   video.addEventListener('playing',ready);video.addEventListener('canplay',ready);video.addEventListener('error',failed);
   video.addEventListener('pause',function(){clearTimer();if(!video.error)message('',false);});video.addEventListener('ended',ready);
   video.addEventListener('loadedmetadata',function(){
    if(video.videoWidth>0&&video.videoHeight>0)video.style.aspectRatio=video.videoWidth+'/'+video.videoHeight;
    if(state.resume>0&&Number.isFinite(video.duration)){video.currentTime=Math.min(state.resume,Math.max(0,video.duration-.1));state.resume=0;}
   });
   video.addEventListener('webkitendfullscreen',function(){if(!state.visible)video.pause();});
   retry.addEventListener('click',function(){
    if(!state.live||retry.disabled)return;if(navigator.onLine===false){failed();return;}
    var attempt=++state.attempt;state.resume=Number.isFinite(video.currentTime)?video.currentTime:0;retry.disabled=true;loading();video.load();
    Promise.resolve(video.play()).catch(function(error){if(!state.live||attempt!==state.attempt||error?.name==='AbortError')return;if(error?.name==='NotAllowedError'){clearTimer();message('Нажмите кнопку воспроизведения в плеере.',false);}else failed();}).finally(function(){if(state.live&&attempt===state.attempt)retry.disabled=false;});
   });
   state.release=function(){state.live=false;state.attempt++;clearTimer();if(observer)observer.unobserve(video);video.pause();video.removeAttribute('src');video.load();};
   if(observer)observer.observe(video);
  });
 }
 function release(container){container.querySelectorAll('video[data-news-video]').forEach(function(video){var state=players.get(video);if(state)state.release();});}
 function pauseAll(){document.querySelectorAll('video').forEach(function(video){video.pause();});}
 document.addEventListener('play',function(event){if(event.target.tagName==='VIDEO')document.querySelectorAll('video').forEach(function(video){if(video!==event.target)video.pause();});},true);
 document.addEventListener('visibilitychange',function(){if(document.hidden)pauseAll();});window.addEventListener('pagehide',pauseAll);
 document.addEventListener('fullscreenchange',function(){document.querySelectorAll('video[data-news-video]').forEach(function(video){var state=players.get(video);if(state&&!state.visible&&!fullscreen(video))video.pause();});});
 window.F90Player={attach:attach,release:release,pauseAll:pauseAll};attach(document);
})();
