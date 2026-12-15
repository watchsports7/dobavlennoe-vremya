(function(){
 var form=document.getElementById('login-form'),button=document.getElementById('login-submit'),status=document.getElementById('login-status');
 var visibility=document.getElementById('password-visibility');
 visibility.addEventListener('click',function(){var field=document.getElementById('login-password'),show=field.type==='password';field.type=show?'text':'password';visibility.textContent=show?'Скрыть пароль':'Показать пароль';visibility.setAttribute('aria-pressed',String(show));});
 form.addEventListener('submit',async function(e){
  e.preventDefault();button.disabled=true;status.textContent='Проверяем данные…';
  var user=document.getElementById('login-user').value.trim(),password=document.getElementById('login-password');
  try{
   var response=await fetch('/api/login',{method:'POST',headers:{'x-admin':'1','content-type':'application/json'},body:JSON.stringify({username:user,password:password.value,client:'web-form-v3'}),credentials:'same-origin',cache:'no-store'});
   password.value='';
   if(!response.ok){var detail=await response.json().catch(function(){return {};});throw Error(detail.error==='forbidden'?'Сервер отклонил проверку доступа (LOGIN_GUARD).':response.status===401||response.status===403?'Вход отклонён (LOGIN_CREDENTIALS). Проверка: '+(detail.incident||'нет кода; HTTP '+response.status)+'.':response.status===503&&detail.error==='password verification unavailable'?'Проверка пароля на сервере ещё не настроена (LOGIN_SETUP).':response.status===429||response.status===503?'Слишком много попыток. Подождите минуту.':'Сервер входа вернул ошибку '+response.status+'.');}
   var query=new URLSearchParams(location.search),next=new URL(query.get('next')||'/admin/',location.origin);
   if(next.origin!==location.origin||!next.pathname.startsWith('/admin/'))next=new URL('/admin/',location.origin);
   if(query.get('edit'))next.searchParams.set('edit',query.get('edit'));
   location.replace(next.href);
  }catch(err){password.value='';status.textContent=err.message||'Не удалось подключиться к серверу.';button.disabled=false;password.focus();}
 });
})();
