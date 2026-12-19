(function () {
  // Поставьте false, когда замените демо-новости на настоящие: значок ДЕМО исчезнет.
  var DEMO = window.SITE ? !!window.SITE.demo : true;

  var ALL = (window.ARTICLES || []).filter(F90Video.visible);
  var relatedTo = F90Related.create(ALL,window.CLUBS||[]);
  var feed = document.getElementById('feed');
  var chipsEl = document.getElementById('chips');
  var segs = document.getElementById('segs');
  // Keep the indicator bounded even when hundreds of cards are in the feed.
  segs.removeAttribute('aria-hidden');
  if(!segs.querySelector('.segs__track'))segs.innerHTML='<div class="segs__track" role="progressbar" aria-label="Позиция в ленте" aria-valuemin="0" aria-valuemax="1" aria-valuenow="0"><span class="segs__fill"></span></div><span class="segs__count" aria-hidden="true"></span>';
  var progressTrack=segs.querySelector('.segs__track'),progressFill=segs.querySelector('.segs__fill'),progressCount=segs.querySelector('.segs__count'),progressIndex='',progressTimer;
  var sheet = document.getElementById('sheet');
  var toastEl = document.getElementById('toast');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mobileMedia=matchMedia('(max-width: 767px), (max-width: 1024px) and (pointer: coarse)'),viewChoice='';
  try{viewChoice=localStorage.getItem('f90-feed-view')||'';}catch(_){}
  var listView=mobileMedia.matches&&viewChoice!=='cards';
  var toolsDialog=document.getElementById('mobile-tools'),toolsButton=document.getElementById('mobile-tools-button'),desktopSearchOpen=false;
  // Move the existing controls so search and filters keep a single state at every width.
  var toolLocations=[['.feed-tools','tournament'],['#feed-search','search'],['.reader-filter','reader'],['#lg','matches']].map(function(pair){
    var node=document.querySelector(pair[0]),home=document.createComment('toolbar '+pair[1]);node.before(home);
    return {node:node,home:home,slot:toolsDialog.querySelector('[data-tool-slot="'+pair[1]+'"]')};
  });
  function placeTools(){
    var movingToPhone=mobileMedia.matches&&!toolsDialog.contains(toolLocations[0].node);
    if(movingToPhone)desktopSearchOpen=!document.getElementById('feed-search').hidden;
    if(!mobileMedia.matches&&toolsDialog.open){F90.commitSearch();toolsDialog.close();}
    toolLocations.forEach(function(part){if(mobileMedia.matches)part.slot.appendChild(part.node);else part.home.after(part.node);});
    var searchBox=document.getElementById('feed-search');searchBox.hidden=mobileMedia.matches?false:!desktopSearchOpen&&!F90.hasQuery();
    document.getElementById('search-button').setAttribute('aria-expanded',String(!searchBox.hidden));
  }
  function fitTools(){
    if(!toolsDialog.open)return;
    var vv=window.visualViewport,height=vv?vv.height:innerHeight,bottom=vv?Math.max(0,innerHeight-vv.height-vv.offsetTop):0;
    toolsDialog.style.maxHeight=Math.max(120,height-16)+'px';toolsDialog.style.bottom=bottom+'px';
  }
  function openTools(){
    if(!mobileMedia.matches||toolsDialog.open)return;
    var menu=document.querySelector('.site-menu');if(menu)menu.open=false;
    toolsDialog.showModal();toolsButton.setAttribute('aria-expanded','true');fitTools();
  }
  toolsButton.addEventListener('click',openTools);
  window.addEventListener('open-feed-tools',openTools);
  function closeTools(){F90.commitSearch();toolsDialog.close();}
  ['mobile-tools-close','mobile-tools-done'].forEach(function(id){document.getElementById(id).addEventListener('click',closeTools);});
  toolsDialog.addEventListener('close',function(){F90.commitSearch();toolsButton.setAttribute('aria-expanded','false');if(mobileMedia.matches)toolsButton.focus({preventScroll:true});});
  window.addEventListener('submit-feed-search',function(){if(toolsDialog.open)toolsDialog.close();});
  toolsDialog.addEventListener('click',function(e){if(e.target===toolsDialog)closeTools();});
  toolsDialog.addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeTools();}});
  window.addEventListener('resize',fitTools);
  if(window.visualViewport){visualViewport.addEventListener('resize',fitTools);visualViewport.addEventListener('scroll',fitTools);}
  function syncView(){
    document.documentElement.classList.toggle('is-mobile',mobileMedia.matches);
    document.documentElement.classList.toggle('feed-list',listView);
    document.querySelectorAll('[data-feed-view]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.feedView===(listView?'list':'cards')));});
    placeTools();
  }
  syncView();
  var feedTitle=document.title,canonical=document.querySelector('link[rel="canonical"]'),feedCanonical=canonical&&canonical.getAttribute('href'),sheetRouteActive=false;
  function articleUrl(id){return new URL('/'+F90ArticleURL.path(id),location.origin).href;}
  function routeMeta(article){document.title=article?article.title+' — Футбол 90+':feedTitle;if(canonical)canonical.setAttribute('href',article?articleUrl(article.id):feedCanonical);}
  function pushArticle(article){
    var current=history.state&&history.state.f90News;
    if(current&&current.kind==='article'&&current.id===article.id)return;
    var depth=current&&current.kind==='article'?current.depth:0;
    if(!depth){rememberFeed();history.replaceState(Object.assign({},history.state,{f90News:{kind:'feed'}}),'',location.href);}
    history.pushState(Object.assign({},history.state,{f90News:{kind:'article',id:article.id,depth:depth+1}}),'',articleUrl(article.id));
  }

  // Фото без версии 1280px (см. assets/img)
  var NO_FULL = { 'photo-f158515625': true };
  var cat = !listView&&!location.hash&&F90Reader.dayItems(ALL,'today').some(function(a){return F90Highlights.active(a);})?'Главное':'Все';
  var linked=ALL.find(function(a){return a.id===location.hash.slice(1);});
  var readerMode=listView||linked&&!F90Reader.dayItems([linked],'today').length?'archive':'all';
  document.getElementById('reader-mode').value=readerMode;
  var calendarDay=F90Reader.day(Date.now()),dayTimer;
  var tournament='Все';
  var tournamentEl=document.getElementById('tournament-filter');
  var list = ALL;
  var store = load();
  document.getElementById('demo').hidden = !DEMO;

  function load() { try { return JSON.parse(localStorage.getItem('dv') || '{}'); } catch (e) { return {}; } }
  function save() { try { localStorage.setItem('dv', JSON.stringify(store)); } catch (e) {} }
  function has(kind, id) { return (store[kind] || []).indexOf(id) > -1; }
  function flip(kind, id) {
    var a = store[kind] || [], i = a.indexOf(id);
    if (i > -1) a.splice(i, 1); else a.push(id);
    store[kind] = a; save();
    return i === -1;
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  function toast(msg) {
    if(sheet.open)document.getElementById('sheet-status').textContent=msg;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toast.t);
    toast.t = setTimeout(function () { toastEl.classList.remove('is-on'); }, 1800);
  }
  function initials(name) {
    var w = name.split(/\s+/);
    return (w.length > 1 ? w[0][0] + w[1][0] : name.slice(0, 2)).toUpperCase();
  }

  function imgTag(a, first) {
    if (!a.img && a.photo) {
      return '<img class="card__img" src="' + esc(a.photo.src) + '" alt="' + esc(a.alt || a.title) + '" decoding="async"' + (first ? ' fetchpriority="high"' : ' loading="lazy"') + '>';
    }
    var f = a.img;
    var set = 'assets/img/' + f + '-500.webp 500w, assets/img/' + f + '-960.webp 960w' + (NO_FULL[f] ? '' : ', assets/img/' + f + '.webp 1280w');
    var src = 'assets/img/' + f + (NO_FULL[f] ? '-960' : '') + '.webp';
    return '<img class="card__img" src="' + src + '" srcset="' + set + '" sizes="(max-width: 460px) 100vw, 460px" alt="' +
      esc(a.alt) + '" decoding="async"' + (first ? ' fetchpriority="high"' : ' loading="lazy"') + '>';
  }

  // видео: если в articles.js указан video.src, карточка играет ролик без звука по кругу
  function mediaTag(a, first) {
    if (a.type === 'telegram' && !a.img && /^https:\/\//.test(a.poster || '')) {
      return '<img class="card__img video-poster" src="' + esc(a.poster) + '" alt="Кадр из видео" decoding="async"' + (first ? ' fetchpriority="high"' : ' loading="lazy"') + ' onerror="this.hidden=true;this.closest(\'.card\').classList.add(\'card--nophoto\')">';
    }
    if (a.type === 'video' && a.video && a.video.src) {
      var f = a.img;
      return '<video class="card__img" src="' + esc(a.video.src) + '" poster="assets/img/' + f + (NO_FULL[f] ? '-960' : '') +
        '.webp" muted loop playsinline preload="metadata" aria-label="' + esc(a.alt) + '" data-video></video>';
    }
    return imgTag(a, first);
  }
  function playBtn(a) {
    if (a.type === 'telegram') return '<button class="play" type="button" data-open="' + esc(a.id) + '" aria-label="Открыть видео"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></button>';
    if (a.type !== 'video') return '';
    return '<button class="play" type="button" data-play aria-label="Включить видео">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></button>';
  }

  var ICON = {
    fire: '<svg viewBox="0 0 24 24"><path d="M12 3c.6 3-2 4.4-2 7a2.5 2.5 0 0 0 5 0c1.8 1.4 3 3.3 3 5.5a6 6 0 0 1-12 0c0-3 2-5 3.4-6.6.4 1 1 1.6 1.6 1.6C11 8 11.6 6 12 3z"/></svg>',
    save: '<svg viewBox="0 0 24 24"><path d="M7 4h10v16l-5-3.5L7 20z"/></svg>',
    share: '<svg viewBox="0 0 24 24"><path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6"/></svg>',
    arrow: '<svg viewBox="0 0 24 24"><path d="M4 12h15M14 7l5 5-5 5"/></svg>'
  };

  // the block above the headline, by news type
  function feature(a) {
    if (a.type === 'match' && a.match) {
      var m = a.match;
      return '<div class="score" role="img" aria-label="' + esc(m.home + ' ' + m.hs + ':' + m.as + ' ' + m.away) + '">' +
        '<div class="team"><span class="crest" style="--c:' + m.hc + '">' + esc(initials(m.home)) + '</span>' + esc(m.home) + '</div>' +
        '<div class="score__num"><strong>' + m.hs + ':' + m.as + '</strong><span>' + esc(m.min) + '</span></div>' +
        '<div class="team"><span class="crest" style="--c:' + m.ac + '">' + esc(initials(m.away)) + '</span>' + esc(m.away) + '</div></div>';
    }
    if (a.type === 'transfer' && a.transfer) {
      var t = a.transfer;
      return '<div class="move"><div class="move__who">' + esc(t.player) + '</div>' +
        '<div><small>Из</small><b>' + esc(t.from) + '</b></div>' + ICON.arrow +
        '<div><small>В</small><b>' + esc(t.to) + '</b></div>' +
        '<div class="move__fee">' + esc(t.fee) + '</div></div>';
    }
    if (a.type === 'stat' && a.big) {
      return '<p class="big">' + esc(a.big.value) + '<small>' + esc(a.big.label) + '</small></p>';
    }
    if (a.type === 'table' && a.table) {
      return '<div class="tbl' + (a.table.rows.length > 12 ? ' tbl--long' : '') + '" role="table" aria-label="Турнирная таблица">' +
        '<div class="tbl__row tbl__head" role="row"><span role="columnheader">#</span><span role="columnheader">Клуб</span><span role="columnheader">РМ</span><span role="columnheader">О</span></div>' +
        a.table.rows.map(function (r, i) {
          return '<div class="tbl__row' + (i < 3 ? ' is-top' : '') + '" role="row"><span>' + (i + 1) + '</span>' +
            '<span class="tbl__team">' + (/^https:\/\/pictures\.cdn\.sports\.ru\//.test(r.logo || '') ? '<img class="tbl__logo" src="' + esc(r.logo) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.outerHTML=\'<i style=&quot;--c:' + r.c + '&quot;></i>\'">' : '<i style="--c:' + r.c + '"></i>') + esc(r.team) + '</span>' +
            '<span>' + esc(r.gd) + '</span><b>' + r.pts + '</b></div>';
        }).join('') + '</div>';
    }
    if (a.type === 'tour' && a.tour) {
      return '<div class="games">' + a.tour.games.map(function (g) {
        return '<div class="game" role="img" aria-label="' + esc(g.h + ' ' + g.hs + ':' + g.as + ' ' + g.a) + '">' +
          '<span class="game__t game__t--h"><i style="--c:' + g.hc + '"></i>' + esc(g.h) + '</span>' +
          '<strong>' + g.hs + ':' + g.as + '</strong>' +
          '<span class="game__t"><i style="--c:' + g.ac + '"></i>' + esc(g.a) + '</span></div>';
      }).join('') + '</div>';
    }
    if (a.type === 'quote' && a.quote) {
      return '<blockquote class="q">' + esc(a.quote.text) + '<cite>' + esc(a.quote.by) + '</cite></blockquote>';
    }
    return '';
  }

  function render() {
    feed.querySelectorAll('video').forEach(function(v){v.pause();});
    list = ALL.filter(function(a) { return (cat === 'Все' || (cat==='Главное'?F90Highlights.active(a):cat === 'Видео' ? F90.isVideo(a) : cat === 'Мои клубы' ? F90.selected(a) : false)) && (tournament==='Все'||a.rubric===tournament) && F90.matches(a); });
    list=F90Reader.dayItems(list,readerMode==='all'?'today':readerMode==='yesterday'?'yesterday':'archive');
    list=F90Reader.filter(list,readerMode);
    if(listView)list.sort(function(a,b){return (Date.parse(b.added)||0)-(Date.parse(a.added)||0);});
    var readerStatus=document.getElementById('reader-status');
    readerStatus.textContent=readerMode==='catchup'?(F90Reader.previous?'Новых материалов: '+list.length:'Откройте сайт позже — здесь появятся новые материалы.'):readerMode==='digest'?'Свежие новости за сутки · ≈90 сек':readerMode==='unread'?'Осталось: '+list.length:readerMode==='all'||readerMode==='yesterday'?'День по Москве':'';
    document.getElementById('search-count').textContent = F90.hasQuery() ? 'Найдено: ' + list.length : '';
    document.getElementById('mobile-tools-count').textContent='Материалов в выбранном разделе: '+list.length;
    var filterCount=(F90.hasQuery()?1:0)+(tournament!=='Все'?1:0)+(readerMode!=='archive'?1:0),filterBadge=document.getElementById('active-filter-count');
    filterBadge.hidden=!filterCount;filterBadge.textContent=filterCount;toolsButton.setAttribute('aria-label','Поиск и фильтры'+(filterCount?'. Активных фильтров: '+filterCount:''));
    var context=document.getElementById('feed-context'),filters=[];
    if(F90.hasQuery())filters.push({key:'query',label:'Поиск: '+F90.searchQuery()});
    if(tournament!=='Все')filters.push({key:'tournament',label:tournament});
    if(readerMode!=='archive')filters.push({key:'period',label:document.getElementById('reader-mode').selectedOptions[0].textContent});
    context.hidden=!filters.length;context.innerHTML=filters.map(function(f){return '<button type="button" data-clear-filter="'+f.key+'" aria-label="Убрать фильтр: '+esc(f.label)+'"><span>'+esc(f.label)+'</span><b aria-hidden="true">×</b></button>';}).join('');
    var widen=document.getElementById('search-widen');widen.hidden=!(F90.hasQuery()&&(cat!=='Все'||tournament!=='Все'||readerMode!=='archive'));
    if(!widen.hidden)widen.textContent='Искать во всей ленте · '+ALL.filter(F90.matches).length;
    var followed=F90.followedClubs(),clubSummary=listView&&cat==='Мои клубы'&&followed.length?'<div class="my-clubs-summary"><p>'+esc(followed.slice(0,2).map(function(c){return c.name;}).join(', ')+(followed.length>2?' · ещё '+(followed.length-2):''))+'</p><button type="button" data-clubs>Настроить</button></div>':'';
    var html = '<div class="feed-heading"><h2>'+esc(cat==='Все'?'Все новости':cat)+'</h2><span>Материалов: '+list.length+'</span></div>'+clubSummary+list.map(function (a, i) {
      var hideTitle = a.type === 'quote';
      var data = a.type === 'table' || a.type === 'tour';
      return '<article class="card' + (data ? ' card--data' : ((a.img || a.photo || a.poster) ? '' : ' card--nophoto')) + '" data-id="' + a.id + '" aria-label="Новость ' + (i + 1) + ' из ' + list.length + '">' +
        ((a.img || a.photo || a.poster || (a.type === 'video' && a.video && a.video.src)) ? mediaTag(a, i === 0) : '') + F90.art(a) + playBtn(a) +
        '<div class="card__text">' +
          '<p class="meta"><span class="feed-badge">'+F90LeagueBadge.markup(F90LeagueBadge.resolve(a))+'</span>'+(F90Highlights.active(a)?'<span class="highlight-stamp">Выбор редактора</span>':'')+'<span class="tag tag--' + a.type + '">' + esc(a.cat) + '</span>' +
            (a.video ? '<span class="vlen">' + esc(a.video.len) + '</span>' : '') + esc(a.league || a.rubric || 'Футбол') + '</p>' +
          '<div class="card-stamps">' + F90.time(a) + F90.mark(a) + '</div>' +
          feature(a) +
          '<h2><a class="card-title-link" href="'+esc(F90ArticleURL.path(a))+'" data-open="'+esc(a.id)+'">' + esc(a.title) + '</a></h2>' +
          '<p class="card__lede">' + esc(a.lede) + '</p>' +
          '<button class="more" type="button" data-open="' + a.id + '">' + (a.type === 'telegram' ? 'Смотреть видео' : F90Reading.details(a).length ? 'Подробнее' : 'Коротко') + (a.type === 'telegram' ? '' : ' <small>' + F90Reading.time(a) + '</small>') + '</button>' +
        '</div>' +
        '<div class="rail">' +
          '<button type="button" data-act="like" aria-pressed="' + has('likes', a.id) + '" aria-label="Огонь">' + ICON.fire + '</button>' +
          '<button type="button" data-act="save" aria-pressed="' + has('saved', a.id) + '" aria-label="Сохранить">' + ICON.save + '</button>' +
          '<button type="button" data-act="share" aria-label="Поделиться">' + ICON.share + '</button>' +
          '<a class="editor-edit" href="admin/?edit='+encodeURIComponent(a.id)+'" target="_blank" rel="noopener" aria-label="Править новость"><b aria-hidden="true">✎</b><span>Править</span></a>' +
        '</div>' +
        (i === 0 && list.length > 1 ? '<p class="hint" aria-hidden="true">Свайп вверх</p>' : '') +
      '</article>';
    }).join('');
    html += '<section class="card end" aria-label="'+(list.length?'Конец ленты':'Подборка без материалов')+'"><div class="end__content"><span class="end__eyebrow">'+esc(cat==='Все'?'Все новости':cat)+'</span><h2>' + (list.length ? (readerMode==='all'?'Это всё на сегодня':readerMode==='yesterday'?'Все новости за вчера':'Конец подборки') : (F90.hasQuery() ? 'Ничего не найдено' : cat==='Все'&&readerMode==='all'&&tournament==='Все'?'Сегодня пока нет новостей':cat === 'Мои клубы' && !F90.hasClubs() ? 'Выберите свои клубы' : cat==='Видео'?'Видео пока нет':'Здесь пока пусто')) + '</h2>' +
      '<p>' + (DEMO ? 'Клубы, игроки и счета в этой ленте вымышлены. Это демо-версия сайта.' : (list.length ? 'Новые материалы появятся здесь.' : (F90.hasQuery()?(!widen.hidden?'В этой подборке совпадений нет. Уберите фильтр или проверьте всю ленту.':'Попробуйте другое имя или название клуба.'):cat==='Мои клубы'&&!F90.hasClubs()?'Выберите команды, чтобы собрать свою ленту.':cat==='Главное'?'В этой подборке пока нет материалов. Откройте все новости.':tournament!=='Все'?'Свежих новостей пока нет. Таблица, календарь и результаты доступны в меню турнира выше.':readerMode==='all'?'Новые публикации появятся здесь. В меню режима чтения можно выбрать «Вчера» или «Все дни».':'Подходящих материалов пока нет. Посмотрите другие новости.'))) + '</p>' +
      '<div class="end__actions">'+(!list.length&&!widen.hidden?'<button class="more" type="button" data-widen-search>Искать во всей ленте</button>':'')+(cat === 'Мои клубы' ? '<button class="more" type="button" data-clubs>Выбрать клубы</button>' : (list.length?'<button class="more" type="button" data-top>Наверх</button>':'<button class="more" type="button" data-reset-feed>Все новости</button>')) +
      '<a class="end__archive" href="news/">Открыть полный архив →</a></div></div><nav class="end__links" aria-label="Информация о сайте"><a class="credit-link" href="about.html">О проекте</a><a class="credit-link" href="contacts.html">Контакты</a><a class="credit-link" href="storage.html">Cookies и настройки</a></nav></section>';
    feed.innerHTML = html;
    feed.scrollTop = 0;
    progressIndex='';
    buildLeft();
    watchVideos();
    update();
  }

  // видео играет, пока карточка на экране, и ставится на паузу при свайпе
  var io;
  function watchVideos() {
    if (io) io.disconnect();
    if (!('IntersectionObserver' in window)) return;
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if(!v.isConnected)return;
        var card = v.closest('.card');
        if(listView){if(!en.isIntersecting||en.intersectionRatio<.25){v.pause();card.classList.remove('is-playing');}return;}
        if (en.isIntersecting && en.intersectionRatio > 0.6) {
          if (!v.dataset.paused && !reduce) v.play().then(function () { card.classList.add('is-playing'); }, function () {});
        } else { v.pause(); card.classList.remove('is-playing'); }
      });
    }, { root: feed, threshold: [0, 0.25, 0.6, 1] });
    feed.querySelectorAll('video[data-video]').forEach(function (v) { io.observe(v); });
  }

  var RUBRICS = ["Россия","Англия","Испания","Франция","Германия","Лига чемпионов","Лига Европы","Лига конференций"];
  function buildChips() {
    var cats = mobileMedia.matches?['Все','Главное','Видео','Мои клубы']:['Главное','Все','Видео','Мои клубы'];
    chipsEl.innerHTML = cats.map(function (c) {
      return '<button class="chip" type="button" aria-pressed="' + (c === cat) + '" data-section="'+esc(c)+'">' + (c==='Все'?'Все новости':esc(c)) + '</button>';
    }).join('');
  }

  // ---- выпадающий список рубрики: таблица, календарь, результаты ----
  var lg = document.getElementById('lg'), lgBtn = document.getElementById('lg-btn'), lgLabel = document.getElementById('lg-label'), lgp = document.getElementById('lgp');
  var lgTab = 't', lgLoading = null;
  function lgData() { return (window.TABLES || {})[tournament]; }
  function lgLoad() {
    if (window.TABLES) return Promise.resolve();
    if (lgLoading) return lgLoading;
    lgLoading = new Promise(function (ok) {
      var s = document.createElement('script');
      s.src = 'tables.js?v=' + Date.now();
      s.onload = s.onerror = function () { ok(); };
      document.head.appendChild(s);
    });
    return lgLoading;
  }
  function lgClose() { lgp.hidden = true; lgBtn.setAttribute('aria-expanded', 'false'); lg.classList.remove('is-open'); }
  function lgSync() {
    lg.hidden = tournament==='Все';
    lgClose();
    if(tournament!=='Все')lgLabel.textContent=tournament+': таблица, календарь, результаты';
  }
  function logo(src) { return /^https:\/\/pictures\.cdn\.sports\.ru\//.test(src || '') ? '<img src="' + esc(src) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.visibility=\'hidden\'">' : '<i></i>'; }
  function lgRender() {
    var d = lgData();
    var tabs = [['t', 'Таблица'], ['c', 'Календарь'], ['r', 'Результаты']].map(function (t) {
      return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + (t[0] === lgTab) + '">' + t[1] + '</button>';
    }).join('');
    var body;
    if (!d) body = '<p class="lgp__empty">Для рубрики «' + esc(tournament) + '» данные пока не подключены.</p>';
    else if (lgTab === 't') {
      body = d.table ? '<div class="lgt"><div class="lgt__row lgt__head"><span>#</span><span>Клуб</span><span>И</span><span>РМ</span><span>О</span></div>' +
        d.table.map(function (r, i) {
          return '<div class="lgt__row' + (i < 3 ? ' is-top' : '') + '"><span>' + r.n + '</span><span class="lgt__team">' + logo(r.logo) + esc(r.team) + '</span><span>' + r.p + '</span><span>' + esc(r.gd) + '</span><b>' + r.pts + '</b></div>';
        }).join('') + '</div>' : '<p class="lgp__empty">Таблица пока недоступна.</p>';
    } else if (lgTab === 'c') {
      var now = new Date().toISOString(), day = '', html = '';
      (d.calendar || []).filter(function (g) { return g.t > now; }).forEach(function (g) {
        var dt = new Date(g.t);
        var dd = dt.toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'long' });
        if (dd !== day) { day = dd; html += '<h3 class="lgc__day">' + esc(dd) + '</h3>'; }
        html += '<div class="lgc__game"><time>' + dt.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }) + '</time><span class="lgc__h">' + esc(g.h) + logo(g.hl) + '</span><span class="lgc__x">:</span><span class="lgc__a">' + logo(g.al) + esc(g.a) + '</span></div>';
      });
      body = html ? '<div class="lgc">' + html + '</div>' : '<p class="lgp__empty">Ближайших матчей пока нет.</p>';
    } else {
      body = (d.results || []).length ? '<div class="rounds">' + d.results.map(function (r) {
 return '<details class="round"><summary>' + esc(r.name.replace(/^(\d+)\s*тур$/, '$1-й тур')) + '<span>' + r.games.length + ' матчей</span></summary>' + r.games.map(function (g) {
  return '<div class="result-game"><span class="lgc__h">' + esc(g.h) + logo(g.hl) + '</span><strong>' + g.hs + ':' + g.as + '</strong><span class="lgc__a">' + logo(g.al) + esc(g.a) + '</span></div>';
 }).join('') + '</details>';
}).join('') + '</div>' : '<p class="lgp__empty">Результаты пока не загружены.</p>';
    }
    lgp.innerHTML = '<div class="lgp__tabs" role="tablist">' + tabs + '</div><div class="lgp__body">' + body + '</div>' ;
  }
  lgBtn.addEventListener('click', function () {
    if (!lgp.hidden) { lgClose(); return; }
    lgp.hidden = false; lgp.style.maxHeight = mobileMedia.matches?'260px':Math.max(120,innerHeight-lgBtn.getBoundingClientRect().bottom-20)+'px'; lgBtn.setAttribute('aria-expanded', 'true'); lg.classList.add('is-open');
    lgp.innerHTML = '<p class="lgp__empty">Загрузка…</p>';
    lgLoad().then(lgRender);
  });
  lgp.addEventListener('click', function (e) {
    var t = e.target.closest('[data-tab]');
    if (t) { lgTab = t.getAttribute('data-tab'); lgRender(); }
  });
  document.addEventListener('click', function (e) { if (e.composedPath().indexOf(lg) < 0) lgClose(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') lgClose(); });

  function index() {
    if(!listView)return Math.round(feed.scrollTop/(feed.clientHeight||1));
    var cards=feed.querySelectorAll('.card'),edge=feed.getBoundingClientRect().top+(parseFloat(getComputedStyle(feed).paddingTop)||0)+2,at=0;
    for(var n=0;n<cards.length;n++){if(cards[n].getBoundingClientRect().top>edge)break;at=n;}
    return at;
  }
  function cardTop(i){
    if(!listView)return i*feed.clientHeight;
    var card=feed.querySelectorAll('.card')[i];
    return card?Math.max(0,card.getBoundingClientRect().top-feed.getBoundingClientRect().top+feed.scrollTop-(parseFloat(getComputedStyle(feed).paddingTop)||0)):0;
  }
  function readFeedReturn(state){
    if(!state||state.version!==1||typeof state!=='object')return null;
    return {cat:state.cat,mode:state.mode,tournament:state.tournament,query:typeof state.query==='string'?state.query.slice(0,4096):'',view:state.view,
      id:typeof state.id==='string'&&/^[a-zA-Z0-9_-]+$/.test(state.id)?state.id:'',index:Number.isInteger(state.index)?Math.max(0,Math.min(9999,state.index)):0,
      offset:Number.isFinite(state.offset)?Math.max(-20000,Math.min(20000,state.offset)):0};
  }
  function rememberFeed(){
    if(!Array.isArray(list))return;
    var at=Math.max(0,Math.min(index(),list.length-1)),article=list[at];
    var state={version:1,cat:cat,mode:readerMode,tournament:tournament,query:document.getElementById('search-input').value.slice(0,4096),view:listView?'list':'cards',id:article?article.id:'',index:at,offset:feed.scrollTop-cardTop(at)};
    try{history.replaceState(Object.assign({},history.state,{f90Feed:state}),'',location.href);}catch(_){}
  }
  var returnTicket=0,returnInterrupted=false;
  function restoreFeedPosition(state){
    if(!state||returnInterrupted)return;var ticket=++returnTicket;
    Promise.resolve(document.fonts?document.fonts.ready:null).then(function(){requestAnimationFrame(function(){
      if(ticket!==returnTicket)return;syncFeedInset();
      var at=list.findIndex(function(a){return a.id===state.id;});if(at<0)at=Math.min(state.index,Math.max(0,list.length-1));
      feed.scrollTop=cardTop(at)+state.offset;update();
    });});
  }
  function update() {
    var at=Math.max(0,index()),i=Math.min(at,list.length-1),total=list.length,current=total?i+1:0;
    segs.hidden=!total;
    var key=at+':'+total;
    if(key!==progressIndex){
      progressIndex=key;
      progressFill.style.width=(total?current/total*100:0)+'%';
      progressTrack.setAttribute('aria-valuemax',String(total||1));
      progressTrack.setAttribute('aria-valuenow',String(current));
      progressTrack.setAttribute('aria-valuetext',at>=total?'Конец подборки':('Новость '+current+' из '+total));
      progressCount.textContent=String(current).padStart(2,'0')+' / '+String(total).padStart(2,'0');
      clearTimeout(progressTimer);segs.classList.add('is-visible');
      progressTimer=setTimeout(function(){segs.classList.remove('is-visible');},2200);
    }
    markLeft(i);
  }
  function go(d) {
    var i = Math.max(0, Math.min(index() + d, list.length));
    feed.scrollTo({ top:cardTop(i), behavior: reduce ? 'auto' : 'smooth' });
  }

  function byId(id) { return ALL.filter(function (x) { return x.id === id; })[0]; }

  var savedDialog=document.getElementById('saved-dialog'),savedItems=document.getElementById('saved-items');
  function drawSaved(){
    var ids=store.saved||[],items=ids.map(byId).filter(Boolean),missing=ids.length-items.length;
    document.getElementById('saved-status').textContent=items.length?'Сохранено новостей: '+items.length:'';
    savedItems.innerHTML=(items.length?'<ul>'+items.map(function(a){return '<li><a href="'+esc(F90ArticleURL.path(a))+'" data-saved-open="'+esc(a.id)+'">'+esc(a.title)+'<small>'+esc(a.league||a.rubric||'Футбол')+'</small></a><button type="button" data-saved-remove="'+esc(a.id)+'" aria-label="Убрать из сохранённых: '+esc(a.title)+'">×</button></li>';}).join('')+'</ul>':'<p class="saved-dialog__empty">Пока нет сохранённых новостей. Нажмите «Сохранить» в статье или значок закладки в ленте, чтобы вернуться к ней позже.</p>')+(missing?'<p class="saved-dialog__note">Некоторые сохранённые материалы сейчас недоступны. <a href="news/">Открыть архив новостей</a></p>':'');
  }
  function syncBookmark(id){
    feed.querySelectorAll('.card').forEach(function(card){if(card.dataset.id===id){var button=card.querySelector('[data-act="save"]');if(button)button.setAttribute('aria-pressed',String(has('saved',id)));}});
    if(sheet.dataset.articleId===id){var button=document.getElementById('sheet-save'),on=has('saved',id);button.setAttribute('aria-pressed',String(on));button.textContent=on?'Сохранено':'Сохранить';}
  }
  function toggleSaved(id){
    var on=flip('saved',id);syncBookmark(id);if(savedDialog.open)drawSaved();
    toast(on?'Сохранено на этом устройстве':'Убрано из сохранённых');
    if(on&&window.F90Analytics)window.F90Analytics.event('bookmark_add',{article_id:id});
  }
  document.getElementById('saved-button').addEventListener('click',function(){document.querySelector('.site-menu').open=false;drawSaved();savedDialog.showModal();});
  document.getElementById('saved-close').addEventListener('click',function(){savedDialog.close();});
  savedDialog.addEventListener('close',function(){if(!sheet.open)document.querySelector('.site-menu summary').focus({preventScroll:true});});
  savedDialog.addEventListener('click',function(e){
    if(e.target===savedDialog)return savedDialog.close();
    var link=e.target.closest('[data-saved-open]');
    if(link){if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button>0)return;e.preventDefault();return openSheet(link.dataset.savedOpen);}
    var remove=e.target.closest('[data-saved-remove]');if(!remove)return;
    var buttons=Array.from(savedItems.querySelectorAll('[data-saved-remove]')),at=buttons.indexOf(remove);toggleSaved(remove.dataset.savedRemove);
    var next=savedItems.querySelectorAll('[data-saved-remove]');(next[Math.min(at,next.length-1)]||document.getElementById('saved-close')).focus({preventScroll:true});
  });
  document.getElementById('sheet-save').addEventListener('click',function(){if(byId(sheet.dataset.articleId))toggleSaved(sheet.dataset.articleId);});
  document.getElementById('sheet-share').addEventListener('click',function(){var a=byId(sheet.dataset.articleId);if(a)share(a);});
  document.getElementById('sheet-back').addEventListener('click',function(){sheet.close();});

  function openSheet(id,fromHistory) {
    var a = byId(id);
    if (!a) return;
    sheet.dataset.articleId=id;syncBookmark(id);document.getElementById('sheet-status').textContent='';
    document.getElementById('sheet-back').textContent=savedDialog.open?'К закладкам':'К ленте';
    document.getElementById('sheet-meta').textContent = a.cat + (a.type==='telegram'?'':' · '+F90Reading.time(a)+' чтения');
    document.getElementById('sheet-title').textContent = a.title;
    var media = document.getElementById('sheet-media');
    var videoSrc = F90Video.telegramSource(a);
    var validVideo = !!videoSrc;
    media.innerHTML = a.type === 'telegram' && validVideo ? '<video class="article-video" controls playsinline preload="metadata" src="' + esc(videoSrc) + '"' + (a.poster ? ' poster="' + esc(a.poster) + '"' : '') + ' aria-label="Видео к новости" onerror="this.nextElementSibling.hidden=false"></video><p class="video-error" hidden>Видео не загрузилось. Ссылка на источник — ниже.</p>' : (a.type === 'telegram' ? '<p class="video-error">Ролик пока недоступен. Ссылка на источник — ниже.</p>' : '');
    media.hidden = !media.innerHTML;
    document.getElementById('sheet-lede').textContent = a.lede;
    document.getElementById('sheet-body').innerHTML = F90Reading.details(a).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
      (a.type === 'telegram' && a.tg ? '<p class="sheet__src">Видео: <a href="https://t.me/' + esc(a.tg) + '" target="_blank" rel="noopener nofollow">Telegram-канал @' + esc(a.tg.split('/')[0]) + '</a></p>' : '') +
      (a.photo && a.photo.credit ? '<p class="sheet__src">Фото: ' + (/^https?:\/\//.test(a.photo.url || '') ? '<a href="' + esc(a.photo.url) + '" target="_blank" rel="noopener nofollow">' + esc(a.photo.credit) + '</a>' : esc(a.photo.credit)) + '</p>' : '') ;
    var guide=F90Reading.guideFor(a);
    if(guide)document.getElementById('sheet-body').insertAdjacentHTML('beforeend','<aside class="article-guide" aria-label="Разобраться в теме"><span>Разобраться в теме</span><a href="'+guide.href+'">'+esc(guide.title)+' →</a></aside>');
    var correction='mailto:jekator@mail.ru?subject='+encodeURIComponent('Ошибка в новости: '+String(a.title).replace(/[\r\n]/g,' '))+'&body='+encodeURIComponent('Ссылка на материал: '+articleUrl(a.id)+'\n\nЧто нужно исправить:\n');
    document.getElementById('sheet-body').insertAdjacentHTML('beforeend','<p class="sheet__src"><a href="'+esc(correction)+'">Сообщить об ошибке</a></p>');
    var clubLinks=F90.clubLinks(a);
    if(clubLinks)document.getElementById('sheet-body').insertAdjacentHTML('beforeend','<nav class="sheet-clubs" aria-label="Клубы в новости">'+clubLinks+'</nav>');
    var related=relatedTo(a);
    if(related.length)document.getElementById('sheet-body').insertAdjacentHTML('beforeend','<nav class="sheet-related" aria-label="Другие новости"><h3>Ещё по теме</h3>'+related.map(function(item){return '<a href="'+esc(F90ArticleURL.path(item))+'" data-related-open="'+esc(item.id)+'">'+esc(item.title)+'</a>';}).join('')+'</nav>');
    sheet.querySelector('.sheet__inner').scrollTop = 0;
    if(!sheet.open)sheet.showModal();
    if(!fromHistory)pushArticle(a);
    sheetRouteActive=true;routeMeta(a);markLeft(-1,id);
    F90Reader.mark(id);
    if(window.F90Analytics)window.F90Analytics.event("article_open",{article_id:id});
    media.querySelectorAll("video").forEach(function(v){v.dataset.articleId=id;});
    if(window.F90Analytics)window.F90Analytics.article(a.id,a.title);
  }

  sheet.addEventListener('click',function(e){var link=e.target.closest('[data-related-open]');if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button>0)return;e.preventDefault();openSheet(link.getAttribute('data-related-open'));});

  function share(a) {
    var url = articleUrl(a.id);
    if (navigator.share) navigator.share({ title: a.title, text: a.lede, url: url }).then(function(){if(window.F90Analytics)window.F90Analytics.event('share_success',{article_id:a.id,method:'native'});}).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { toast('Ссылка скопирована');if(window.F90Analytics)window.F90Analytics.event('share_success',{article_id:a.id,method:'clipboard'}); }, function () { toast(url); });
    else toast(url);
  }

  feed.addEventListener('click', function (e) {
    var open = e.target.closest('[data-open]');
    if(!open&&listView&&!e.target.closest('a,button,input,select,textarea,video,audio,summary')){
      var row=e.target.closest('article[data-id]'),selection=window.getSelection&&window.getSelection();
      if(row&&(!selection||selection.isCollapsed))return openSheet(row.dataset.id);
    }
    if(open){if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();return openSheet(open.getAttribute('data-open'));}
    var pl = e.target.closest('[data-play]');
    if (pl) {
      var card = pl.closest('.card');
      var vid = card.querySelector('video[data-video]');
      if (!vid) return toast('Файл видео не подключён: укажите video.src в articles.js');
      if (vid.paused) { delete vid.dataset.paused; vid.muted = false; vid.play(); card.classList.add('is-playing'); }
      else { vid.dataset.paused = '1'; vid.pause(); card.classList.remove('is-playing'); }
      return;
    }
    if (e.target.closest('[data-top]')) return feed.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    var btn = e.target.closest('[data-act]');
    if (!btn) return;
    var id = btn.closest('.card').getAttribute('data-id');
    var act = btn.getAttribute('data-act');
    if (act === 'like') btn.setAttribute('aria-pressed', flip('likes', id));
    if (act === 'save') toggleSaved(id);
    if (act === 'share') share(byId(id));
  });
  feed.addEventListener('scroll', function () { window.requestAnimationFrame(update); }, { passive: true });

  var chipDrag = null, chipMoved = false;
  function chipEdge() { chipsEl.classList.toggle('at-end', chipsEl.scrollLeft + chipsEl.clientWidth >= chipsEl.scrollWidth - 4); }
  chipsEl.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse') return;
    chipDrag = { x: e.clientX, left: chipsEl.scrollLeft };
    chipMoved = false;
  });
  window.addEventListener('pointermove', function (e) {
    if (!chipDrag) return;
    var dx = e.clientX - chipDrag.x;
    if (Math.abs(dx) > 4) { chipMoved = true; chipsEl.classList.add('is-drag'); }
    if (chipMoved) chipsEl.scrollLeft = chipDrag.left - dx;
  });
  window.addEventListener('pointerup', function () { chipDrag = null; chipsEl.classList.remove('is-drag'); });
  chipsEl.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { chipsEl.scrollLeft += e.deltaY; e.preventDefault(); }
  }, { passive: false });
  chipsEl.addEventListener('scroll', chipEdge, { passive: true });

  chipsEl.addEventListener('click', function (e) {
    if (chipMoved) { chipMoved = false; return; }   // это было перетаскивание, а не выбор рубрики
    var b = e.target.closest('.chip');
    if (!b) return;
    cat = b.dataset.section;
    document.getElementById('clubs-button').hidden=cat!=='Мои клубы';
    lgSync();
    var left = chipsEl.scrollLeft;
    buildChips();
    chipsEl.scrollLeft = left;                       // не сбрасывать положение списка рубрик
    var on = chipsEl.querySelector('[aria-pressed="true"]');
    if (on) {
      var l = on.offsetLeft - 14, r = on.offsetLeft + on.offsetWidth + 14;
      if (l < chipsEl.scrollLeft) chipsEl.scrollLeft = l;
      else if (r > chipsEl.scrollLeft + chipsEl.clientWidth) chipsEl.scrollLeft = r - chipsEl.clientWidth;
    }
    render();
  });

  document.getElementById('prev').addEventListener('click', function () { go(-1); });
  document.getElementById('next').addEventListener('click', function () { go(1); });
  document.getElementById('sheet-close').addEventListener('click', function () { sheet.close(); });
  sheet.addEventListener('close', function () {
    if(window.F90Analytics)window.F90Analytics.feed();var m=document.getElementById('sheet-media');m.querySelectorAll('video').forEach(function(v){v.pause();v.removeAttribute('src');v.load();});m.innerHTML='';
    var current=history.state&&history.state.f90News,restore=sheetRouteActive;
    sheetRouteActive=false;routeMeta(null);
    if(restore&&current&&current.kind==='article')history.go(-current.depth);
  });
  window.addEventListener('popstate',function(event){
    var route=event.state&&event.state.f90News;
    if(route&&route.kind==='article'&&byId(route.id)){openSheet(route.id,true);return;}
    sheetRouteActive=false;routeMeta(null);if(sheet.open)sheet.close();
  });
  window.addEventListener('hashchange',function(){
    if(history.state&&history.state.f90News&&history.state.f90News.kind==='feed')return;
    var id=location.hash.slice(1);if(byId(id))openSheet(id);
  });
  sheet.addEventListener('click', function (e) { if (e.target === sheet) sheet.close(); });

  document.addEventListener('keydown', function (e) {
    if (document.querySelector('dialog[open],.site-menu[open]') || e.target.closest('input,textarea,select,[contenteditable]')) return;
    if (e.key === 'ArrowDown' || e.key === 'j') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowUp' || e.key === 'k') { e.preventDefault(); go(-1); }
  });

  // боковые панели на широких экранах
  var sideL = document.getElementById('side-l');
  var sideItems=ALL.slice().sort(function(a,b){return (Date.parse(b.added)||0)-(Date.parse(a.added)||0);});
  function buildLeft() {
    sideL.innerHTML = '<div class="side__head"><h2>Новости</h2><a class="side__archive" href="news/">Все новости →</a></div><ul class="side__list">' + sideItems.map(function (x) {
      var t = F90.time(x),badge=F90LeagueBadge.resolve(x);
      return '<li><a class="side__item" data-side-open="'+esc(x.id)+'" href="'+esc(F90ArticleURL.path(x))+'">'+F90LeagueBadge.markup(badge)+
        '<span class="side__t">' + esc(x.title) + '</span><span class="side__m">' + esc(badge.name) + (t ? ' · ' + t : '') + '</span></a></li>';
    }).join('') + '</ul>'+(!sideItems.length?'<p class="side__empty">Пока нет опубликованных новостей.</p>':'');
    markLeft(Math.min(index(), list.length - 1));
  }
  function markLeft(i,openedId) {
    var id=openedId||(list[i]&&list[i].id),items = sideL.querySelectorAll('.side__item');
    for (var k = 0; k < items.length; k++) {var active=items[k].getAttribute('data-side-open')===id;items[k].classList.toggle('is-now',active);if(active)items[k].setAttribute('aria-current','true');else items[k].removeAttribute('aria-current');}
  }
  sideL.addEventListener('click', function (e) {
    var link=e.target.closest('[data-side-open]');
    if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button>0)return;
    e.preventDefault();openSheet(link.getAttribute('data-side-open'));
  });

  window.addEventListener('feed-settings',function(){render();});
  feed.addEventListener('click',function(e){if(e.target.closest('[data-clubs]')) F90.openClubs();});
  var available=RUBRICS.filter(function(r){return r!=='Лига конференций'||ALL.some(function(a){return a.rubric===r;});});
  tournamentEl.innerHTML='<option value="Все">Все турниры</option>'+available.map(function(r){var count=ALL.filter(function(a){return a.rubric===r;}).length;return '<option value="'+esc(r)+'">'+esc(r)+(count?' · '+count:' · матчи')+'</option>';}).join('');
  var navigation=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0],historyEntry=history.state||{};
  var feedReturn=!location.hash&&((navigation&&navigation.type==='back_forward')||historyEntry.f90FeedReturn===true)?readFeedReturn(historyEntry.f90Feed):null;
  if(historyEntry.f90FeedReturn){var cleanEntry=Object.assign({},historyEntry);delete cleanEntry.f90FeedReturn;try{history.replaceState(cleanEntry,'',location.href);}catch(_){}}
  if(feedReturn){
    if(['Все','Главное','Видео','Мои клубы'].indexOf(feedReturn.cat)>=0)cat=feedReturn.cat;
    if(['all','yesterday','archive','unread','catchup','digest'].indexOf(feedReturn.mode)>=0)readerMode=feedReturn.mode;
    if(Array.from(tournamentEl.options).some(function(option){return option.value===feedReturn.tournament;}))tournament=feedReturn.tournament;
    if(feedReturn.view==='list'||feedReturn.view==='cards'){viewChoice=feedReturn.view;listView=mobileMedia.matches&&viewChoice==='list';}
    F90.restoreSearch(feedReturn.query);document.getElementById('reader-mode').value=readerMode;tournamentEl.value=tournament;document.getElementById('clubs-button').hidden=cat!=='Мои клубы';syncView();lgSync();
  }
  tournamentEl.addEventListener('change',function(){tournament=this.value;lgSync();render();});
  function widenSearch(){
    F90.commitSearch();cat='Все';readerMode='archive';tournament='Все';
    document.getElementById('reader-mode').value=readerMode;tournamentEl.value=tournament;document.getElementById('clubs-button').hidden=true;buildChips();lgSync();render();
    if(toolsDialog.open)toolsDialog.close();
  }
  document.getElementById('search-widen').addEventListener('click',widenSearch);
  feed.addEventListener('click',function(e){if(e.target.closest('[data-widen-search]'))widenSearch();});
  document.getElementById('feed-context').addEventListener('click',function(e){
    var button=e.target.closest('[data-clear-filter]');if(!button)return;
    if(button.dataset.clearFilter==='query')F90.restoreSearch('');
    if(button.dataset.clearFilter==='tournament'){tournament='Все';tournamentEl.value=tournament;lgSync();}
    if(button.dataset.clearFilter==='period'){readerMode='archive';document.getElementById('reader-mode').value=readerMode;}
    render();toolsButton.focus({preventScroll:true});
  });
  feed.addEventListener('click',function(e){if(e.target.closest('[data-reset-feed]')){cat='Все';readerMode=mobileMedia.matches?'archive':'all';document.getElementById('reader-mode').value=readerMode;tournament='Все';tournamentEl.value='Все';document.getElementById('clubs-button').hidden=true;document.getElementById('search-clear').click();buildChips();lgSync();render();}});
  buildChips();
  document.getElementById('reader-mode').addEventListener('change',function(){readerMode=this.value;if(window.F90Analytics)window.F90Analytics.event(readerMode==='digest'?'digest_open':'reader_mode',{mode:readerMode});render();});
  document.getElementById('mobile-tools-reset').addEventListener('click',function(){
    readerMode='archive';document.getElementById('reader-mode').value=readerMode;tournament='Все';tournamentEl.value=tournament;lgSync();
    document.getElementById('search-clear').click();this.focus({preventScroll:true});
  });
  render();

  // Toolbar height changes with search, tournament controls and text wrapping.
  var topBar=document.querySelector('.top');
  function syncFeedInset(){document.documentElement.style.setProperty('--feed-top',Math.ceil(topBar.getBoundingClientRect().bottom+16)+'px');}
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(syncFeedInset).observe(topBar);
  window.addEventListener('resize',syncFeedInset);syncFeedInset();
  document.querySelectorAll('[data-feed-view]').forEach(function(button){button.addEventListener('click',function(){
    var current=list[Math.min(index(),list.length-1)],id=current&&current.id;
    viewChoice=button.dataset.feedView;try{localStorage.setItem('f90-feed-view',viewChoice);}catch(_){}
    listView=mobileMedia.matches&&viewChoice==='list';syncView();render();syncFeedInset();
    var at=list.findIndex(function(a){return a.id===id;});if(at>=0)feed.scrollTop=cardTop(at);
  });});
  function changeViewport(){var current=list[Math.min(index(),list.length-1)],id=current&&current.id;listView=mobileMedia.matches&&viewChoice!=='cards';syncView();buildChips();render();syncFeedInset();var at=list.findIndex(function(a){return a.id===id;});if(at>=0)feed.scrollTop=cardTop(at);}
  if(mobileMedia.addEventListener)mobileMedia.addEventListener('change',changeViewport);else mobileMedia.addListener(changeViewport);
  chipEdge();

  var hash = location.hash.slice(1);
  if (hash) {
    var at = list.map(function (a) { return a.id; }).indexOf(hash);
    if (at > -1) feed.scrollTop =cardTop(at);
    update();
    if(byId(hash))openSheet(hash);
  }
  function checkDay(){var day=F90Reader.day(Date.now());if(day!==calendarDay){calendarDay=day;if(readerMode==='all'||readerMode==='yesterday'){if(cat==='Главное'&&!F90Reader.dayItems(ALL,readerMode==='all'?'today':'yesterday').some(function(a){return F90Highlights.active(a);})){cat='Все';buildChips();}render();}}}
  function scheduleDay(){clearTimeout(dayTimer);dayTimer=setTimeout(function(){checkDay();scheduleDay();},Math.max(100,F90Reader.nextDay()-Date.now()+50));}
  scheduleDay();
  document.addEventListener('visibilitychange',function(){if(!document.hidden){checkDay();scheduleDay();}});
  // Navigation history belongs to this entry. Refresh and new visits stay fresh.
  window.addEventListener('pagehide',function(){rememberFeed();returnTicket++;returnInterrupted=false;});
  document.addEventListener('click',function(e){
    var a=e.target.closest('a[href]');if(!a||a.target==='_blank'||a.hasAttribute('download')||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button>0)return;
    if(a.hasAttribute('data-open')||a.hasAttribute('data-related-open')||a.hasAttribute('data-side-open')||a.hasAttribute('data-saved-open'))return;
    try{var url=new URL(a.href);if(url.origin===location.origin&&url.pathname!==location.pathname)rememberFeed();}catch(_){}
  },{capture:true});
  window.addEventListener('pageshow',function(e){if(e.persisted)restoreFeedPosition(readFeedReturn(history.state&&history.state.f90Feed));else if(feedReturn)restoreFeedPosition(feedReturn);});
  ['pointerdown','wheel','touchstart'].forEach(function(name){document.addEventListener(name,function(){returnTicket++;returnInterrupted=true;},{capture:true,passive:true});});
  // The feed is a contained scroller, so mobile browser pull-to-refresh cannot
  // reliably reach the document. Handle a deliberate pull at its start only.
  var refreshHint=document.getElementById('feed-refresh'),pull=null,pullRecovery=null,refreshBusy=false,suppressPullClickUntil=0;
  function resetPull(animate){
    var offset=pull&&pull.offset||0;pull=null;
    feed.removeEventListener('touchmove',movePull);
    if(pullRecovery){pullRecovery.cancel();pullRecovery=null;}
    feed.style.transform='';feed.classList.remove('is-pulling');refreshHint.hidden=true;refreshHint.classList.remove('is-ready');
    if(animate&&offset&&!reduce&&feed.animate)pullRecovery=feed.animate([{transform:'translateY('+offset+'px)'},{transform:'translateY(0)'}],{duration:180,easing:'ease-out'});
  }
  function hasSelection(){var selection=window.getSelection&&window.getSelection();return selection&&!selection.isCollapsed;}
  feed.addEventListener('touchstart',function(e){
    if(refreshBusy)return;resetPull(false);
    if(!mobileMedia.matches||e.touches.length!==1||feed.scrollTop>1||document.querySelector('dialog[open]')||hasSelection()||e.target.closest('button,input,textarea,select,video,audio,[contenteditable]'))return;
    for(var node=e.target;node&&node!==feed;node=node.parentElement)if(node.scrollTop>1)return;
    pull={x:e.touches[0].clientX,y:e.touches[0].clientY,distance:0,offset:0,active:false};
    feed.addEventListener('touchmove',movePull,{passive:false});
  },{passive:true});
  function movePull(e){
    if(!pull)return;
    if(e.touches.length!==1||hasSelection()||document.querySelector('dialog[open]')){resetPull(true);return;}
    var dy=e.touches[0].clientY-pull.y,dx=e.touches[0].clientX-pull.x;
    if(!pull.active){
      if(dy< -8||Math.abs(dx)>Math.max(12,Math.abs(dy))||feed.scrollTop>1){resetPull(false);return;}
      if(dy<12)return;
      if(!e.cancelable){resetPull(false);return;}
      pull.active=true;feed.classList.add('is-pulling');refreshHint.hidden=false;
    }
    if(!e.cancelable){resetPull(true);return;}e.preventDefault();
    pull.distance=Math.max(0,dy);pull.offset=Math.min(96,pull.distance*.55);feed.style.transform='translateY('+pull.offset+'px)';
    var ready=pull.distance>=120;refreshHint.classList.toggle('is-ready',ready);refreshHint.textContent=ready?'Отпустите, чтобы обновить':'Потяните вниз, чтобы обновить';
  }
  feed.addEventListener('touchend',function(){
    if(!pull)return;
    var refresh=pull.active&&pull.distance>=120;
    if(pull.active)suppressPullClickUntil=performance.now()+450;
    resetPull(!refresh);
    if(!refresh)return;
    if(navigator.onLine===false){toast('Нет подключения. Обновите ленту, когда появится интернет.');return;}
    refreshBusy=true;refreshHint.hidden=false;refreshHint.textContent='Обновляем…';location.reload();
  });
  feed.addEventListener('touchcancel',function(){if(pull&&pull.active)suppressPullClickUntil=performance.now()+450;resetPull(true);});
  feed.addEventListener('click',function(e){if(performance.now()<suppressPullClickUntil){e.preventDefault();e.stopImmediatePropagation();}},{capture:true});
  window.addEventListener('resize',function(){resetPull(false);});
  setInterval(function(){if(cat==='Главное'&&list.some(function(a){return !F90Highlights.active(a);})){if(!ALL.some(function(a){return F90Highlights.active(a);}))cat='Все';buildChips();render();}},60000);
  feed.focus({ preventScroll: true });
})();
