(function(){
 var button=document.getElementById('content-review-button'),out=document.getElementById('content-review-output');if(!button)return;
 function text(s){return String(s||'').replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
 button.addEventListener('click',async function(){
  button.disabled=true;out.textContent='Проверка…';
  try{var r=await fetch('/api/review',{headers:{'x-admin':'1'},cache:'no-store'});if(!r.ok)throw Error('Не удалось получить отчёт. Обновите редактор.');var data=await r.json();
   var items=data.items.filter(function(i){return i.issues.length||i.rights==='needs-evidence';});
   out.innerHTML='<p>Проверено: '+data.items.length+'. Требуют внимания: '+items.length+'. Отчёт сам не меняет и не удаляет новости.</p><ul>'+items.map(function(i){return '<li><a href="/admin/?edit='+encodeURIComponent(i.id)+'">'+text(i.title)+'</a><p>'+text(i.issues.join('; '))+(i.rights==='needs-evidence'?' · Нужна проверка прав на медиа':'')+'</p></li>';}).join('')+'</ul>';
  }catch(e){out.textContent=e.message;}finally{button.disabled=false;}
 });
})();
