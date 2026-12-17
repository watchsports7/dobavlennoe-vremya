(function(){
 'use strict';
 if(location.origin!=='https://90plus.ru'||!document.querySelector('.top__bar'))return;
 var root,button,panel,status,values,period,updated,refresh,busy=false,lastTry=0,generation=0,retry=false;
 function ownerBrowser(){try{var tools=localStorage.getItem('f90-editor-tools');return localStorage.getItem('f90-analytics-excluded')==='1'||tools==='1'||tools==='off';}catch(_){return false;}}
 function remove(){generation++;if(root)root.remove();root=button=panel=status=values=period=updated=refresh=null;}
 function close(){if(panel){panel.hidden=true;button.setAttribute('aria-expanded','false');}}
 function mount(){
  if(root)return;
  root=document.createElement('aside');root.className='owner-counter';root.setAttribute('aria-label','Статистика администратора');
  root.innerHTML='<button class="owner-counter__badge" type="button" aria-expanded="false" aria-controls="owner-counter-panel">Статистика</button><section id="owner-counter-panel" class="owner-counter__panel" hidden><div class="owner-counter__head"><h2>Посещаемость · только вам</h2><button type="button" data-owner-close aria-label="Закрыть статистику">×</button></div><label>Период <select><option value="today">Сегодня</option><option value="yesterday">Вчера</option><option value="week">7 дней</option><option value="month">30 дней</option></select></label><p data-owner-status role="status"></p><div class="owner-counter__values"></div><p data-owner-updated></p><p>Без распознанных роботов и редакторских проверок. Посетители — уникальные браузеры по оценке Метрики. Учитываются только посетители, разрешившие аналитику. Данные поступают с задержкой.</p><div class="owner-counter__actions"><button type="button" data-owner-refresh>Обновить</button><a href="/admin/">Подробнее в админке</a></div></section>';
  button=root.querySelector('.owner-counter__badge');panel=root.querySelector('section');status=root.querySelector('[data-owner-status]');values=root.querySelector('.owner-counter__values');period=root.querySelector('select');updated=root.querySelector('[data-owner-updated]');refresh=root.querySelector('[data-owner-refresh]');
  button.addEventListener('click',function(){panel.hidden=!panel.hidden;button.setAttribute('aria-expanded',String(!panel.hidden));});
  root.querySelector('[data-owner-close]').addEventListener('click',function(){close();button.focus();});
  period.addEventListener('change',function(){load(true);});refresh.addEventListener('click',function(){load(true);});document.body.appendChild(root);
 }
 function render(data){
  mount();values.replaceChildren();status.textContent='';updated.textContent='';
  var name={today:'сегодня',yesterday:'вчера',week:'за 7 дней',month:'за 30 дней'}[period.value];
  if(data.state==='ready'&&data.totals){
   button.textContent='Посетители '+name+': '+(data.sampled?'≈ ':'')+data.totals.visitors.toLocaleString('ru-RU');
   [['visitors','Посетители'],['visits','Визиты'],['views','Просмотры']].forEach(function(item){var row=document.createElement('div'),number=document.createElement('strong'),label=document.createElement('span');number.textContent=(data.sampled?'≈ ':'')+data.totals[item[0]].toLocaleString('ru-RU');label.textContent=item[1];row.append(number,label);values.appendChild(row);});
   status.textContent='Период: '+date(data.from)+' — '+date(data.to)+'. Москва.';
   updated.textContent='Обновлено: '+new Date(data.updatedAt).toLocaleTimeString('ru-RU',{timeZone:'Europe/Moscow',hour:'2-digit',minute:'2-digit'})+' МСК. Кеш — до 5 минут.';
  }else if(data.state==='before_start'){
   button.textContent='Статистика: с '+date(data.since);status.textContent='Чистый учёт начинается '+date(data.since)+'. Старые смешанные посещения сюда не входят.';
  }else{
   button.textContent='Статистика: нет данных';
   status.textContent=data.state==='restricted'?'Метрика скрыла показатели за этот период. Это не означает нулевую посещаемость.':data.state==='not_configured'?'Чтение Метрики пока не подключено на сервере.':data.error||'Статистика временно недоступна.';
  }
 }
 function date(value){return new Date(value+'T12:00:00Z').toLocaleDateString('ru-RU');}
 async function load(force){
  if(!ownerBrowser()){remove();return;}
  if(document.hidden)return;
  if(busy){if(force)retry=true;return;}
  if(!force&&Date.now()-lastTry<15000)return;
  busy=true;lastTry=Date.now();var selected=period?period.value:'today',requestGeneration=generation;
  if(refresh){refresh.disabled=true;period.disabled=true;values.replaceChildren();button.textContent='Статистика…';status.textContent='Обновляем данные…';updated.textContent='';}
  try{
   var response=await fetch('/api/analytics?period='+selected,{headers:{'x-admin':'1'},credentials:'same-origin',cache:'no-store',redirect:'error'});
   if(requestGeneration!==generation||document.hidden)return;
   if(response.status===401||response.status===403){remove();return;}
   if(!response.ok){if(root)render({state:'unavailable'});return;}
   var data=await response.json();if(requestGeneration!==generation||document.hidden)return;if(!ownerBrowser()){remove();return;}render(data);
  }catch(_){if(root&&requestGeneration===generation)render({state:'unavailable'});}
  finally{busy=false;if(refresh){refresh.disabled=false;period.disabled=false;}if(retry){retry=false;load(true);}}
 }
 document.addEventListener('click',function(event){if(root&&!root.contains(event.target))close();});
 document.addEventListener('keydown',function(event){if(event.key==='Escape'&&panel&&!panel.hidden){close();button.focus();}});
 window.addEventListener('storage',function(event){if(event.key==='f90-analytics-excluded'||event.key==='f90-editor-tools'||event.key===null){remove();load(true);}});
 window.addEventListener('focus',function(){load(false);});
 document.addEventListener('visibilitychange',function(){if(document.hidden)remove();else load(true);});
 setInterval(function(){load(false);},300000);load(true);
})();
