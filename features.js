(function () {
  'use strict';
  var clubs = window.CLUBS || [], prefs;
  function readPrefs(){try{prefs=JSON.parse(localStorage.getItem('f90-preferences')||'{}');}catch(_){prefs={};}if(!prefs||typeof prefs!=='object'||Array.isArray(prefs))prefs={};if(!Array.isArray(prefs.clubs))prefs.clubs=[];}
  readPrefs();
  var query = '', searchTimer, composing=false;
  var esc = function (s) { return String(s || '').replace(/[&<>"']/g, function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); };
  function norm(s) { return String(s || '').toLowerCase().replace(/ё/g,'е').replace(/[«»"“”]/g,'').replace(/\s+/g,' ').trim(); }
  function clubMatch(a,c) { return F90ClubMatching.matches(a,c); }

  function articleClubs(a) { return clubs.filter(function(c){return clubMatch(a,c);}); }
  function selected(a) { return articleClubs(a).some(function(c){return prefs.clubs.indexOf(c.id)>=0;}); }
  function matches(a) { if(!query)return true; var h=norm([a.title,a.lede,a.league,a.rubric,a.cat,(a.body||[]).concat(a.background||[]).join(' ')].join(' '));return norm(query).split(' ').every(function(w){return h.indexOf(w)>=0;}); }
  function changed(){window.dispatchEvent(new Event('feed-settings'));}
  function persist(){try{localStorage.setItem('f90-preferences',JSON.stringify(prefs));document.getElementById('club-save-status').textContent='';}catch(_){document.getElementById('club-save-status').textContent='Не удалось сохранить выбор в браузере. Сейчас он действует только на этой странице.';}changed();}
  function time(a){
    var d=new Date(a.added);if(!a.added||!Number.isFinite(+d))return '';
    var clock=d.toLocaleTimeString('ru-RU',{timeZone:'Europe/Moscow',hour:'2-digit',minute:'2-digit',hour12:false});
    var label='Опубликовано: '+d.toLocaleString('ru-RU',{timeZone:'Europe/Moscow',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false})+' МСК';
    return '<time class="card-time" datetime="'+esc(a.added)+'" title="'+esc(label)+'" aria-label="'+esc(label)+'">'+esc(clock)+'</time>';
  }
  function mark(a){var rumor=a.isRumor===true||a.cat==='Слух'||/^(слух|по данным)(?:\s|:)/i.test(a.title||'');if(rumor&&a.cat!=='Слух')return '<span class="editorial-mark is-rumor">Слух</span>';if(!rumor&&a.confirmed===true)return '<span class="editorial-mark">Подтверждено</span>';return '';}
  function art(a){
    if(a.img||a.photo||['telegram','video','table','tour','match','transfer','stat','quote'].indexOf(a.type)>=0)return '';
    var hit=articleClubs(a).slice(0,2);
    var kind=a.cat==='Судейство'?'referee':a.cat==='Слух'?'rumor':a.cat==='Трансфер'?'transfer':a.type;
    var label={transfer:'Трансферы',injury:'Здоровье игроков',referee:'Судейство',rumor:'Трансферный радар'}[kind]||'События футбола';
    var icon={transfer:'↗',injury:'+',referee:'▯',rumor:'?'}[kind]||'●';
    var teams=hit.map(function(c){return '<span class="event-club">'+(/^https:\/\/pictures\.cdn\.sports\.ru\//.test(c.logo||'')?'<img src="'+esc(c.logo)+'" alt="" loading="lazy" onerror="this.hidden=true">':'')+'<b>'+esc(c.name)+'</b></span>';}).join('<span class="event-separator">·</span>');
    return '<div class="news-art art--'+esc(kind)+'" aria-hidden="true"><div class="event-heading"><span>'+esc(label)+'</span><span class="event-icon">'+icon+'</span></div><div class="event-clubs">'+(teams||'<b class="event-league">'+esc(a.league||a.rubric||'Футбол')+'</b>')+'</div></div>';
  }

  var dialog=document.getElementById('clubs-dialog'), grid=document.getElementById('club-options'), search=document.getElementById('club-query');
  var region=document.getElementById('club-region'),onlySelected=document.getElementById('club-selected-only'),phone=matchMedia('(max-width: 767px), (max-width: 1024px) and (pointer: coarse)');
  // Reuse the same navigation and saved-news button in the phone dialog.
  var menu=document.querySelector('.site-menu'),menuTrigger=menu.querySelector('summary'),menuNav=menu.querySelector('nav'),menuDialog=document.getElementById('site-menu-dialog'),menuHome=document.createComment('site navigation');menuNav.before(menuHome);
  function returnMenu(){menuHome.after(menuNav);menu.open=false;if(phone.matches)menuTrigger.setAttribute('aria-expanded','false');}
  function closeMenu(){menu.open=false;if(menuDialog.open)menuDialog.close();returnMenu();}
  function fitMenu(){if(menuDialog.open){var vv=window.visualViewport;menuDialog.style.maxHeight=Math.max(120,(vv?vv.height:innerHeight)-16)+'px';menuDialog.style.bottom=(vv?Math.max(0,innerHeight-vv.height-vv.offsetTop):0)+'px';}}
  function syncMenu(){
    if(phone.matches){menu.open=false;menuTrigger.setAttribute('aria-haspopup','dialog');menuTrigger.setAttribute('aria-controls','site-menu-dialog');menuTrigger.setAttribute('aria-expanded',String(menuDialog.open));fitMenu();}
    else{closeMenu();menuTrigger.removeAttribute('aria-haspopup');menuTrigger.removeAttribute('aria-controls');menuTrigger.removeAttribute('aria-expanded');}
  }
  menuTrigger.addEventListener('click',function(e){if(!phone.matches)return;e.preventDefault();menu.open=false;menuDialog.querySelector('.mobile-menu__body').appendChild(menuNav);menuDialog.showModal();menuTrigger.setAttribute('aria-expanded','true');fitMenu();});
  document.getElementById('site-menu-close').addEventListener('click',closeMenu);
  menuDialog.addEventListener('close',function(){returnMenu();if(!document.querySelector('dialog[open]'))menuTrigger.focus({preventScroll:true});});
  menuDialog.addEventListener('click',function(e){if(e.target===menuDialog)closeMenu();});
  menuDialog.addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeMenu();}});
  menuNav.addEventListener('click',function(e){if(e.target.closest('a,button'))closeMenu();},{capture:true});
  document.addEventListener('click',function(e){if(menu.open&&e.composedPath().indexOf(menu)<0)menu.open=false;});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&menu.open){e.preventDefault();e.stopImmediatePropagation();menu.open=false;menuTrigger.focus({preventScroll:true});}});
  window.addEventListener('open-feed-tools',closeMenu);window.addEventListener('resize',fitMenu);if(phone.addEventListener)phone.addEventListener('change',syncMenu);else phone.addListener(syncMenu);
  if(window.visualViewport){visualViewport.addEventListener('resize',fitMenu);visualViewport.addEventListener('scroll',fitMenu);}syncMenu();
  region.innerHTML='<option value="Все">Все страны</option>'+Array.from(new Set(clubs.map(function(c){return c.rubric;}).filter(Boolean))).sort(function(a,b){return a.localeCompare(b,'ru');}).map(function(r){return '<option value="'+esc(r)+'">'+esc(r)+'</option>';}).join('');
  function countClubs(){document.getElementById('club-count').textContent='Выбрано: '+prefs.clubs.length;}
  function drawClubs(){
    var text=norm(search.value),items=clubs.filter(function(c){return (region.value==='Все'||c.rubric===region.value)&&(!onlySelected.checked||prefs.clubs.indexOf(c.id)>=0)&&(!text||norm([c.name,c.rubric].concat(c.aliases||[]).join(' ')).indexOf(text)>=0);}).slice().sort(function(a,b){return a.name.localeCompare(b.name,'ru');});
    grid.innerHTML=items.map(function(c){return '<label class="club-option"><input type="checkbox" value="'+esc(c.id)+'" '+(prefs.clubs.indexOf(c.id)>=0?'checked':'')+'>'+(c.logo?'<img src="'+esc(c.logo)+'" alt="" loading="lazy" onerror="this.hidden=true">':'')+'<span>'+esc(c.name)+'<small>'+esc(c.rubric)+'</small></span></label>';}).join('')||'<p class="club-finder-empty">'+(onlySelected.checked?'Среди выбранных команд ничего не найдено.':'Команда не найдена.')+' Измените поиск или фильтры.</p>';
    document.getElementById('club-results').textContent='Найдено команд: '+items.length;countClubs();
  }
  function fitClubs(){if(!dialog.open)return;var vv=window.visualViewport,height=vv?vv.height:innerHeight;dialog.style.maxHeight=Math.max(120,Math.min(height-16,phone.matches?height:innerHeight*.9))+'px';dialog.style.bottom=phone.matches?(vv?Math.max(0,innerHeight-vv.height-vv.offsetTop):0)+'px':'';}
  function openClubs(){search.value='';region.value='Все';onlySelected.checked=false;drawClubs();dialog.showModal();fitClubs();dialog.querySelector('.preferences__body').scrollTop=0;}
  document.getElementById('clubs-button').addEventListener('click',openClubs);
  document.getElementById('clubs-done').addEventListener('click',function(){dialog.close();});
  document.getElementById('clubs-close').addEventListener('click',function(){dialog.close();});
  document.getElementById('clubs-reset').addEventListener('click',function(){prefs.clubs=[];search.value='';region.value='Все';onlySelected.checked=false;persist();drawClubs();});
  grid.addEventListener('change',function(e){if(!e.target.matches('input[type="checkbox"]'))return;var id=e.target.value;if(e.target.checked){if(window.F90Analytics)window.F90Analytics.event('club_follow',{club_id:id});if(prefs.clubs.indexOf(id)<0)prefs.clubs.push(id);}else prefs.clubs=prefs.clubs.filter(function(x){return x!==id;});persist();if(onlySelected.checked){drawClubs();onlySelected.focus({preventScroll:true});}else countClubs();});
  search.addEventListener('input',drawClubs);
  region.addEventListener('change',drawClubs);onlySelected.addEventListener('change',drawClubs);
  window.addEventListener('resize',fitClubs);if(window.visualViewport){visualViewport.addEventListener('resize',fitClubs);visualViewport.addEventListener('scroll',fitClubs);}
  function reloadPrefs(){var before=JSON.stringify(prefs.clubs);readPrefs();if(before!==JSON.stringify(prefs.clubs)){if(dialog.open)drawClubs();changed();}}
  window.addEventListener('storage',function(e){if(e.key==='f90-preferences'||e.key===null)reloadPrefs();});window.addEventListener('pageshow',function(e){if(e.persisted)reloadPrefs();});
  dialog.addEventListener('click',function(e){if(e.target===dialog)dialog.close();});
  var searchBox=document.getElementById('feed-search'), input=document.getElementById('search-input');
  function restoreSearch(value){clearTimeout(searchTimer);query=typeof value==='string'?value.slice(0,4096).trim():'';input.value=query;if(query){searchBox.hidden=false;document.getElementById('search-button').setAttribute('aria-expanded','true');}}
  function commitSearch(){clearTimeout(searchTimer);var next=input.value.slice(0,4096).trim();if(next!==query){query=next;changed();}}
  function scheduleSearch(){clearTimeout(searchTimer);if(!composing)searchTimer=setTimeout(commitSearch,150);}
  document.getElementById('search-button').addEventListener('click',function(){searchBox.hidden=!searchBox.hidden;this.setAttribute('aria-expanded',!searchBox.hidden);if(!searchBox.hidden)input.focus();});
  input.addEventListener('compositionstart',function(){composing=true;clearTimeout(searchTimer);});
  input.addEventListener('compositionend',function(){composing=false;scheduleSearch();});
  input.addEventListener('input',scheduleSearch);
  input.addEventListener('keydown',function(e){if(e.key==='Enter'&&!composing&&!e.isComposing){e.preventDefault();commitSearch();input.blur();window.dispatchEvent(new Event('submit-feed-search'));}});
  document.getElementById('search-clear').addEventListener('click',function(){clearTimeout(searchTimer);input.value='';query='';changed();input.focus();});
  document.addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(document.documentElement.classList.contains('is-mobile'))window.dispatchEvent(new Event('open-feed-tools'));else searchBox.hidden=false;input.focus();}if(e.key==='Escape'&&!document.querySelector('dialog[open]')){searchBox.hidden=true;input.value='';query='';changed();}});
  var connection=document.getElementById('connection-status');
  if(connection){
    var connectionMessage=document.getElementById('connection-message'),retry=document.getElementById('connection-retry'),savedFeed=false,disconnected=navigator.onLine===false,reconnected=false;
    function connectionState(){
      var offline=navigator.onLine===false;if(offline)disconnected=true;else if(disconnected)reconnected=true;
      connection.hidden=!offline&&!savedFeed&&!reconnected;
      connectionMessage.textContent=offline?'Нет связи. Можно читать уже загруженные новости.':savedFeed?'Показана сохранённая лента.':reconnected?'Связь появилась. Можно обновить новости.':'';
      retry.hidden=offline;
    }
    retry.addEventListener('click',function(){if(navigator.onLine===false){connectionState();return;}retry.disabled=true;connectionMessage.textContent='Обновляем новости…';location.reload();});
    window.addEventListener('online',connectionState);window.addEventListener('offline',connectionState);window.addEventListener('pageshow',connectionState);
    if('serviceWorker' in navigator){
      function requestFeedState(){var worker=navigator.serviceWorker.controller;if(worker)worker.postMessage({type:'f90-feed-status-request'});}
      navigator.serviceWorker.addEventListener('message',function(e){if(e.source===navigator.serviceWorker.controller&&e.data&&e.data.type==='f90-feed-status'&&['saved','network'].indexOf(e.data.state)>=0){savedFeed=e.data.state==='saved';connectionState();}});
      navigator.serviceWorker.addEventListener('controllerchange',requestFeedState);window.addEventListener('pageshow',requestFeedState);requestFeedState();
    }
    connectionState();
  }
  if('serviceWorker' in navigator) window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(function(){});});
  window.F90={clubLinks:function(a){return articleClubs(a).filter(function(c){return c.rubric==='Россия';}).map(function(c){return '<a href="teams/'+esc(c.id)+'.html">'+esc(c.name)+'</a>';}).join('');},isVideo:function(a){return ['video','telegram'].indexOf(a.type)>=0;},selected:selected,followedClubs:function(){return clubs.filter(function(c){return prefs.clubs.indexOf(c.id)>=0;});},matches:matches,art:art,time:time,mark:mark,openClubs:openClubs,clubMatch:clubMatch,hasClubs:function(){return prefs.clubs.length>0;},hasQuery:function(){return !!query;},searchQuery:function(){return query;},commitSearch:commitSearch,restoreSearch:restoreSearch};
})();
