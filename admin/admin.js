(function () {
  var $ = function (id) { return document.getElementById(id); };
  var state = { site: { demo: true }, articles: [], cur: -1, photo: null, reviewDraft:null };
  var statusEl = $('status');

  var formStatus = $('form-status');
  function reviewContext(title,reason,action){
    var panel=$('editorial-context');panel.replaceChildren();
    [title,reason,action].filter(Boolean).forEach(function(text,i){var el=document.createElement(i===0?'strong':'p');el.textContent=text;panel.append(el);});panel.hidden=false;
  }
  function say(msg, err) {
    statusEl.textContent = msg; statusEl.className = 'status' + (err ? ' err' : '');
    formStatus.textContent = msg; formStatus.className = 'status' + (err ? ' err' : '');
    if (err) formStatus.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function api(path, data) {
    return fetch(path, {
      method: data ? 'POST' : 'GET',
      headers: { 'x-admin': '1', 'content-type': 'application/json' },
      body: data ? JSON.stringify(data) : undefined
    }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || r.status); return j; }); });
  }
  function colorFor(name) {
    var h = 0; for (var i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
    return 'hsl(' + h + ' 70% 55%)';
  }
  function slug(s) {
    var map = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ы: 'y', э: 'e', ю: 'yu', я: 'ya' };
    return s.toLowerCase().split('').map(function (c) { return map[c] !== undefined ? map[c] : c; }).join('')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'news';
  }

  function renderList() {
    $('list').innerHTML = state.articles.map(function (a, i) {
      return '<div class="item' + (i === state.cur ? ' is-on' : '') + '"><div><b>' + esc(a.title) + '</b><small>' + (a.featured&&Date.parse(a.featuredUntil)>Date.now()?'★ Главное · ':'') + esc(a.cat) + ' · ' + a.type + '</small></div>' +
        '<div class="btns"><button type="button" data-up="' + i + '" aria-label="Выше">↑</button><button type="button" data-down="' + i + '" aria-label="Ниже">↓</button>' +
        '<button type="button" data-edit="' + i + '">Править</button></div></div>';
    }).join('') || '<p class="hint">Лента пуста. Нажмите «Новая карточка».</p>';
    var cats = {}; state.articles.forEach(function (a) { cats[a.cat] = 1; });
    $('cats').innerHTML = Object.keys(cats).map(function (c) { return '<option value="' + esc(c) + '">'; }).join('');
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function showType() {
    var t = $('type').value;
    document.querySelectorAll('[data-for]').forEach(function (f) { f.hidden = f.getAttribute('data-for') !== t; });
  }

  function fill(a) {
    $('editorial-context').hidden=true;
    a = a || { type: 'news', cat: '', league: '', title: '', lede: '', body: [], read: 1 };
    $('type').value = a.type; showType();
    $('cat').value = a.cat || ''; $('league').value = a.league || ''; $('rubric').value = a.rubric || '';
    $('featured').checked=a.featured===true&&Date.parse(a.featuredUntil)>Date.now();
    var until=Date.parse(a.featuredUntil)>Date.now()?new Date(a.featuredUntil):new Date(Date.now()+86400000);
    $('featured-until').value=new Date(until.getTime()-until.getTimezoneOffset()*60000).toISOString().slice(0,16);
    $('title').value = a.title || ''; $('lede').value = a.lede || '';
    $('author').value=a.author||'';
    $('source-name').value=a.src?.name||'';$('source-url').value=a.src?.url||'';
    $('media-author').value=a.rights?.author||'';$('rights-basis').value=a.rights?.basis||'unknown';$('rights-url').value=a.rights?.url||'';$('rights-checked').value=a.rights?.checked||'';$('rights-editor').value=a.rights?.editor||'';
    $('background').value=(a.background||[]).join('\n\n');
    $('body').value = (a.body || []).join('\n\n');
    $('alt').value = a.alt || '';
    state.photo = a.img || null;
    $('preview').hidden = !a.img;
    if (a.img) $('preview').src = '/assets/img/' + a.img + (a.img === 'photo-f158515625' ? '-960' : '-500') + '.webp';
    var m = a.match || {}; $('m-home').value = m.home || ''; $('m-away').value = m.away || '';
    $('m-hs').value = m.hs != null ? m.hs : ''; $('m-as').value = m.as != null ? m.as : '';
    $('m-min').value = m.min || 'Финал'; $('m-hc').value = m.hc || '#e63946'; $('m-ac').value = m.ac || '#2a7de1';
    var t = a.transfer || {}; $('t-player').value = t.player || ''; $('t-fee').value = t.fee || ''; $('t-from').value = t.from || ''; $('t-to').value = t.to || '';
    var q = a.quote || {}; $('q-text').value = q.text || ''; $('q-by').value = q.by || '';
    var s = a.big || {}; $('s-value').value = s.value || ''; $('s-label').value = s.label || '';
    $('tg-link').value = a.tg ? 'https://t.me/' + a.tg : '';
    var v = a.video || {}; $('v-src').value = v.src || ''; $('v-len').value = v.len || '';
    $('tb-rows').value = a.table ? a.table.rows.map(function (r) { return r.team + ' | ' + r.pts + ' | ' + r.gd; }).join('\n') : '';
    $('tr-games').value = a.tour ? a.tour.games.map(function (g) { return g.h + ' | ' + g.hs + ':' + g.as + ' | ' + g.a; }).join('\n') : '';
  }

  function collect() {
    var type = $('type').value;
    var body = $('body').value.split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean);
    var background=$('background').value.split(/\n\s*\n/).map(function(p){return p.trim();}).filter(Boolean);
    var words = (body.concat(background).join(' ') + ' ' + $('lede').value).split(/\s+/).length;
    var cur = state.reviewDraft || state.articles[state.cur] || {};
    var a = Object.assign({},cur,{
      id: cur.id || slug($('title').value) + '-' + Date.now().toString(36).slice(-4),
      type: type, cat: $('cat').value.trim(), league: $('league').value.trim(), rubric: $('rubric').value,
      title: $('title').value.trim(), lede: $('lede').value.trim(),
      read: Math.max(1, Math.round(words / 180)), body: body, background:background
    });
    ['match','transfer','quote','big','table','tour','video'].forEach(function(key){delete a[key];});
    a.author=$('author').value.trim();
    var sourceUrl=$('source-url').value.trim();if(sourceUrl)a.src={name:$('source-name').value.trim(),url:sourceUrl};else delete a.src;
    a.rights={author:$('media-author').value.trim(),basis:$('rights-basis').value,url:$('rights-url').value.trim(),checked:$('rights-checked').value,editor:$('rights-editor').value.trim()};
    if(JSON.stringify(a)!==JSON.stringify(cur))a.modified=new Date().toISOString();
    a.featured=$('featured').checked;
    if(a.featured){var expires=new Date($('featured-until').value);if(Number.isFinite(+expires))a.featuredUntil=expires.toISOString();}

    if (cur.photo && !state.photo) a.photo = cur.photo;
    if (cur.added) a.added = cur.added;
    if (state.photo) { a.img = state.photo; a.alt = $('alt').value.trim() || a.title; }
    if (type === 'match') a.match = { home: $('m-home').value.trim(), away: $('m-away').value.trim(), hs: +$('m-hs').value, as: +$('m-as').value, min: $('m-min').value.trim() || 'Финал', hc: $('m-hc').value, ac: $('m-ac').value };
    if (type === 'transfer') a.transfer = { player: $('t-player').value.trim(), from: $('t-from').value.trim(), to: $('t-to').value.trim(), fee: $('t-fee').value.trim() };
    if (type === 'quote') a.quote = { text: $('q-text').value.trim(), by: $('q-by').value.trim() };
    if (type === 'stat') a.big = { value: $('s-value').value.trim(), label: $('s-label').value.trim() };
    if (type === 'telegram') { var mt = $('tg-link').value.match(/t\.me\/(?:s\/)?([A-Za-z0-9_]{4,})\/(\d+)/); a.tg = mt ? mt[1] + '/' + mt[2] : ''; }
    if (type === 'video') a.video = { src: $('v-src').value.trim(), len: $('v-len').value.trim() || '0:30' };
    if (type === 'table') {
      var rows = $('tb-rows').value.split('\n').map(function (l) { return l.split('|').map(function (x) { return x.trim(); }); }).filter(function (p) { return p[0]; });
      a.table = { rows: rows.map(function (p) { return { team: p[0], c: colorFor(p[0]), p: '', gd: p[2] || '0', pts: +p[1] || 0 }; }) };
    }
    if (type === 'tour') {
      var gs = $('tr-games').value.split('\n').map(function (l) { return l.split('|').map(function (x) { return x.trim(); }); }).filter(function (p) { return p[0] && p[1] && p[2]; });
      a.tour = { games: gs.map(function (p) { var sc = p[1].split(':'); return { h: p[0], a: p[2], hs: +sc[0] || 0, as: +sc[1] || 0, hc: colorFor(p[0]), ac: colorFor(p[2]) }; }) };
    }
    return a;
  }

  function validate(a) {
    if(a.src&&!/^https:\/\//.test(a.src.url))return 'Укажите защищённую ссылку https:// на источник.';
    if(a.rights.url&&!/^https:\/\//.test(a.rights.url))return 'Ссылка на лицензию должна начинаться с https://.';
    if(a.rights.basis!=='unknown'&&(!a.rights.checked||!a.rights.editor))return 'Укажите дату проверки прав и редактора.';
    if (!a.cat || !a.title || !a.lede) return 'Заполните рубрику, заголовок и описание.';
    if (a.type === 'telegram' && !a.tg) return 'Вставьте ссылку на пост вида https://t.me/название_канала/12345.';
    if (a.type === 'match' && (!a.match.home || !a.match.away)) return 'Укажите оба клуба.';
    if (a.type === 'table' && !a.table.rows.length) return 'Добавьте строки таблицы.';
    if (a.type === 'tour' && !a.tour.games.length) return 'Добавьте матчи тура в формате «Хозяева | 3:2 | Гости».';
    return '';
  }

  // photo: resize in the browser, send three webp sizes to the local server
  function resize(bmp, w) {
    var width = Math.min(w, bmp.width), height = Math.round(bmp.height * width / bmp.width);
    var c = document.createElement('canvas'); c.width = width; c.height = height;
    c.getContext('2d').drawImage(bmp, 0, 0, width, height);
    return new Promise(function (res) {
      c.toBlob(function (b) {
        var r = new FileReader();
        r.onload = function () { res(String(r.result).split(',')[1]); };
        r.readAsDataURL(b);
      }, 'image/webp', 0.82);
    });
  }
  $('photo').addEventListener('change', function () {
    var f = this.files[0]; if (!f) return;
    say('Обрабатываю фото…');
    createImageBitmap(f).then(function (bmp) {
      return Promise.all([resize(bmp, 500), resize(bmp, 960), resize(bmp, 1280)]).then(function (r) {
        var name = 'photo-u' + Date.now().toString(36);
        return api('/api/photo', { name: name, w500: r[0], w960: r[1], w1280: r[2] }).then(function () {
          state.photo = name; $('preview').src = '/assets/img/' + name + '-500.webp'; $('preview').hidden = false;
          say('Фото загружено.');
        });
      });
    }).catch(function (e) { say('Не удалось обработать фото: ' + e.message, true); });
  });

  $('type').addEventListener('change', showType);
  // переносит форму в список; true, если получилось
  function applyForm(quiet) {
    var a = collect(), err = validate(a);
    if(a.featured&&(!a.featuredUntil||Date.parse(a.featuredUntil)<=Date.now()))err='Для «Главного» укажите время окончания позже текущего.';
    if (err) { say(err, true); return false; }
    if (state.cur < 0) { state.articles.unshift(a); state.cur = 0; } else state.articles[state.cur] = a;
    state.reviewDraft=null;
    renderList();
    if (!quiet) say('Карточка добавлена в список слева. Теперь нажмите «Сохранить на сайт».');
    return true;
  }
  function formHasText() { return !!($('title').value.trim() || $('lede').value.trim()); }
  $('form').addEventListener('submit', function (e) { e.preventDefault(); applyForm(); });
  $('new').addEventListener('click', function () { state.cur = -1; state.reviewDraft=null;fill(); renderList(); $('title').focus(); say('Новая карточка.'); });
  document.addEventListener('editorial-draft',function(e){
    if(!state.revision){say('Подождите загрузки ленты и снова откройте черновик.',true);return;}
    if(formHasText()&&!confirm('Открыть черновик? Несохранённые изменения формы будут заменены.'))return;
    var incoming=e.detail.draft||e.detail,existing=state.articles.findIndex(function(a){return a.id===incoming.id;});
    state.cur=existing;state.reviewDraft=Object.assign({},existing>=0?state.articles[existing]:{},incoming,{origin:'manual'});fill(state.reviewDraft);
    reviewContext('Черновик из очереди — ещё не опубликован',e.detail.reason,e.detail.review?.action||'Проверьте источник и главный ответ перед сохранением.');
    renderList();$('form').scrollIntoView({block:'start',behavior:'smooth'});say('Черновик открыт. Проверьте источник, главный ответ и медиа. Публикация — только по кнопке «Сохранить на сайт».');
  });
  document.addEventListener('editorial-existing',function(e){
    if(!state.revision){say('Подождите загрузки ленты.',true);return;}
    var existing=state.articles.findIndex(function(a){return a.id===e.detail.id;});
    if(existing<0){say('Эта статья уже вышла из текущей ленты. Обновите очередь и откройте ссылку для сравнения.',true);return;}
    if(formHasText()&&!confirm('Открыть опубликованную статью? Несохранённые изменения формы будут заменены.'))return;
    state.cur=existing;state.reviewDraft=null;fill(state.articles[existing]);renderList();
    reviewContext('Редактируется существующая публикация',e.detail.title,'Сверьте новые сведения и дополните статью. После успешного сохранения отдельно уберите повтор из очереди.');
    $('form').scrollIntoView({block:'start',behavior:'smooth'});say('Открыта существующая статья. Её адрес сохранится после редактирования.');
  });
  $('delete').addEventListener('click', function () {
    if (state.cur < 0) return;
    if (!confirm('Удалить карточку «' + state.articles[state.cur].title + '»?')) return;
    state.articles.splice(state.cur, 1); state.cur = -1; state.reviewDraft=null;fill(); renderList(); say('Карточка удалена из списка. Сохраните ленту.');
  });
  $('clear').addEventListener('click', function () {
    if (!confirm('Удалить ВСЕ карточки из списка? Файлы изменятся только после «Сохранить на сайт».')) return;
    state.articles = []; state.cur = -1;state.reviewDraft=null; fill(); renderList(); say('Лента очищена в списке.');
  });
  $('demo').addEventListener('change', function () { state.site.demo = this.checked; });
  $('list').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var i;
    if (b.dataset.edit != null) { state.cur = +b.dataset.edit; state.reviewDraft=null;fill(state.articles[state.cur]); }
    if (b.dataset.up != null) { i = +b.dataset.up; if (i > 0) { state.articles.splice(i - 1, 0, state.articles.splice(i, 1)[0]); state.cur = -1; } }
    if (b.dataset.down != null) { i = +b.dataset.down; if (i < state.articles.length - 1) { state.articles.splice(i + 1, 0, state.articles.splice(i, 1)[0]); state.cur = -1; } }
    renderList();
  });
  $('save').addEventListener('click', function () {
    if (formHasText() && !applyForm(true)) return;
    if (!state.articles.length && !confirm('В ленте нет ни одной карточки. Сохранить пустую ленту?')) return;
    $('save').disabled=true;
    api('/api/save', { site: state.site, articles: state.articles, revision:state.revision })
      .then(function (r) { state.revision=r.revision;$('editorial-context').hidden=true;(r.resolvedReviews||[]).forEach(function(id){state.articles.forEach(function(a){if(a.editorialReviewId===id)delete a.editorialReviewId;});});document.dispatchEvent(new Event('editorial-published'));say('Сохранено: ' + r.count + ' карточек. '+(r.published?'Отправлено на сайт.':'Обновите локальную страницу сайта.')); })
      .catch(function (e) { say(e.message, true); }).finally(function(){$('save').disabled=false;});
  });

  $('admin-logout').addEventListener('click',function(){api('/api/logout',{}).then(function(){try{localStorage.setItem('f90-editor-tools','off');}catch(_){}location.href='/login.html';}).catch(function(e){say(e.message,true);});});
  function toolsLabel(){var on=false;try{on=localStorage.getItem('f90-editor-tools')==='1';}catch(_){}$('editor-tools-toggle').textContent=on?'Скрыть кнопки «Править»':'Показывать кнопки «Править»';}
  $('editor-tools-toggle').addEventListener('click',function(){try{localStorage.setItem('f90-editor-tools',localStorage.getItem('f90-editor-tools')==='1'?'off':'1');toolsLabel();}catch(_){say('Браузер не разрешает сохранить настройку.',true);}});
  api('/api/data').then(function (d) {
    state.site = d.site; state.articles = d.articles; state.revision=d.revision;
    try{localStorage.setItem('f90-analytics-excluded','1');$('editor-analytics-status').textContent='Ваши посещения в этом браузере не учитываются в Метрике.';}catch(_){$('editor-analytics-status').textContent='Для исключения ваших посещений разрешите хранение настроек сайта в браузере.';}
    try{if(localStorage.getItem('f90-editor-tools')!=='off')localStorage.setItem('f90-editor-tools','1');}catch(_){}
    toolsLabel();
    var editId=new URLSearchParams(location.search).get('edit');
    if(editId){state.cur=state.articles.findIndex(function(a){return a.id===editId;});if(state.cur<0)say('Новость не найдена в актуальной ленте.',true);}
    $('demo').checked = !!d.site.demo;
    fill(state.cur>=0?state.articles[state.cur]:undefined); renderList();
  }).catch(function () { say('Редактор работает только через node server.mjs (см. инструкцию).', true); });
})();
