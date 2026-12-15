(function () {
  'use strict';
  var COUNTER_ID = 115109079;
  var KEY = 'f90-analytics-consent-v1';
  var MAX_AGE = 180 * 24 * 60 * 60 * 1000;
  if (location.origin !== 'https://90plus.ru' || /^\/(admin|api)(\/|$)|^\/login\.html$/.test(location.pathname)) return;
  if (window.F90Analytics) return;

  var started = false, choice = readChoice(), banner;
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
    if (!started || choice !== 'granted') return;
    window.ym(COUNTER_ID, 'hit', url, {title: title || document.title, referer: cleanUrl(document.referrer)});
  }
  function start() {
    if (started || choice !== 'granted') return;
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
    updateStatus();
    if (value === 'granted') start();
    // Reload removes the loaded counter and its timers after withdrawing consent.
    else if (started) location.reload();
  }
  function updateStatus() {
    var status = document.getElementById('analytics-choice');
    if (status) status.textContent = choice === 'granted' ? 'Статистика посещений включена.' : choice === 'denied' ? 'Статистика посещений отключена.' : 'Вы ещё не выбрали, разрешать ли статистику посещений.';
  }
  function openSettings() {
    banner.hidden = false;
    banner.querySelector('button').focus();
  }
  window.F90Analytics = {
    settings: openSettings,
    article: function (id, title) {
      if (/^[a-zA-Z0-9_-]+$/.test(id)) sendPage(location.origin + '/news/' + id + '.html', title);
    },
    feed: function () { sendPage(cleanUrl(location.href)); }
  };
  banner = document.createElement('section');
  banner.className = 'analytics-notice';
  banner.setAttribute('aria-label', 'Настройки статистики посещений');
  banner.innerHTML = '<p><strong>Поможете улучшить сайт?</strong> С вашего согласия Яндекс Метрика соберёт статистику посещений с помощью cookies. Можно отказаться и продолжить чтение. <a href="/storage.html#analytics">Какие данные собираются</a></p><div><button type="button" data-analytics-choice="granted">Разрешить статистику</button><button type="button" data-analytics-choice="denied">Без статистики</button></div>';
  banner.hidden = choice !== null;
  banner.addEventListener('click', function (event) {
    var button = event.target.closest('[data-analytics-choice]');
    if (button) setChoice(button.getAttribute('data-analytics-choice'));
  });
  document.body.appendChild(banner);
  document.addEventListener('click', function (event) {
    if (event.target.closest('[data-analytics-settings]')) openSettings();
  });
  window.addEventListener('storage', function (event) {
    if (event.key === KEY || event.key === null) {
      choice = readChoice();
      if (started && choice !== 'granted') location.reload();
      else { banner.hidden = choice !== null; updateStatus(); if (choice === 'granted') start(); }
    }
  });
  updateStatus();start();
})();
