(function(){
 var list=document.getElementById('editorial-items'),status=document.getElementById('editorial-status'),items=[],revision='',urls=[];
 function node(tag,text){var el=document.createElement(tag);if(text!==undefined)el.textContent=text;return el;}
 async function request(url,data){var r=await fetch(url,{method:data?'POST':'GET',headers:{'x-admin':'1','content-type':'application/json'},body:data?JSON.stringify(data):undefined,cache:'no-store'});if(!/application\/json/.test(r.headers.get('content-type')||''))throw Error('Сессия редактора истекла. Войдите заново.');var value=await r.json();if(!r.ok)throw Error(value.error||'Ошибка сервера');return value;}
 function clearMedia(){urls.forEach(function(url){URL.revokeObjectURL(url);});urls=[];}
 function draw(){
  clearMedia();list.replaceChildren();
  items.forEach(function(item){
   var row=node('article');row.style.cssText='padding:14px;border:1px solid var(--line);border-radius:10px';row.append(node('h3',item.draft.title),node('p',(item.kind==='video'?'Видео · требуется просмотр':'Новость · требуется проверка')+(item.assessment?' · '+item.assessment.score+'/100':'')),node('p',item.reason),node('p','В очереди с '+new Date(item.receivedAt).toLocaleString('ru-RU')));
   var link=node('a','Открыть источник');if(/^https:\/\//.test(item.source.url)){link.href=item.source.url;link.target='_blank';link.rel='noopener';row.append(link);}
   var preview=node('div'),buttons=node('p'),open=node('button','Открыть черновик'),dismiss=node('button','Пропустить');open.type=dismiss.type='button';
   open.addEventListener('click',function(){document.dispatchEvent(new CustomEvent('editorial-draft',{detail:structuredClone(item.draft)}));});
   dismiss.addEventListener('click',async function(){dismiss.disabled=true;try{await request('/api/editorial',{action:'dismiss',id:item.id,revision:revision});await refresh();}catch(e){status.textContent=e.message;}finally{dismiss.disabled=false;}});
   if(item.kind==='video'&&item.draft.clip){var play=node('button','Посмотреть ролик');play.type='button';play.addEventListener('click',async function(){play.disabled=true;try{var r=await fetch('/api/editorial-media?id='+encodeURIComponent(item.id),{headers:{'x-admin':'1'},cache:'no-store'});if(!r.ok||!/video\/mp4/.test(r.headers.get('content-type')||''))throw Error('Не удалось загрузить ролик. Обновите очередь.');var url=URL.createObjectURL(await r.blob());urls.push(url);var video=node('video');video.controls=true;video.playsInline=true;video.src=url;video.style.cssText='max-width:100%;max-height:420px';preview.replaceChildren(video);}catch(e){status.textContent=e.message;}finally{play.disabled=false;}});buttons.append(play);}
   buttons.append(open,dismiss);row.append(buttons,preview);list.append(row);
  });
  status.textContent=items.length?'На проверке: '+items.length+'. Для публикации откройте черновик, проверьте текст и нажмите «Сохранить на сайт».':'Очередь пуста. Материалы появятся после следующего сбора бота.';
 }
 async function refresh(){try{var d=await request('/api/editorial');items=d.items;revision=d.revision;draw();}catch(e){status.textContent=e.message;}}
 document.getElementById('editorial-refresh').addEventListener('click',refresh);document.addEventListener('editorial-published',refresh);refresh();
})();
