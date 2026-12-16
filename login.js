(function(){
 var form=document.getElementById('login-form'),button=document.getElementById('login-submit'),status=document.getElementById('login-status');
 var recovery=new URLSearchParams(location.hash.slice(1)).get('recover'),repeat;
 if(recovery){
  history.replaceState(null,'',location.pathname+location.search);
  document.querySelector('h1').textContent='Восстановление доступа';
  document.getElementById('login-user').readOnly=true;
  var field=document.getElementById('login-password');field.autocomplete='new-password';field.minLength=12;field.maxLength=128;
  document.querySelector('label[for="login-password"]').textContent='Новый пароль — от 12 символов';
  var label=document.createElement('label');label.htmlFor='login-repeat';label.textContent='Повторите новый пароль';
  repeat=document.createElement('input');repeat.id='login-repeat';repeat.type='password';repeat.autocomplete='new-password';repeat.required=true;repeat.minLength=12;repeat.maxLength=128;
  form.insertBefore(label,button);form.insertBefore(repeat,button);button.textContent='Сохранить пароль и войти';
  document.querySelector('p.meta').textContent='Одноразовая ссылка действует 10 минут. Новый пароль задаётся только здесь, на сайте.';
 }
 var visibility=document.getElementById('password-visibility');
 visibility.addEventListener('click',function(){var field=document.getElementById('login-password'),show=field.type==='password';field.type=show?'text':'password';visibility.textContent=show?'Скрыть пароль':'Показать пароль';visibility.setAttribute('aria-pressed',String(show));});
 form.addEventListener('submit',async function(e){
  e.preventDefault();button.disabled=true;status.textContent='Проверяем данные…';
  var user=document.getElementById('login-user').value.trim(),password=document.getElementById('login-password');
  if(recovery&&password.value!==repeat.value){status.textContent='Пароли не совпадают.';button.disabled=false;return;}
  try{
   var response=await fetch(recovery?'/api/recover':'/api/login',{method:'POST',headers:{'x-admin':'1','content-type':'application/json'},body:JSON.stringify(recovery?{token:recovery,password:password.value}:{username:user,password:password.value,client:'web-form-v3'}),credentials:'same-origin',cache:'no-store'});
   password.value='';
   if(repeat)repeat.value='';
   if(recovery&&!response.ok){var issue=await response.json().catch(function(){return {};});throw Error(issue.error==='recovery invalid'?'Ссылка истекла или уже использована. Получите новую через SSH.':issue.error==='password requirements'?'Пароль должен содержать от 12 символов и занимать не более 128 байт, без переноса строки.':'Восстановление не завершено. Код HTTP: '+response.status+'.');}
   if(!response.ok){var detail=await response.json().catch(function(){return {};});throw Error(detail.error==='forbidden'?'Сервер отклонил проверку доступа (LOGIN_GUARD).':response.status===401||response.status===403?'Вход отклонён (LOGIN_CREDENTIALS). Проверка: '+(detail.incident||'нет кода; HTTP '+response.status)+'.':response.status===503&&detail.error==='password verification unavailable'?'Проверка пароля на сервере ещё не настроена (LOGIN_SETUP).':response.status===429||response.status===503?'Слишком много попыток. Подождите минуту.':'Сервер входа вернул ошибку '+response.status+'.');}
   try{localStorage.setItem('f90-analytics-excluded','1');}catch(_){}
   var query=new URLSearchParams(location.search),next=new URL(query.get('next')||'/admin/',location.origin);
   if(next.origin!==location.origin||!next.pathname.startsWith('/admin/'))next=new URL('/admin/',location.origin);
   if(query.get('edit'))next.searchParams.set('edit',query.get('edit'));
   location.replace(next.href);
  }catch(err){password.value='';if(repeat)repeat.value='';status.textContent=err.message||'Не удалось подключиться к серверу.';button.disabled=false;password.focus();}
 });
})();
