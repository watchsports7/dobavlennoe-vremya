(function(){
 var button=document.getElementById('reset-preferences');
 if(!button)return;
 button.addEventListener('click',function(){
  try{localStorage.removeItem('f90-preferences');localStorage.removeItem('dv');document.getElementById('reset-status').textContent='Клубы, закладки и реакции удалены. Обновите открытые вкладки сайта.';}
  catch(_){document.getElementById('reset-status').textContent='Браузер не разрешил удалить настройки. Удалите данные сайта через настройки браузера.';}
 });
})();
