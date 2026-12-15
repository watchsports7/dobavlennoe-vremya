(function () {
  'use strict';
  var clubs = window.CLUBS || [], prefs;
  try { prefs = JSON.parse(localStorage.getItem('f90-preferences') || '{}'); } catch (_) { prefs = {}; }
  if (!Array.isArray(prefs.clubs)) prefs.clubs = [];
  var query = '', searchTimer;
  var esc = function (s) { return String(s || '').replace(/[&<>"']/g, function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); };
  function norm(s) { return String(s || '').toLowerCase().replace(/ё/g,'е').replace(/[«»"“”]/g,'').replace(/\s+/g,' ').trim(); }
  function clubMatch(a,c) {
    if (Array.isArray(a.clubs) && a.clubs.indexOf(c.id)>=0) return true;
    var h=norm([a.title,a.lede,a.league,(a.body||[]).join(' ')].join(' '));
    return c.aliases.filter(function(x){return c.name!=='Динамо'||/моск/.test(norm(x));}).some(function(x){
      // Generic 'Динамо' needs its city; avoid confusing clubs with the same name.
      return new RegExp('(^|[^а-яa-z0-9])'+norm(x).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'[а-я]{0,4}(?=$|[^а-яa-z0-9])','iu').test(h) || h.indexOf(norm(x))>=0 && norm(x).length>=6;
    });
  }
  function articleClubs(a) { return clubs.filter(function(c){return clubMatch(a,c);}); }
  function selected(a) { return articleClubs(a).some(function(c){return prefs.clubs.indexOf(c.id)>=0;}); }
  function matches(a) { if(!query)return true; var h=norm([a.title,a.lede,a.league,a.rubric,a.cat,(a.body||[]).join(' ')].join(' '));return norm(query).split(' ').every(function(w){return h.indexOf(w)>=0;}); }
  function changed(){window.dispatchEvent(new Event('feed-settings'));}
  function persist(){try{localStorage.setItem('f90-preferences',JSON.stringify(prefs));}catch(_){} changed();}
  function ago(a){var d=new Date(a.added);if(!a.added || !Number.isFinite(+d))return '';var mins=Math.max(0,Math.floor((Date.now()-d)/60000));return mins<1?'только что':mins<60?mins+' мин назад':mins<1440?Math.floor(mins/60)+' ч назад':d.toLocaleDateString('ru-RU',{day:'numeric',month:'short'});}
  function time(a){var s=ago(a);return s?'<time class="card-time" datetime="'+esc(a.added)+'" title="Добавлено на сайт: '+esc(new Date(a.added).toLocaleString('ru-RU'))+'">'+esc(s)+'</time>':'';}
  function mark(a){var rumor=a.isRumor===true||a.cat==='Слух'||/^(слух|по данным)\b/i.test(a.title||'');if(rumor)return '<span class="editorial-mark is-rumor">Слух</span>';if(a.confirmed===true)return '<span class="editorial-mark">Подтверждено</span>';return '';}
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
  function drawClubs(){var text=norm(search.value);grid.innerHTML=clubs.filter(function(c){return !text||norm(c.name+' '+c.rubric).indexOf(text)>=0;}).map(function(c){return '<label class="club-option"><input type="checkbox" value="'+c.id+'" '+(prefs.clubs.indexOf(c.id)>=0?'checked':'')+'>'+(c.logo?'<img src="'+esc(c.logo)+'" alt="" loading="lazy" onerror="this.hidden=true">':'')+'<span>'+esc(c.name)+'<small>'+esc(c.rubric)+'</small></span></label>';}).join('');document.getElementById('club-count').textContent='Выбрано: '+prefs.clubs.length;}
  function openClubs(){drawClubs();dialog.showModal();}
  document.getElementById('clubs-button').addEventListener('click',openClubs);
  document.getElementById('clubs-done').addEventListener('click',function(){dialog.close();});
  document.getElementById('clubs-reset').addEventListener('click',function(){prefs.clubs=[];persist();drawClubs();});
  grid.addEventListener('change',function(e){var id=e.target.value;if(e.target.checked){if(prefs.clubs.indexOf(id)<0)prefs.clubs.push(id);}else prefs.clubs=prefs.clubs.filter(function(x){return x!==id;});persist();document.getElementById('club-count').textContent='Выбрано: '+prefs.clubs.length;});
  search.addEventListener('input',drawClubs);
  dialog.addEventListener('click',function(e){if(e.target===dialog)dialog.close();});
  var searchBox=document.getElementById('feed-search'), input=document.getElementById('search-input');
  document.getElementById('search-button').addEventListener('click',function(){searchBox.hidden=!searchBox.hidden;this.setAttribute('aria-expanded',!searchBox.hidden);if(!searchBox.hidden)input.focus();});
  input.addEventListener('input',function(){clearTimeout(searchTimer);searchTimer=setTimeout(function(){query=input.value;changed();},150);});
  document.getElementById('search-clear').addEventListener('click',function(){input.value='';query='';changed();input.focus();});
  document.addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();searchBox.hidden=false;input.focus();}if(e.key==='Escape'&&!dialog.open){searchBox.hidden=true;input.value='';query='';changed();}});
  function online(){document.getElementById('offline-indicator').hidden=navigator.onLine;}
  window.addEventListener('online',online);window.addEventListener('offline',online);online();
  if('serviceWorker' in navigator) window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(function(){});});
  var adminAccess=document.getElementById('admin-access');
  document.addEventListener('click',function(e){
    if(!e.target.closest('[data-admin-access]'))return;
    if(location.hostname==='localhost'||location.hostname==='127.0.0.1'){
      document.getElementById('admin-editor-link').href='/admin/';
      document.getElementById('admin-access-note').textContent='Редактор открыт на этом компьютере. Сохранение обновляет локальную копию новостей.';
      document.getElementById('admin-access-command').hidden=true;
    }
    adminAccess.showModal();
  });
  document.getElementById('admin-access-close').addEventListener('click',function(){adminAccess.close();});
  adminAccess.addEventListener('click',function(e){if(e.target===adminAccess)adminAccess.close();});
  window.F90={clubLinks:function(a){return articleClubs(a).filter(function(c){return c.rubric==='Россия';}).map(function(c){return '<a href="teams/'+esc(c.id)+'.html">'+esc(c.name)+'</a>';}).join('');},isVideo:function(a){return ['video','telegram'].indexOf(a.type)>=0;},selected:selected,matches:matches,art:art,time:time,mark:mark,openClubs:openClubs,clubMatch:clubMatch,hasClubs:function(){return prefs.clubs.length>0;},hasQuery:function(){return !!query;}};
})();
