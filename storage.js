(function(){
 var button=document.getElementById('reset-preferences');
 if(!button)return;
 button.addEventListener('click',function(){
  try{localStorage.removeItem('f90-preferences');localStorage.removeItem('dv');localStorage.removeItem('f90-reader-v1');localStorage.removeItem('f90-text-size');document.getElementById('reset-status').textContent='Клубы, закладки, реакции и история чтения удалены; размер текста сброшен. Обновите открытые вкладки сайта.';}
  catch(_){document.getElementById('reset-status').textContent='Браузер не разрешил удалить настройки. Удалите данные сайта через настройки браузера.';}
 });
})();
