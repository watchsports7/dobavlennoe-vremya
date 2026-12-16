(function(){
 'use strict';
 var el=function(id){return document.getElementById(id);},period=el('stats-period'),button=el('stats-refresh'),status=el('stats-status'),details=el('stats-details'),cards=el('stats-values');
 function date(s){return new Date(s+'T12:00:00Z').toLocaleDateString('ru-RU');}
 function render(d){
  cards.replaceChildren();details.textContent='';
  if(d.since)details.textContent='Учёт с '+date(d.since)+'. Период: '+date(d.from)+' — '+date(d.to)+'. Время — Москва.';
  if(d.state==='before_start'){status.textContent='За этот период чистый учёт ещё не начался. Начало — '+date(d.since)+'. Старые редакторские посещения сюда не включаются.';details.textContent='';return;}
  if(d.state==='not_configured'){status.textContent='Нужно подключить чтение статистики Метрики на сервере. Данные пока не получены.';return;}
  if(d.state==='restricted'){status.textContent='Метрика скрыла показатели для этого периода из-за ограничений детализации. Это не означает нулевую посещаемость.';return;}
  if(d.state!=='ready'||!d.totals){status.textContent=d.error||'Статистику пока получить не удалось.';return;}
  [['visitors','Посетители'],['visits','Визиты'],['views','Просмотры']].forEach(function(item){var card=document.createElement('div'),number=document.createElement('strong'),label=document.createElement('span');card.className='stats-value';number.textContent=(d.sampled?'≈ ':'')+d.totals[item[0]].toLocaleString('ru-RU');label.textContent=item[1];card.append(number,label);cards.appendChild(card);});
  status.textContent='Без распознанных роботов. Обновлено: '+new Date(d.updatedAt).toLocaleString('ru-RU',{timeZone:'Europe/Moscow'})+' (Москва).'+(d.cached?' Ответ из кеша, до 5 минут.':'');
 }
 async function refresh(){button.disabled=true;period.disabled=true;status.textContent='Получаем статистику…';cards.replaceChildren();details.textContent='';try{var r=await fetch('/api/analytics?period='+encodeURIComponent(period.value),{headers:{'x-admin':'1'},credentials:'same-origin',cache:'no-store'});if(r.status===401){status.textContent='Сессия редактора завершилась. Войдите в админку заново.';return;}if(!r.ok)throw Error('Не удалось загрузить статистику.');render(await r.json());}catch(e){status.textContent=e.message||'Не удалось загрузить статистику.';}finally{button.disabled=false;period.disabled=false;}}
 period.addEventListener('change',refresh);button.addEventListener('click',refresh);refresh();
})();
