// Автоматический редактор ленты: читает RSS, отбирает футбол по рубрикам, просит Claude
// пересказать новость и дописывает карточки в articles.js.
//
//   node auto/run.mjs --dry     только показать, что было бы отобрано (ключ не нужен)
//   node auto/run.mjs           полный запуск (нужна переменная окружения ANTHROPIC_API_KEY)
//
// Защиты (не отключаются настройкой):
//  - модель видит только заголовок и краткое описание из ленты, поэтому выдумать детали ей не из чего;
//  - каждое число в готовой карточке должно быть в исходной заметке, иначе карточка отбрасывается;
//  - цитата принимается, только если она дословно есть в исходнике;
//  - к каждой карточке сохраняется ссылка на источник; фото чужих сайтов не берутся.
import fs from 'node:fs';
import {thumbnail,telegramPreview,videoSource,cacheTelegramVideo,cleanupTelegramVideos} from './telegram-preview.mjs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONFIG = JSON.parse(fs.readFileSync(path.join(ROOT, 'auto', 'config.json'), 'utf8'));
const SEEN_FILE = path.join(ROOT, 'auto', 'seen.json');
const ARTICLES_FILE = path.join(ROOT, 'articles.js');
const DRY = process.argv.includes('--dry');
const CATS = ['Матч', 'Трансфер', 'Травма', 'Цитата', 'Новости', 'Слух', 'Судейство'];
const TYPES = ['news', 'match', 'transfer', 'injury', 'quote'];

const log = (...a) => console.log('[auto]', ...a);

// ---------- RSS ----------
const decode = (s) => s
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
  .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const tag = (x, t) => { const m = x.match(new RegExp('<' + t + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + t + '>')); return m ? decode(m[1]) : ''; };

async function readFeed(src) {
  const res = await fetch(src.url, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; DobavlennoeVremyaBot/1.0)' }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(src.name + ': HTTP ' + res.status);
  const xml = await res.text();
  return [...xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/g)].map((m) => {
    const x = m[1];
    const cats = [...x.matchAll(/<category(?:\s[^>]*)?>([\s\S]*?)<\/category>/g)].map((c) => decode(c[1]));
    return {
      source: src.name,
      title: tag(x, 'title'),
      text: tag(x, 'description'),
      link: tag(x, 'link') || tag(x, 'guid'),
      guid: tag(x, 'guid') || tag(x, 'link'),
      date: new Date(tag(x, 'pubDate')),
      cats
    };
  }).filter((i) => i.title && i.link);
}

const norm = (s) => s.toLowerCase().replace(/ё/g, 'е');
// Рубрика определяется кодом по разделу ленты и словам, не моделью.
function rubricOf(i) {
  const cats = norm(i.cats.join(' | '));
  const all = norm([i.title, i.text, i.cats.join(' ')].join(' '));
  if (/лиг[аиуе] чемпионов|\bлч\b/.test(all)) return 'Лига чемпионов';
  if (/лиг[аиуе] европы|\bле\b/.test(all)) return 'Лига Европы';
  if (/лиг[аиуе] конференций/.test(all)) return 'Лига конференций';
  const by = [
    ['Россия', /рпл|кубок россии|фнл|юфл|росси|рфс/],
    ['Англия', /англи|апл\b/],
    ['Испания', /испани|ла лига/],
    ['Франция', /франци/],
    ['Германия', /германи|бундеслиг/]
  ];
  for (const [r, re] of by) if (re.test(cats)) return r;           // сначала по разделу ленты
  const byText = { 'Россия': /рпл|кубок росси|фнл|юфл|рфс|сборн\S* росси|российск\S* премьер/ };
  for (const [r, re] of by) if ((byText[r] || re).test(all)) return r;   // потом по тексту
  return null;
}

function relevant(i) {
  const hay = norm([i.title, i.text, i.cats.join(' ')].join(' '));
  const isFootball = i.cats.some((c) => /футбол/i.test(c)) && !/dota|cs ?2|киберспорт|кибер|хоккей|баскетбол|волейбол/i.test(hay);
  i.rubric = rubricOf(i);
  const inc = !!i.rubric && (CONFIG.rubrics ? CONFIG.rubrics.enabled : ['Россия']).includes(i.rubric);
  const exc = CONFIG.exclude.some((k) => hay.includes(norm(k)));
  return isFootball && inc && !exc;
}

