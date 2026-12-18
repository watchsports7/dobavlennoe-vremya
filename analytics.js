(function () {
  'use strict';
  var COUNTER_ID = 115109079;
  var KEY = 'f90-analytics-consent-v1';
  var MAX_AGE = 180 * 24 * 60 * 60 * 1000;
  if (location.origin !== 'https://90plus.ru' || /^\/(admin|api)(\/|$)|^\/login\.html$/.test(location.pathname)) return;
  if (window.F90Analytics) return;

  var started = false, choice = readChoice(), banner, lastPage='';
  function excluded() {
    if (typeof navigator !== 'undefined' && navigator.webdriver === true) return true;
    if (new URL(location.href).searchParams.get('f90_test') === '1') return true;
    try {
      var editor = localStorage.getItem('f90-editor-tools');
      return localStorage.getItem('f90-analytics-excluded') === '1' || editor === '1' || editor === 'off';
    } catch (_) { return false; }
  }
  function readChoice() {
    try {
      var record = JSON.parse(localStorage.getItem(KEY));
      return record && record.expires > Date.now() && ['granted', 'denied'].indexOf(record.value) >= 0 ? record.value : null;
    } catch (_) { return null; }
  }
  function cleanUrl(value) {
    try {
      var url = new URL(value);
      if (!/^https?:$/.test(url.protocol)) return '';
      if (url.origin === location.origin && /^\/(admin|api)(\/|$)|^\/login\.html$/.test(url.pathname)) return url.origin + '/';
      var safe = new URL(url.origin + url.pathname);
      ['utm_source','utm_medium','utm_campaign','utm_content'].forEach(function (key) {
        var value = url.searchParams.get(key);
        if (value && /^[a-zA-Z0-9_-]{1,80}$/.test(value)) safe.searchParams.set(key, value);
      });
      return safe.href;
    } catch (_) { return ''; }
  }
  function sendPage(url, title) {
    if (!started || choice !== 'granted' || excluded()) return;
    if(lastPage===url)return;
    lastPage=url;
    window.ym(COUNTER_ID, 'hit', url, {title: title || document.title, referer: cleanUrl(document.referrer)});
  }
  var goals=['card_view','card_attention','article_open','bookmark_add','club_follow','video_play','video_complete','share_success','reader_mode','digest_open'];
  function event(name,params){
    if(!started||choice!=='granted'||excluded()||goals.indexOf(name)<0)return false;
    var safe={};
    ['article_id','club_id','mode','method'].forEach(function(k){if(typeof params?.[k]==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(params[k]))safe[k]=params[k];});
    if(Number.isFinite(params?.seconds))safe.seconds=Math.max(0,Math.min(600,Math.round(params.seconds)));
    window.ym(COUNTER_ID,'reachGoal',name,safe);return true;
  }
  function start() {
    if (started || choice !== 'granted' || excluded()) return;
    started = true;
    window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
    window.ym.l = Date.now();
    window.ym(COUNTER_ID, 'init', {defer: true, webvisor: false, clickmap: false, trackLinks: false, ecommerce: false, accurateTrackBounce: true, disableYtm: true});
    sendPage(cleanUrl(location.href));
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + COUNTER_ID;
    script.referrerPolicy = 'origin';
    document.head.appendChild(script);
  }
  function setChoice(value) {
    choice = value;
    try { localStorage.setItem(KEY, JSON.stringify({value: value, expires: Date.now() + MAX_AGE})); } catch (_) {}
    banner.hidden = true;
    reserveSpace();
    updateStatus();
    if (value === 'granted') start();
    // Reload removes the loaded counter and its timers after withdrawing consent.
    else if (started) location.reload();
    if(typeof Event!=='undefined'&&window.dispatchEvent)window.dispatchEvent(new Event('f90-consent'));
  }
  function updateStatus() {
    var status = document.getElementById('analytics-choice');
    if (status && excluded()) { status.textContent = 'Посещения редактора и проверки в этом браузере не отправляются в статистику.'; return; }
    if (status) status.textContent = choice === 'granted' ? 'Статистика посещений включена.' : choice === 'denied' ? 'Статистика посещений отключена.' : 'Вы ещё не выбрали, разрешать ли статистику посещений.';
  }
  function openSettings() {
    if (excluded()) { updateStatus(); return; }
    banner.hidden = false;
    reserveSpace();
    banner.querySelector('button').focus();
  }
  window.F90Analytics = {
    settings: openSettings,
    allowed:function(){return started&&choice==='granted'&&!excluded();},event:event,
    article: function (id, title) {
      if (/^[a-zA-Z0-9_-]+$/.test(id)) sendPage(location.origin + '/' + (window.F90ArticleURL?window.F90ArticleURL.path(id):'news/'+id+'.html'), title);
    },
    // Closing a dialog is not another visit to the home page.
    feed: function () {}
  };
  banner = document.createElement('section');
  banner.className = 'analytics-notice';
  banner.setAttribute('aria-label', 'Настройки статистики посещений');
  banner.innerHTML = '<p>Разрешить Яндекс Метрике собирать статистику с cookies? <a href="/storage.html#analytics">Подробнее</a></p><div><button type="button" data-analytics-choice="granted">Разрешить</button><button type="button" data-analytics-choice="denied">Отказаться</button></div>';
  banner.hidden = choice !== null || excluded();
  banner.addEventListener('click', function (event) {
    var button = event.target.closest('[data-analytics-choice]');
    if (button) setChoice(button.getAttribute('data-analytics-choice'));
  });
  document.body.appendChild(banner);
  function reserveSpace(){if(document.documentElement?.style&&banner.getBoundingClientRect)document.documentElement.style.setProperty('--analytics-space',!banner.hidden&&(window.innerWidth<=600||document.documentElement.classList.contains('is-mobile'))?(Math.ceil(banner.getBoundingClientRect().height)+24)+'px':'0px');}
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(reserveSpace).observe(banner);
  window.addEventListener('resize',reserveSpace);reserveSpace();
  document.addEventListener('click', function (event) {
    if (event.target.closest('[data-analytics-settings]')) openSettings();
  });
  window.addEventListener('storage', function (event) {
    if (event.key === 'f90-analytics-excluded' || event.key === 'f90-editor-tools' || event.key === null) {
      if (started && excluded()) { location.reload(); return; }
      banner.hidden = choice !== null || excluded(); reserveSpace(); updateStatus();
    }
    if (event.key === KEY || event.key === null) {
      choice = readChoice();
      if (started && choice !== 'granted') location.reload();
      else { banner.hidden = choice !== null || excluded(); reserveSpace();updateStatus(); if (choice === 'granted') start(); }
    }
  });
  updateStatus();start();
})();
