// Автоматический редактор: читает RSS и статьи, сверяет дополнения из других источников,
// получает проверенный рерайт у выбранной модели и дописывает карточки в articles.js.
//
//   node auto/run.mjs --dry     только показать, что было бы отобрано (ключ не нужен)
//   node auto/run.mjs           полный запуск (нужен ключ выбранного провайдера)
//
// Защиты (не отключаются настройкой):
//  - дополнительные факты допускаются только из прочитанных совпадающих статей;
//  - каждое число должно подтверждаться переданными сведениями, иначе карточка отбрасывается;
//  - цитата принимается, только если она дословно есть в исходнике;
//  - к каждой карточке сохраняется ссылка на источник; фото чужих сайтов не берутся.
import fs from 'node:fs';
import {EDITORIAL_SYSTEM,createRewriter} from './rewrite.mjs';
import {createSourceReader} from './source-text.mjs';
import {createResearcher} from './research.mjs';
import {saveSourceEvidence,publicSourceSnapshot} from './source-evidence.mjs';
import {readOfficialSources} from './official-sources.mjs';
import {updateArchive,readArchive} from './article-archive.mjs';
import {shortlistNews,editorialSelection,limitValuationCoverage,reviewContractUpdate} from './news-selection.mjs';
import {createEditorialAssessor} from './editorial-model.mjs';
import {readEditorialQueue,saveEditorialQueue,queueEntry,expireQueue} from './editorial-queue.mjs';
import {rubricOf,excludedReason,validateCard,duplicateOf,injuryUpdateOf,remainingNewsBudget,remainingVideoBudget,sourceQualityIssue} from './quality.mjs';
import {createCardModel,createFactVerifier,createEvidenceSelector,createAnswerPlanner,createRankingPlanner} from './model.mjs';
import {createPhotoFinder} from './photos.mjs';
import {thumbnail,videoSource,prepareTelegramVideo,cleanupTelegramVideos} from './telegram-preview.mjs';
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