// ---------- existing data ----------
function readArticles() {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(ARTICLES_FILE, 'utf8'), ctx);
  return { site: ctx.window.SITE || { demo: false }, articles: ctx.window.ARTICLES || [] };
}
function writeArticles(site, articles) {
  const head = fs.readFileSync(ARTICLES_FILE, 'utf8').split('window.SITE')[0];
  fs.writeFileSync(ARTICLES_FILE, head + 'window.SITE = ' + JSON.stringify(site) + ';\nwindow.ARTICLES = ' + JSON.stringify(articles, null, 2) + ';\n');
}
const readSeen = () => { try { return JSON.parse(fs.readFileSync(SEEN_FILE, 'utf8')); } catch { return []; } };

// ---------- Claude ----------
const SYSTEM = `Ты редактор футбольного сайта «Футбол 90+». Тебе дают заметку из ленты СМИ: заголовок и краткое описание. Сделай карточку для ленты.

Жёсткие правила:
1. Используй ТОЛЬКО факты из переданного текста. Ничего не добавляй от себя: ни счёт, ни цифры, ни имена, ни причины, ни прошлые матчи. Нет данных, значит пропусти поле.
2. Пересказывай своими словами, не копируй фразы подряд.
3. Никакой политики, личных мнений, оценок, прогнозов и ставок. Комментарии, оценки и советы экспертов, тренеров, футболистов, бывших игроков и функционеров о командах, игре или других людях это МНЕНИЕ: верни {"skip":true,"reason":"мнение"}. То же для политики, ставок и всего, что не про футбол. Подходят только факты: результаты матчей, составы, трансферы, травмы, дисквалификации, календарь, решения РФС и клубов.
4. Тон дерзкий, короткий, как футбольный паблик, но без оскорблений, мата и кликбейта. Смысл заметки не искажай.
5. Если в заметке слух или неподтверждённое («по данным», «источник»), рубрика «Слух», и так же скажи в тексте.
6. Заголовок до 90 знаков, lede до 170 знаков, body это 1–2 абзаца по 1–2 предложения, только пересказ.
7. type match только если счёт матча прямо назван в тексте. type transfer только если названы игрок и оба клуба. type quote только с дословной цитатой из текста.

Ответь одним JSON без пояснений:
{"skip":false,"type":"news|match|transfer|injury|quote","cat":"Матч|Трансфер|Травма|Цитата|Новости|Слух|Судейство","league":"короткая подпись, например РПЛ","title":"","lede":"","body":["",""],
"match":{"home":"","away":"","hs":0,"as":0,"min":"Финал"},"transfer":{"player":"","from":"","to":"","fee":""},"quote":{"text":"","by":""}}
Блоки match, transfer, quote включай только для своего type.`;

async function askClaude(item, recent) {
  if (process.env.AUTO_MOCK) return { skip: false, type: 'news', cat: 'Новости', league: 'РПЛ', title: item.title.slice(0, 90), lede: item.text.slice(0, 170), body: [item.text] }; // только для проверки без ключа
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model: CONFIG.model, max_tokens: 900, system: SYSTEM,
      messages: [{ role: 'user', content: 'Источник: ' + item.source + '\nРубрика: ' + item.rubric + '\nЗаголовок: ' + item.title + '\nОписание: ' + item.text + (item.note ? '\n' + item.note : '') + '\n\nУже опубликовано (если эта заметка про то же событие, верни skip с причиной «дубль»):\n' + (recent.length ? recent.map((t) => '- ' + t).join('\n') : '- пока ничего') }]
    }),
    signal: AbortSignal.timeout(60000)
  });
  if (!res.ok) throw new Error('API ' + res.status + ': ' + (await res.text()).slice(0, 200));
  const data = await res.json();
  const txt = (data.content || []).map((c) => c.text || '').join('');
  const m = txt.match(/\{[\s\S]*\}/);
  if (!m) throw new Error('нет JSON в ответе');
  return JSON.parse(m[0]);
}

// ---------- проверка ответа ----------
function colorFor(name) { let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 360; return 'hsl(' + h + ' 70% 55%)'; }
const digits = (s) => (String(s).match(/\d+/g) || []);

