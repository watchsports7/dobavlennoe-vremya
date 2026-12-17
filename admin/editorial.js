(function(){
 var list=document.getElementById('editorial-items'),status=document.getElementById('editorial-status'),filters=document.getElementById('editorial-filters'),items=[],revision='',urls=[],selected='all';
 if(!list)return;
 function node(tag,text){var el=document.createElement(tag);if(text!==undefined)el.textContent=text;return el;}
 async function request(url,data){var r=await fetch(url,{method:data?'POST':'GET',headers:{'x-admin':'1','content-type':'application/json'},body:data?JSON.stringify(data):undefined,cache:'no-store'});if(!/application\/json/.test(r.headers.get('content-type')||''))throw Error('Сессия редактора истекла. Войдите заново.');var value=await r.json();if(!r.ok)throw Error(value.error||'Ошибка сервера');return value;}
 function clearMedia(){urls.forEach(function(url){URL.revokeObjectURL(url);});urls=[];}
 function button(label,action){var el=node('button',label);el.type='button';el.addEventListener('click',action);return el;}
 function matches(item,filter){return filter==='all'||(filter==='video'?item.kind==='video':item.review?.category===filter);}
 function draw(){
  clearMedia();list.replaceChildren();filters.replaceChildren();
  [['all','Все'],['sensitive','Спорные'],['conflict','Расхождения'],['incomplete','Дополнить'],['video','Видео'],['other','Прочее']].forEach(function(group){var count=items.filter(function(i){return matches(i,group[0]);}).length;var b=button(group[1]+' · '+count,function(){selected=group[0];draw();});b.setAttribute('aria-pressed',String(selected===group[0]));filters.append(b);});
  var visible=items.filter(function(i){return matches(i,selected);}).slice().sort(function(a,b){return (a.review?.priority??40)-(b.review?.priority??40)||(Date.parse(b.receivedAt)||0)-(Date.parse(a.receivedAt)||0);});
  visible.forEach(function(item){
   var info=item.review||{},row=node('article');row.className='editorial-card';
   var badge=node('span',info.label||'Проверить текст');badge.className='editorial-badge';row.append(badge,node('h3',item.draft.title),node('p','Причина: '+item.reason),node('p',info.action||'Проверьте источник и главный ответ.'));
   var meta=node('p',(item.draft.rubric?item.draft.rubric+' · ':'')+(item.source?.name||'Источник')+' · '+new Date(item.receivedAt).toLocaleString('ru-RU'));meta.className='hint';row.append(meta);
   var evidence=node('p',info.evidence||'Чтение полной статьи не зафиксировано');evidence.className='hint';row.append(evidence);
   if(/^https:\/\//i.test(item.source?.url||'')){var link=node('a','Открыть источник');link.href=item.source.url;link.target='_blank';link.rel='noopener noreferrer';row.append(link);}
   (info.related||[]).forEach(function(related){
    var box=node('div');box.className='editorial-related';box.append(node('strong',related.exact?'Эта публикация уже есть на сайте':'Возможно, это уточнение опубликованной новости'),node('p',related.title));
    if(/^\/news\/[a-zA-Z0-9_-]+\.html$/.test(related.url)){var a=node('a','Сравнить с публикацией');a.href=related.url;a.target='_blank';a.rel='noopener noreferrer';box.append(a);}
    if(related.inFeed)box.append(button('Редактировать существующую',function(){document.dispatchEvent(new CustomEvent('editorial-existing',{detail:{id:related.id,title:related.title}}));}));
    box.append(node('p','Если это дополнение, обновите существующую статью, затем уберите повтор из очереди.'));row.append(box);
   });
   var details=node('details');details.append(node('summary','Черновик и исходный анонс'),node('h4','Лид'),node('p',item.draft.lede||'Главный ответ ещё не заполнен.'),node('h4','Событие'));
   (item.draft.body||[]).forEach(function(p){details.append(node('p',p));});
   details.append(node('h4','Бэкграунд'));if(!item.draft.background?.length)details.append(node('p','Не добавлен.'));(item.draft.background||[]).forEach(function(p){details.append(node('p',p));});
   details.append(node('h4','Исходный анонс'),node('p',item.teaser||'Анонс не сохранён.'));
   if(item.assessment)details.append(node('p','Значимость: '+item.assessment.score+'/100. Балл не подтверждает достоверность.'));
   row.append(details);
   var preview=node('div'),buttons=node('div');buttons.className='editorial-actions';
   var open=button('Открыть черновик',function(){document.dispatchEvent(new CustomEvent('editorial-draft',{detail:{draft:structuredClone(item.draft),reason:item.reason,review:info}}));});
   var dismiss=button('Убрать из очереди',async function(){dismiss.disabled=true;try{await request('/api/editorial',{action:'dismiss',id:item.id,revision:revision});await refresh();}catch(e){status.textContent=e.message;}finally{dismiss.disabled=false;}});
   if(item.kind==='video'&&item.draft.clip){var play=button('Посмотреть ролик',async function(){play.disabled=true;try{var r=await fetch('/api/editorial-media?id='+encodeURIComponent(item.id),{headers:{'x-admin':'1'},cache:'no-store'});if(!r.ok||!/video\/mp4/.test(r.headers.get('content-type')||''))throw Error('Не удалось загрузить ролик. Обновите очередь.');var url=URL.createObjectURL(await r.blob());urls.push(url);var video=node('video');video.controls=true;video.playsInline=true;video.src=url;video.style.cssText='max-width:100%;max-height:420px';preview.replaceChildren(video);}catch(e){status.textContent=e.message;}finally{play.disabled=false;}});buttons.append(play);}
   buttons.append(open,dismiss);row.append(buttons,preview);list.append(row);
  });
  if(!visible.length)list.append(node('p',items.length?'В этом разделе материалов нет.':'Очередь пуста.'));
  status.textContent='Показано '+visible.length+' из '+items.length+'. Сначала — материалы с дополнительными основаниями для проверки. Открытие черновика не публикует его.';
 }
 async function refresh(){try{var d=await request('/api/editorial');items=d.items;revision=d.revision;draw();}catch(e){status.textContent=e.message;}}
 document.getElementById('editorial-refresh').addEventListener('click',refresh);document.addEventListener('editorial-published',refresh);refresh();
})();
