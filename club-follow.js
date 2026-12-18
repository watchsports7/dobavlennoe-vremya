(function(){
 var b=document.querySelector('[data-follow-club]');if(!b)return;
 var nav=document.querySelector('.club-section-nav');
 function markSection(){
  if(!nav)return;
  var id;try{id=decodeURIComponent(location.hash.slice(1));}catch(_){id='';}
  var target=document.getElementById(id),section=target&&target.closest('.club-section'),key=section?section.id:'';
  if(!key){var first=nav.querySelector('a');key=first&&first.hash.slice(1);}
  nav.querySelectorAll('a').forEach(function(a){if(a.hash==='#'+key)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
 }
 window.addEventListener('hashchange',markSection);markSection();
 var id=b.dataset.followClub,prefs;
 function read(){try{prefs=JSON.parse(localStorage.getItem('f90-preferences')||'{}');}catch(_){prefs={};}if(!prefs||typeof prefs!=='object'||Array.isArray(prefs))prefs={};if(!Array.isArray(prefs.clubs))prefs.clubs=[];}
 function draw(){var on=prefs.clubs.indexOf(id)>=0;b.setAttribute('aria-pressed',String(on));b.textContent=on?'В моих клубах ✓':'В мои клубы';}
 read();draw();
 window.addEventListener('storage',function(){read();draw();});
 b.addEventListener('click',function(){read();var at=prefs.clubs.indexOf(id);if(at>=0)prefs.clubs.splice(at,1);else {prefs.clubs.push(id);if(window.F90Analytics)window.F90Analytics.event('club_follow',{club_id:id});}try{localStorage.setItem('f90-preferences',JSON.stringify(prefs));draw();document.querySelector('.follow-status').textContent=at>=0?'Команда удалена из ваших клубов.':'Команда добавлена. Её новости появятся в разделе «Мои клубы».';}catch(_){document.querySelector('.follow-status').textContent='Браузер не разрешает сохранить выбор.';}});
})();