function check(out, item) {
  if (!out || out.skip) return 'skip: ' + (out && out.reason || '');
  const source = norm(item.title + ' ' + item.text);
  if (!TYPES.includes(out.type) || !CATS.includes(out.cat)) return 'неверный type/cat';
  if (!out.title || out.title.length > 110 || !out.lede || out.lede.length > 230) return 'слишком длинно или пусто';
  if (!Array.isArray(out.body) || !out.body.length) return 'нет текста';
  const all = JSON.stringify([out.title, out.lede, out.body, out.match, out.transfer, out.quote]);
  if (/https?:\/\//i.test(all)) return 'ссылка в тексте';
  const srcDigits = new Set(digits(source));
  const bad = digits(all).find((d) => !srcDigits.has(d));
  if (bad) return 'число «' + bad + '» нет в источнике';
  if (out.type === 'match') {
    const m = out.match;
    if (!m || !m.home || !m.away || !Number.isInteger(m.hs) || !Number.isInteger(m.as)) return 'match без счёта';
    if (!source.includes(norm(m.hs + ':' + m.as)) && !source.includes(norm(m.hs + '-' + m.as)) && !source.includes(norm(m.hs + '–' + m.as))) return 'счёт не найден в источнике';
  }
  if (out.type === 'transfer' && !(out.transfer && out.transfer.player && out.transfer.from && out.transfer.to)) return 'transfer неполный';
  if (out.type === 'quote') {
    const q = out.quote && out.quote.text;
    if (!q || !source.includes(norm(q).replace(/[«»"“”]/g, ''))) return 'цитата не дословная';
  }
  return '';
}

function toCard(out, item) {
  const id = 'a' + Date.parse(item.date).toString(36).slice(-6) + '-' + Math.abs([...item.guid].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)).toString(36).slice(0, 4);
  const card = {
    id, type: out.type, cat: out.cat, rubric: item.rubric, league: out.league || item.rubric,
    title: out.title.trim(), lede: out.lede.trim(), read: 1,
    body: out.body.map((p) => String(p).trim()).filter(Boolean),
    src: { name: item.source, url: item.link },
    added: new Date().toISOString()
  };
  if (out.type === 'match') card.match = { home: out.match.home, away: out.match.away, hs: out.match.hs, as: out.match.as, min: out.match.min || 'Финал', hc: colorFor(out.match.home), ac: colorFor(out.match.away) };
  if (out.type === 'transfer') card.transfer = { player: out.transfer.player, from: out.transfer.from, to: out.transfer.to, fee: out.transfer.fee || 'сумма не названа' };
  if (out.type === 'quote') card.quote = { text: out.quote.text, by: out.quote.by || '' };
  const photo = pickPhoto(item, id);
  if (photo) { card.photo = photo; card.alt = out.title.trim(); }
  return card;
}

// Фото берутся только из заранее подготовленных папок (assets/clubs/...), снимки с официальных
// сайтов РПЛ, РФС и клубов. Клуб определяется по тексту новости. Если в новости два клуба или
// папка пуста, фото не ставится. Подпись и ссылка на официальный сайт идут вместе с фото.
function pickPhoto(item, id) {
  const P = CONFIG.photos;
  if (!P || !P.enabled) return null;
  const hay = norm(item.title + ' ' + item.text);
  const hit = (P.clubs || []).filter((c) => c.match.some((k) => hay.includes(norm(k))));
  let spot = hit.length === 1 ? hit[0] : null;
  if (!spot && hit.length === 0) spot = (P.general || []).find((g) => g.match.some((k) => hay.includes(norm(k)))) || null;
  if (!spot) return null;
  let files = [];
  try { files = fs.readdirSync(path.join(ROOT, spot.dir)).filter((f) => /\.(jpe?g|webp|png)$/i.test(f)).sort(); } catch { /* нет папки */ }
  if (!files.length) return null;
  const n = [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % files.length;
  return { src: spot.dir + '/' + files[n], credit: spot.credit, url: spot.url };
}

// ---------- фото события с официальных сайтов ----------
const UA = { 'user-agent': 'Mozilla/5.0 (compatible; DobavlennoeVremyaBot/1.0)' };
const NEWS_DIR = path.join(ROOT, 'assets', 'news');
const pageCache = new Map();
async function getText(url) {
  if (pageCache.has(url)) return pageCache.get(url);
  const p = fetch(url, { headers: UA, signal: AbortSignal.timeout(15000) }).then((r) => (r.ok ? r.text() : '')).catch(() => '');
  pageCache.set(url, p);
  return p;
}
const stems = (t, skip) => new Set((norm(t).match(/[а-яa-z]{5,}/g) || []).map((w) => w.slice(0, 5)).filter((w) => !skip.has(w)));

async function eventPhoto(item, id) {
  const P = CONFIG.photos;
  if (!P || !P.enabled || !P.fromSites) return null;
  const hay = norm(item.title + ' ' + item.text);
  const spots = (P.clubs || []).concat(P.general || []).filter((c) => c.news && c.match.some((k) => hay.includes(norm(k))));
  if (spots.length !== 1) return null;                     // неясно, чей сайт: не рискуем
  const spot = spots[0];
  const skip = new Set(spot.match.map((k) => norm(k).slice(0, 5)).concat(['футбо', 'клуба', 'матче', 'матча', 'сезон', 'команд']));
  const mine = stems(item.title, skip);
  if (mine.size < 2) return null;
  const list = await getText(spot.news);
  let best = null;
  for (const m of list.matchAll(/<a\b[^>]*href="([^"#]+)"[^>]*>([\s\S]{20,400}?)<\/a>/gi)) {
    if (!/news|novost|article|stat[iy]|\d{4,}/i.test(m[1]) || /\/(teams|team|shop|tickets)\//i.test(m[1])) continue;   // ссылка должна вести на заметку
    const text = decode(m[2]);
    if (text.length < 20) continue;
    const theirs = stems(text, skip);
    const common = [...mine].filter((w) => theirs.has(w)).length;
    const score = common / Math.min(mine.size, theirs.size || 1);
    if (common >= 2 && score >= 0.5 && (!best || score > best.score)) best = { score, href: m[1] };
  }
  if (!best) return null;
  let page;
  try { page = new URL(best.href.replace(/&amp;/g, '&'), spot.news).href; } catch { return null; }
  const html = await getText(page);
  const og = (html.match(/<meta[^>]+(?:property|name)="og:image"[^>]+content="([^"]+)"/i) || html.match(/<meta[^>]+content="([^"]+)"[^>]+(?:property|name)="og:image"/i) || [])[1];
  if (!og) return null;
  let img;
  try { img = new URL(og.replace(/&amp;/g, '&'), page); } catch { return null; }
  if (img.protocol !== 'https:' || img.pathname.length < 6 || /logo|placeholder|default|noimage|favicon|\.svg|\/og\.|sprite|banner/i.test(img.href)) return null;
  try {
    const r = await fetch(img.href, { headers: UA, signal: AbortSignal.timeout(20000) });
    const type = (r.headers.get('content-type') || '').split(';')[0];
    const ext = { 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/png': 'png' }[type];
    if (!r.ok || !ext) return null;
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length < 25000 || buf.length > (P.maxBytes || 900000)) return null;   // слишком мелко (значок) или тяжело
    fs.mkdirSync(NEWS_DIR, { recursive: true });
    const name = id + '.' + ext;
    fs.writeFileSync(path.join(NEWS_DIR, name), buf);
    return { src: 'assets/news/' + name, credit: spot.credit + ' (фото к новости)', url: page };
  } catch { return null; }
}

function cleanupNews(articles) {
  const used = new Set(articles.map((a) => a.photo && a.photo.src));
  try { for (const f of fs.readdirSync(NEWS_DIR)) if (!used.has('assets/news/' + f)) fs.unlinkSync(path.join(NEWS_DIR, f)); } catch { /* нет папки */ }
}

// ---------- видео из Telegram-каналов (обложка и прямой видеоплеер) ----------
async function readTelegram(ch) {
  const html = await getText('https://t.me/s/' + ch.user);
  const out = [];
  for (const m of html.split('tgme_widget_message_wrap').slice(1)) {
    const post = (m.match(/data-post="([^"]+)"/) || [])[1];
    const ratio = +((m.match(/tgme_widget_message_video_wrap"[^>]*style="[^"]*padding-top:([\d.]+)%/) || [])[1] || 0);
    const dt = (m.match(/datetime="([^"]+)"/) || [])[1];
    const body = (m.match(/tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/) || [])[1];
    if (!post || !dt || ratio < 120 || !body || m.includes('tgme_widget_message_forwarded_from')) continue;   // только вертикальное видео со своей подписью
    const text = decode(body);
    if (text.length < 25) continue;
    out.push({
      source: 'Telegram: ' + ch.name, title: text.split(/(?<=[.!?])\s/)[0].slice(0, 110), text: text.slice(0, 1500),
      link: 'https://t.me/' + post, guid: 'tg:' + post, date: new Date(dt), cats: [], tg: post, poster: thumbnail(m), stream: videoSource(m),
      note: 'Это подпись к видео из Telegram-канала. Самого видео ты не видишь: не описывай, что в нём происходит, пересказывай только подпись.'
    });
  }
  return out;
}

async function telegramCandidates(seen) {
  const T = CONFIG.telegram;
  if (!T || !T.enabled) return [];
  const cutoff = Date.now() - (T.maxAgeHours || 12) * 3600e3;
  let all = [];
  for (const ch of T.channels) {
    try { const got = await readTelegram(ch); log('Telegram ' + ch.name + ': вертикальных видео с подписью ' + got.length); all = all.concat(got); }
    catch (e) { log('ошибка канала', ch.name, e.message); }
  }
  const ok = all.filter((i) => !seen.has(i.guid) && i.date.getTime() >= cutoff).filter((i) => {
    const hay = norm(i.title + ' ' + i.text);
    i.rubric = rubricOf(i);
    const football = i.rubric || /футбол|матч|клуб|сборн|трансфер|рпл|лиг[аиу]|кубок|тренер|игрок/.test(hay);
    return football && !/хоккей|баскетбол|волейбол|теннис|биатлон|хк |нхл|кхл|ufc|мма|формул/.test(hay) && !CONFIG.exclude.some((k) => hay.includes(norm(k)));
  });
  return ok.sort((a, b) => b.date - a.date);
}

// ---------- таблица и результаты тура РПЛ (данные берутся кодом, без ИИ) ----------
const SPORTS = 'https://www.sports.ru/football/tournament/rfpl/';
async function rplTable() {
  const html = await getText(SPORTS + 'table/');
  const rows = [];
  for (const m of html.matchAll(/<tr[\s>][\s\S]*?<\/tr>/g)) {
    const t = decode(m[0]).split(' ');
    const nums = t.slice(-8);
    if (!/^\d+$/.test(t[0]) || nums.length < 8 || !nums.every((x) => /^[+-]?\d+$/.test(x))) continue;
    const team = t.slice(1, -8).join(' ');
    if (!team) continue;
    const lg = (m[0].match(/<img[^>]+src="(https:\/\/pictures\.cdn\.sports\.ru\/[^"\s]+)"/) || [])[1];
    rows.push({ team, c: colorFor(team), logo: lg || undefined, p: +nums[0], gd: nums[6], pts: +nums[7] });
  }
  return rows.length >= 10 && rows.every((r, i) => i === 0 || r.pts <= rows[i - 1].pts) ? rows : null;
}

async function rplTour() {
  const html = await getText(SPORTS + 'calendar/');
  const heads = [...html.matchAll(/(\d{1,2}) тур(?![а-яё])/g)].map((m) => ({ at: m.index, n: +m[1] }));
  const tours = {};
  for (const m of html.matchAll(/<article class="calendar-card"[^>]*data-match-status="([A-Z_]+)"[\s\S]*?<\/article>/g)) {
    const h = heads.filter((x) => x.at < m.index).pop();
    const names = [...m[0].matchAll(/data-testid="calendar-team-name"[^>]*>([\s\S]*?)<\/a>/g)].map((x) => decode(x[1]));
    const sc = [...m[0].matchAll(/calendar-score__score"[^>]*>\s*(\d+|-)\s*</g)].map((x) => x[1]);
    if (!h || names.length !== 2) continue;
    (tours[h.n] = tours[h.n] || []).push({ done: m[1] === 'FINISHED', h: names[0], a: names[1], hs: +sc[0], as: +sc[1] });
  }
  const full = Object.keys(tours).map(Number).sort((a, b) => b - a)
    .find((n) => tours[n].length >= 6 && tours[n].every((g) => g.done && Number.isInteger(g.hs) && Number.isInteger(g.as)));
  return full ? { n: full, games: tours[full] } : null;
}

async function dataCards(articles) {
  const out = [];
  const old = (id) => articles.find((a) => a.id === id);
  try {
    const rows = await rplTable();
    if (rows) {
      const played = rows[0].p, sig = JSON.stringify(rows.map((r) => [r.team, r.pts, r.p, !!r.logo]));
      if (!old('rpl-table') || old('rpl-table').sig !== sig) {
        const top = rows.slice(0, 3).map((r) => r.team + ' — ' + r.pts).join(', ');
        out.push({ id: 'rpl-table', sig, type: 'table', cat: 'Таблица', rubric: 'Россия', league: 'РПЛ · после ' + played + ' тура',
          title: 'Таблица РПЛ после ' + played + ' тура', lede: 'Лидеры: ' + top + '.', read: 1,
          body: ['Турнирная таблица чемпионата России после ' + played + ' тура. Очки: ' + rows.map((r) => r.team + ' ' + r.pts).join(', ') + '.'],
          src: { name: 'Sports.ru', url: SPORTS + 'table/' }, table: { rows }, added: new Date().toISOString() });
      }
    }
  } catch (e) { log('ошибка таблицы:', e.message); }
  try {
    const t = await rplTour();
    if (t) {
      const sig = JSON.stringify(t.games.map((g) => [g.h, g.a, g.hs, g.as]));
      if (!old('rpl-tour') || old('rpl-tour').sig !== sig) {
        const goals = t.games.reduce((x, g) => x + g.hs + g.as, 0);
        out.push({ id: 'rpl-tour', sig, type: 'tour', cat: 'Результаты', rubric: 'Россия', league: 'РПЛ · ' + t.n + ' тур',
          title: 'Результаты ' + t.n + ' тура РПЛ', lede: 'Сыграно матчей: ' + t.games.length + ', забито мячей: ' + goals + '.', read: 1,
          body: [t.games.map((g) => g.h + ' ' + g.hs + ':' + g.as + ' ' + g.a).join('. ') + '.'],
          src: { name: 'Sports.ru', url: SPORTS + 'calendar/' },
          tour: { games: t.games.map((g) => ({ h: g.h, a: g.a, hs: g.hs, as: g.as, hc: colorFor(g.h), ac: colorFor(g.a) })) }, added: new Date().toISOString() });
      }
    }
  } catch (e) { log('ошибка результатов тура:', e.message); }
  return out;
}


// ---------- таблицы и календари по рубрикам (без ИИ, в tables.js) ----------
const TABLES_FILE = path.join(ROOT, 'tables.js');
const SP = 'https://www.sports.ru/football/tournament/';
const LEAGUES = [
  ['Россия', 'rfpl', 'РПЛ'], ['Англия', 'premier-league', 'АПЛ'], ['Испания', 'la-liga', 'Ла Лига'], ['Франция', 'ligue-1', 'Лига 1'],
  ['Германия', 'bundesliga', 'Бундеслига'], ['Лига чемпионов', 'ucl', 'Лига чемпионов'], ['Лига Европы', 'uel', 'Лига Европы'],
];
const logoOf = (s) => { const m = /<img[^>]+src="(https:\/\/pictures\.cdn\.sports\.ru\/[^"\s]+)"/.exec(s || ''); return m ? m[1] : undefined; };

function parseTable(html) {
  const rows = [];
  for (const m of html.matchAll(/<tr[\s>][\s\S]*?<\/tr>/g)) {
    const t = decode(m[0]).split(' ');
    const nums = t.slice(-8);
    if (!/^\d+$/.test(t[0]) || nums.length < 8 || !nums.every((x) => /^[+-]?\d+$/.test(x))) continue;
    const team = t.slice(1, -8).join(' ');
    if (!team) continue;
    rows.push({ n: +t[0], team, logo: logoOf(m[0]), p: +nums[0], gd: nums[6], pts: +nums[7] });
  }
  return rows.length >= 8 && rows.every((x, i) => i === 0 || x.pts <= rows[i - 1].pts) ? rows : null;
}

function parseCalendar(html) {
  const out = [];
  for (const m of html.matchAll(/<article class="calendar-card"[^>]*data-match-status="([A-Z_]+)"[\s\S]*?<\/article>/g)) {
    if (m[1] !== 'NOT_STARTED') continue;
    const t = /datetime="(\d{4}-\d\d-\d\dT[\d:]+Z)"/.exec(m[0]);
    const teams = [...m[0].matchAll(/data-testid="calendar-team-name"[^>]*>([\s\S]*?)<\/a>/g)];
    if (!t || teams.length !== 2) continue;
    out.push({ t: t[1], h: decode(teams[0][1]), a: decode(teams[1][1]), hl: logoOf(teams[0][1]), al: logoOf(teams[1][1]) });
  }
  return out.sort((x, y) => x.t.localeCompare(y.t)).slice(0, 30);
}

async function updateTables() {
  let old = {};
  try { const c = { window: {} }; vm.runInNewContext(fs.readFileSync(TABLES_FILE, 'utf8'), c); old = c.window.TABLES || {}; } catch {}
  let results = {}; try { results = JSON.parse(fs.readFileSync(path.join(ROOT, 'auto/results.json'), 'utf8')); } catch {}
  const next = {};
  for (const [rubric, slug, name] of LEAGUES) {
    const prev = old[rubric] || {};
    try {
      const [th, ch] = await Promise.all([getText(SP + slug + '/table/'), getText(SP + slug + '/calendar/')]);
      const table = parseTable(th), calendar = parseCalendar(ch);
      next[rubric] = { name, results: results[rubric]?.rounds || prev.results || [], table: table || prev.table || null, calendar: calendar.length ? calendar : (prev.calendar || []).filter((g) => g.t > new Date().toISOString()), url: SP + slug + '/' };
    } catch (e) { log('ошибка таблиц', rubric, e.message); next[rubric] = prev; }
  }
  const same = JSON.stringify(next) === JSON.stringify(Object.fromEntries(Object.entries(old).map(([k, v]) => [k, { ...v, updated: undefined }])));
  const body = JSON.stringify(Object.fromEntries(Object.entries(next).map(([k, v]) => [k, v])), null, 1);
  const cur = (() => { try { return fs.readFileSync(TABLES_FILE, 'utf8'); } catch { return ''; } })();
  const text = '// Таблицы и календари. Файл обновляет бот (auto/run.mjs), вручную не правьте.\nwindow.TABLES = ' + body + ';\n';
  if (DRY) { for (const k of Object.keys(next)) log('таблица', k, (next[k].table || []).length, 'команд, матчей в календаре:', next[k].calendar.length); return false; }
  if (text !== cur) { fs.writeFileSync(TABLES_FILE, text); log('таблицы и календари обновлены'); return true; }
  return false;
}

// ---------- main ----------
async function main() {
  if (!CONFIG.enabled) return log('выключено в auto/config.json (enabled: false)');
  if (!DRY && !process.env.AUTO_MOCK && !process.env.ANTHROPIC_API_KEY) throw new Error('нет ANTHROPIC_API_KEY');

  let items = [];
  for (const s of CONFIG.sources) {
    try { const got = await readFeed(s); log(s.name + ': ' + got.length + ' заметок'); items = items.concat(got); }
    catch (e) { log('ошибка ленты', e.message); }
  }
  const seen = new Set(readSeen());
  const cutoff = Date.now() - CONFIG.maxAgeHours * 3600e3;
  const fresh = items
    .filter((i) => !seen.has(i.guid) && !isNaN(i.date) && i.date.getTime() >= cutoff && relevant(i))
    .sort((a, b) => b.date - a.date);
  // чередуем рубрики, чтобы три новости за час не оказались все про одну лигу
  const byR = {};
  fresh.forEach((i) => (byR[i.rubric] = byR[i.rubric] || []).push(i));
  const mixed = [];
  for (let n = 0; Object.values(byR).some((l) => l[n]); n++) for (const l of Object.values(byR)) if (l[n]) mixed.push(l[n]);
  fresh.length = 0; fresh.push(...mixed);
  log('подходит под ваши параметры: ' + fresh.length + ' (' + Object.entries(byR).map(([r, l]) => r + ' ' + l.length).join(', ') + ')');

  const tgItems = await telegramCandidates(seen);
  const tablesChanged = await updateTables();
  const dataNow = [];
  if (DRY) { fresh.slice(0, 12).forEach((i) => log('•', i.rubric, '|', i.source, '|', i.title)); tgItems.slice(0, 8).forEach((i) => log('▶', i.rubric || 'без рубрики', '|', i.source, '|', i.title)); dataNow.forEach((d) => log('▦', d.title, '|', d.lede)); return; }

  const { site, articles } = readArticles();
  const have = new Set(articles.map((a) => a.src && a.src.url));
  const added = [];
  let attempts = 0;
  for (const item of fresh) {
    if (added.length >= CONFIG.maxPerRun || attempts >= (CONFIG.maxAttempts || 8)) break;
    attempts++;
    seen.add(item.guid);
    if (have.has(item.link)) continue;
    try {
      const out = await askClaude(item, added.concat(articles).slice(0, 25).map((a) => a.title));
      const why = check(out, item);
      if (why) { log('отклонено:', item.title, '→', why); continue; }
      const card = toCard(out, item);
      const ev = await eventPhoto(item, card.id);
      if (ev) { card.photo = ev; card.alt = card.title; log('фото события:', ev.url); }
      added.push(card);
      log('добавлено:', out.title);
    } catch (e) { log('ошибка обработки:', item.title, '→', e.message); }
  }
  let tgAdded = 0, tgTry = 0;
  for (const item of tgItems) {
    if (tgAdded >= ((CONFIG.telegram && CONFIG.telegram.maxPerRun) || 1) || tgTry >= ((CONFIG.telegram && CONFIG.telegram.maxAttempts) || 4)) break;
    tgTry++;
    seen.add(item.guid);
    try {
      const out = await askClaude(item, added.concat(articles).slice(0, 25).map((a) => a.title));
      const why = check(out, item);
      if (why) { log('видео отклонено:', item.title, '→', why); continue; }
      const card = toCard(out, item);
      card.type = 'telegram'; card.cat = 'Видео'; card.tg = item.tg;
      if (item.poster) { card.poster=item.poster; card.posterUpdated=new Date().toISOString(); }
      if (item.stream) { try { card.clip=await cacheTelegramVideo(item.tg,item.stream); } catch {} if (!card.clip) card.stream=item.stream; }
      delete card.match; delete card.transfer; delete card.quote; delete card.src; delete card.photo; delete card.alt;
      if (!item.rubric) delete card.rubric;
      added.unshift(card); tgAdded++;
      log('видео добавлено:', out.title, '←', item.link);
    } catch (e) { log('ошибка видео:', item.title, '→', e.message); }
  }
  fs.writeFileSync(SEEN_FILE, JSON.stringify([...seen].slice(-1500), null, 0));
  let posterChanged = false;
  for (const card of articles.filter(a => a.type === 'telegram' && a.tg && (!a.poster || (!a.clip && !a.stream) || !a.posterUpdated || Date.now()-Date.parse(a.posterUpdated)>3600000)).slice(0,12)) {
    try { const preview=await telegramPreview(card.tg); if(preview.poster) { if(!card.clip&&preview.stream) { try { card.clip=await cacheTelegramVideo(card.tg,preview.stream); } catch {} } if(card.clip)delete preview.stream; Object.assign(card,preview); if(card.clip)delete card.stream; posterChanged=true; } } catch(e) { log('обложка недоступна:', card.tg); }
  }
  const oldTech = readArticles().articles.some((a) => a.id === 'rpl-table' || a.id === 'rpl-tour');
  if (!added.length && !oldTech && !posterChanged) return log('новых карточек нет');
  dataNow.forEach((d) => log('данные обновлены:', d.title));
  const dataIds = new Set(dataNow.map((d) => d.id));
  const next = dataNow.concat(added, articles.filter((a) => !dataIds.has(a.id) && a.id !== 'rpl-table' && a.id !== 'rpl-tour')).slice(0, CONFIG.keepCards);
  writeArticles({ ...site, demo: false }, next);
  cleanupNews(next);
  cleanupTelegramVideos(next);
  log('сохранено карточек: ' + (added.length + dataNow.length) + ', всего в ленте: ' + next.length);
}

main().catch((e) => { console.error('[auto] сбой:', e.message); process.exit(1); });