function relevant(i) {
  const hay = norm([i.title, i.text, i.cats.join(' ')].join(' '));
  const isFootball = i.cats.some((c) => /футбол/i.test(c)) && !/dota|cs ?2|киберспорт|кибер|хоккей|баскетбол|волейбол/i.test(hay);
  i.rubric = rubricOf(i);
  const inc = !!i.rubric && (CONFIG.rubrics ? CONFIG.rubrics.enabled : ['Россия']).includes(i.rubric);
  const exc = !!excludedReason(i,CONFIG.exclude);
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
const SYSTEM=EDITORIAL_SYSTEM;
const readSourceText=createSourceReader({log});

const modelAsk=createCardModel(CONFIG,SYSTEM,{onUsage:u=>log('модель:',JSON.stringify(u))});
const factVerifier=createFactVerifier(CONFIG,{onUsage:u=>log('модель:',JSON.stringify(u))});
const supplement=createResearcher({readSource:readSourceText,select:createEvidenceSelector(CONFIG,{onUsage:u=>log('модель:',JSON.stringify(u))}),config:{...CONFIG.research,exclude:CONFIG.exclude},log});
const rewrite=createRewriter({ask:modelAsk,verify:factVerifier,planAnswer:createAnswerPlanner(CONFIG,{onUsage:u=>log('модель:',JSON.stringify(u))}),planRanking:createRankingPlanner(CONFIG,{onUsage:u=>log('модель:',JSON.stringify(u))})});
const assessEditorial=createEditorialAssessor(CONFIG,{onUsage:u=>log('модель:',JSON.stringify(u))});
async function askClaude(item,recent){
 if(process.env.AUTO_MOCK)return {skip:false,type:'news',cat:'Новости',league:item.rubric,title:item.title.slice(0,80),lede:item.text.slice(0,170),body:[],background:[]};
 return rewrite(item,recent);
}

// ---------- проверка ответа ----------
function colorFor(name) { let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 360; return 'hsl(' + h + ' 70% 55%)'; }
const digits = (s) => (String(s).match(/\d+/g) || []);

const check=validateCard;

function toCard(out, item) {
  const id = 'a' + Date.parse(item.date).toString(36).slice(-6) + '-' + Math.abs([...item.guid].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)).toString(36).slice(0, 4);
  const card = {
    id, type: out.type, cat: out.cat, rubric: item.rubric, league: out.league && norm(item.title+' '+item.text+' '+(item.cats||[]).join(' ')).includes(norm(out.league)) ? out.league : (item.rubric || 'Футбол'),
    title: out.title.trim(), lede: out.lede.trim(), read: 1,
    body: out.body.map((p) => String(p).trim()).filter(Boolean),
    background: (out.background||[]).map(p=>String(p).trim()).filter(Boolean),
    editorialVersion: 2,
    src: { name: item.source, url: item.link },
    added: new Date().toISOString(),
    sourcePublished: new Date(item.date).toISOString(),
    origin: 'auto',
    ...(item.editorialPriority?{editorialPriority:item.editorialPriority}:{}),
    primarySource: item.primary===true,
    sourceSnapshot: publicSourceSnapshot(item)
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

const eventPhoto=createPhotoFinder({root:ROOT,photos:CONFIG.photos,log});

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
    if(!videoSource(m)||m.includes('not_supported')){log('видео недоступно в веб-версии Telegram:',post);continue;}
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
    return football && !/хоккей|баскетбол|волейбол|теннис|биатлон|хк |нхл|кхл|ufc|мма|формул/.test(hay) && !excludedReason(i,CONFIG.exclude);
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
  if (!DRY && !process.env.AUTO_MOCK) {
   const provider=process.env.AI_PROVIDER||CONFIG.provider||'anthropic';
   if(provider==='yandex'?!process.env.YANDEX_API_KEY:!process.env.ANTHROPIC_API_KEY)throw new Error('нет API-ключа для '+provider);
  }

  let items = [];
  for (const s of CONFIG.sources) {
    try { const got = await readFeed(s); log(s.name + ': ' + got.length + ' заметок'); items = items.concat(got); }
    catch (e) { log('ошибка ленты', e.message); }
  }
  const seen = new Set(readSeen());
  items.push(...await readOfficialSources({seen,maxAgeHours:CONFIG.maxAgeHours,log}));
  const cutoff = Date.now() - CONFIG.maxAgeHours * 3600e3;
  const fresh = items
    .filter((i) => !seen.has(i.guid) && !isNaN(i.date) && i.date.getTime() >= cutoff && relevant(i))
    .sort((a, b) => Number(!!b.primary)-Number(!!a.primary)||b.date - a.date);
  const byR = {};
  fresh.forEach((i) => (byR[i.rubric] = byR[i.rubric] || []).push(i));
  log('подходит под ваши параметры: ' + fresh.length + ' (' + Object.entries(byR).map(([r, l]) => r + ' ' + l.length).join(', ') + ')');

  const tgItems = await telegramCandidates(seen);
  const tablesChanged = await updateTables();
  const dataNow = [];
  if (DRY) { fresh.slice(0, 12).forEach((i) => log('•', i.rubric, '|', i.source, '|', i.title)); tgItems.slice(0, 8).forEach((i) => log('▶', i.rubric || 'без рубрики', '|', i.source, '|', i.title)); dataNow.forEach((d) => log('▦', d.title, '|', d.lede)); return; }

  const { site, articles } = readArticles();
  const publishedHistory=readArchive(ROOT).filter(a=>!a.supersededBy);
  const editorialQueue=expireQueue(readEditorialQueue(ROOT));
  let queuedDrafts=0;
  const draftLimit=CONFIG.editorial?.maxDraftsPerRun??2;
  function hold(item,draft,reason,assessment){
    if(queuedDrafts>=draftLimit||editorialQueue.length>=60)return false;
    const entry=queueEntry(item,draft,reason,assessment);
    if(editorialQueue.some(q=>q.id===entry.id||q.draft.tg&&q.draft.tg===draft.tg))return false;
    editorialQueue.unshift(entry);queuedDrafts++;seen.add(item.guid);log('на проверку:',draft.title,'→ '+reason);return true;
  }
  function blankDraft(item){return {id:'review-'+Math.abs([...item.guid].reduce((n,c)=>(n*31+c.charCodeAt(0))|0,7)).toString(36),type:item.tg?'telegram':'news',cat:item.tg?'Видео':'Новости',rubric:item.rubric||'',league:item.rubric||'Футбол',title:item.title.slice(0,80),lede:'',body:[],background:[],src:{name:item.source,url:item.link},...(item.tg?{tg:item.tg}:{}),origin:'manual'};}
  const have = new Set(articles.map((a) => a.src && a.src.url));
  const added = [];
  const newsAvailable=remainingNewsBudget(articles,CONFIG);
  if(!newsAvailable)log('лимит новостей за 60 минут достигнут');
  const videoAvailable=remainingVideoBudget(articles,CONFIG);
  if(!videoAvailable)log('лимит видео за 60 минут достигнут');
  const candidates=shortlistNews(fresh.filter(item=>!have.has(item.link)),articles.concat(editorialQueue.map(q=>q.draft)),CONFIG.editorial);
  let newsPlan=[];
  if(candidates.length){
    if(CONFIG.editorial?.enabled&&!process.env.AUTO_MOCK){
      try{newsPlan=editorialSelection(candidates,await assessEditorial(candidates,articles),CONFIG.editorial);}
      catch(e){log('ошибка редакционного отбора:',e.message,'— новости не публикуются до успешной оценки');}
    }else newsPlan=candidates.map(item=>({item,assessment:{action:'publish',reason:'Редакционный отбор выключен'}}));
  }
  for(const row of newsPlan)if(row.assessment.action==='skip'){seen.add(row.item.guid);log('отклонено:',row.item.title,'→ редакционный отбор: '+row.assessment.reason);}
  let tgAdded = 0, tgQueued=0, tgTry = 0;
  const reviewVideos=CONFIG.editorial?.reviewVideos===true;
  const tgLimit=reviewVideos?(CONFIG.telegram?.maxPerRun??1):Math.min(CONFIG.telegram?.maxPerRun??1,videoAvailable);
  for (const item of tgItems) {
    if (tgAdded+tgQueued >= tgLimit || tgTry >= ((CONFIG.telegram && CONFIG.telegram.maxAttempts) || 4)) break;
    if(reviewVideos&&(queuedDrafts>=draftLimit||editorialQueue.filter(q=>q.kind==='video').length>=6))break;
    tgTry++;
    if(articles.concat(added,editorialQueue.map(q=>q.draft)).some(a=>a.tg===item.tg)){seen.add(item.guid);continue;}
    try {
      let out;try{out=await askClaude(item, added.concat(articles).slice(0, 25).map((a) => a.title));}catch(e){if(!reviewVideos)throw e;out={skip:true,reason:'Текст нужно подготовить редактору: '+e.message};}
      const why = check(out, item);
      if (why&&!reviewVideos) { seen.add(item.guid); log('видео отклонено:', item.title, '→', why); continue; }
      const card = why?blankDraft(item):toCard(out, item);
      card.type = 'telegram'; card.cat = 'Видео'; card.tg = item.tg;
      if(out.cat==='Слух')card.isRumor=true;
      const dup=duplicateOf(card,added.concat(articles)); if(dup){seen.add(item.guid);log('видео отклонено:',item.title,'→ дубль: '+dup.title);continue;}
      const media=await prepareTelegramVideo({tg:item.tg,poster:item.poster},{root:reviewVideos?path.join(ROOT,'.editorial-media'):ROOT});
      if(!media.clip){log('видео отклонено:',item.title,'→ файл не сохранён ('+media.videoIssue+')');continue;}
      card.clip=media.clip;
      if (media.poster) { card.poster=media.poster; card.posterUpdated=media.posterUpdated||new Date().toISOString(); }
      delete card.match; delete card.transfer; delete card.quote; delete card.src; delete card.photo; delete card.alt;
      if (!item.rubric) delete card.rubric;
      if(reviewVideos){card.mediaPending=true;if(hold(item,card,'Просмотрите ролик, сверьте подпись и права перед публикацией'+(why?'. Текст нужно дописать: '+why:''),null))tgQueued++;continue;}
      added.unshift(card); tgAdded++; seen.add(item.guid);
      log('видео добавлено:', out.title, '←', item.link);
    } catch (e) { log('ошибка видео:', item.title, '→', e.message); }
  }
  let attempts = 0, newsAdded = 0;
  for (const row of newsPlan.filter(row=>row.assessment.action!=='skip')) {
    if(CONFIG.editorial?.reviewSensitive)row.assessment=reviewContractUpdate(row,articles.concat(added));
    row.assessment=limitValuationCoverage(row,articles.concat(added),CONFIG.editorial);
    if(row.assessment.action==='defer'){log('отложено:',row.item.title,'→ '+row.assessment.reason);continue;}
    if (attempts >= (CONFIG.maxAttempts || 8)) break;
    let item={...row.item,editorialPriority:{importance:row.assessment.importance,score:row.assessment.score}};const review=row.assessment.action==='review';
    if(review&&(queuedDrafts>=draftLimit||editorialQueue.length>=60))continue;
    if(!review&&newsAdded>=Math.min(CONFIG.maxPerRun,newsAvailable))continue;
    attempts++;
    if (have.has(item.link)) { seen.add(item.guid); continue; }
    item=await readSourceText(item);
    if(!process.env.AUTO_MOCK)item=await supplement(item,items);
    if(item.researchConflict){hold(item,blankDraft(item),item.researchConflict,row.assessment);continue;}
    const incomplete=sourceQualityIssue(item);
    if(incomplete){if(CONFIG.editorial?.reviewSensitive)hold(item,blankDraft(item),incomplete,row.assessment);else seen.add(item.guid);log('отклонено:',item.title,'→ '+incomplete);continue;}
    try {
      const out = await askClaude(item, added.concat(articles).slice(0, 25).map((a) => a.title));
      const why = check(out, item);
      if (why) { if(review||/рейтинг:/u.test(why)&&CONFIG.editorial?.reviewSensitive)hold(item,blankDraft(item),'Нужно проверить и дописать: '+why,row.assessment);else seen.add(item.guid);log('отклонено:', item.title, '→', why); continue; }
      const card = toCard(out, item);
      const dup=duplicateOf(card,added.concat(articles,publishedHistory));
      if(dup){seen.add(item.guid);log('отклонено:',item.title,'→ дубль: '+dup.title);continue;}
      card.sourceProof=saveSourceEvidence(card.id,{...item,...(out.answerBrief?{answerBrief:out.answerBrief}:{}),...(out.rankingBrief?{rankingBrief:out.rankingBrief}:{})});
      const injuryUpdate=injuryUpdateOf(card,added.concat(articles,publishedHistory));
      if(injuryUpdate){hold(item,card,'Уточнение уже опубликованной травмы: '+injuryUpdate.title+'. Сверьте диагноз и сроки и дополните существующую новость вместо повторной публикации.',row.assessment);continue;}
      if(review){hold(item,card,row.assessment.reason,row.assessment);continue;}
      const ev = await eventPhoto(item, card.id);
      if (ev) { card.photo = ev; card.alt = card.title; log('фото события:', ev.url); }
      added.push(card); newsAdded++; seen.add(item.guid);
      log('добавлено:', out.title);
    } catch (e) { log('ошибка обработки:', item.title, '→', e.message); }
  }
  log('отбор:',JSON.stringify(newsPlan.map(({item,assessment})=>({title:item.title,rubric:item.rubric,...assessment}))));
  saveEditorialQueue(ROOT,editorialQueue);
  fs.writeFileSync(SEEN_FILE, JSON.stringify([...seen].slice(-1500), null, 0));
  let posterChanged = false;
  for (const card of articles.filter(a => a.type === 'telegram' && a.tg)) {
    const ready=await prepareTelegramVideo(card,{root:ROOT});
    if(JSON.stringify(ready)!==JSON.stringify(card)){for(const key of ['clip','stream','videoUnavailable','videoIssue'])delete card[key];Object.assign(card,ready);posterChanged=true;}
    if(card.videoUnavailable)log('видео скрыто из ленты:',card.tg,'→ '+card.videoIssue);
  }
  const oldTech = readArticles().articles.some((a) => a.id === 'rpl-table' || a.id === 'rpl-tour');
  cleanupTelegramVideos(readArchive(ROOT).concat(articles,added,editorialQueue.map(q=>q.draft)));
  cleanupTelegramVideos(editorialQueue.filter(q=>q.draft.mediaPending).map(q=>q.draft),{root:path.join(ROOT,'.editorial-media')});
  if (!added.length && !oldTech && !posterChanged) return log('новых карточек нет');
  dataNow.forEach((d) => log('данные обновлены:', d.title));
  const dataIds = new Set(dataNow.map((d) => d.id));
  const next = dataNow.concat(added, articles.filter((a) => !dataIds.has(a.id) && a.id !== 'rpl-table' && a.id !== 'rpl-tour')).slice(0, CONFIG.keepCards);
  writeArticles({ ...site, demo: false }, next);
  const archived=updateArchive(ROOT,dataNow.concat(added,articles));
  cleanupNews(archived);
  log('сохранено карточек: ' + (added.length + dataNow.length) + ', всего в ленте: ' + next.length);
}

main().catch((e) => { console.error('[auto] сбой:', e.message); process.exit(1); });
