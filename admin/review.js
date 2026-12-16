(function(){
 var button=document.getElementById('content-review-button'),out=document.getElementById('content-review-output');if(!button)return;
 function text(s){return String(s||'').replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
 function list(items,explain){return '<ul>'+items.map(function(i){return '<li><a href="/admin/?edit='+encodeURIComponent(i.id)+'">'+text(i.title)+'</a><p>'+text(explain(i))+'</p></li>';}).join('')+'</ul>';}
 button.addEventListener('click',async function(){
  button.disabled=true;out.textContent='Проверка…';
  try{var r=await fetch('/api/review',{headers:{'x-admin':'1'},cache:'no-store'});if(!r.ok)throw Error('Не удалось получить отчёт. Обновите редактор.');var data=await r.json();
   var active=data.items.filter(function(i){return !i.supersededBy;}),issues=active.filter(function(i){return i.issues.length;}),rights=active.filter(function(i){return i.rights==='needs-evidence';}),warnings=active.filter(function(i){return i.warnings&&i.warnings.length;});
   out.innerHTML='<p>Активных публикаций: '+active.length+'. Проверить тексты: '+issues.length+'. Проверить права на медиа: '+rights.length+'. Объединённых публикаций: '+(data.items.length-active.length)+'. Отчёт сам не меняет новости.</p>'+
    '<h3>Тексты и источники</h3>'+(issues.length?list(issues,function(i){return i.issues.join('; ');}):'<p>Замечаний по выполненным проверкам нет.</p>')+
    '<h3>Права на медиа</h3>'+(rights.length?list(rights,function(){return 'Нужно указать и подтвердить основание использования медиа.';}):'<p>Нет материалов без записи об основании. Подтверждающие документы проверяются отдельно.</p>')+
    '<details><summary>Проверки с ограничениями и скрытые повторы: '+warnings.length+'</summary>'+list(warnings,function(i){return i.warnings.join('; ');})+'</details>';
  }catch(e){out.textContent=e.message;}finally{button.disabled=false;}
 });
})();
