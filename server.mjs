import {assignCompetition} from './auto/competition.mjs';
import {videoPublicationIssue,videoPlan} from './auto/video-plan.mjs';
// Локальный сервер сайта и редактора. Запуск: node server.mjs
// Сайт: http://localhost:5180/   Редактор: http://localhost:5180/admin/
// Слушает только этот компьютер (127.0.0.1). Редактор пишет только articles.js и фото в assets/img.
import http from 'node:http';
import {reviewContent} from './auto/content-review.mjs';
import {updateArchive,readArchive} from './auto/article-archive.mjs';
import {reviewSummary} from './auto/editorial-review.mjs';
import {stampArticleChanges} from './auto/article-dates.mjs';
import {verifyEditorPassword} from './auto/editor-password.mjs';
import {completeEditorRecovery} from './auto/editor-recovery.mjs';
import {createSessions} from './auto/editor-session.mjs';
const editorSessions=createSessions();
import {createHash,randomUUID} from 'node:crypto';
import {editorLock,syncEditor,publishEditor} from './auto/editor-publish.mjs';
import {prepareTelegramVideo,cachedTelegramVideo} from './auto/telegram-preview.mjs';
import {readEditorialQueue,saveEditorialQueue,queueRevision,editorialMediaFile} from './auto/editorial-queue.mjs';
import {botStatus,setBotEnabled} from './auto/dashboard.mjs';
import {createStats} from './auto/metrika-stats.mjs';
const visitorStats=createStats();
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const REMOTE=process.env.SELECTEL_EDITOR==='1';
const revision=()=>createHash('sha256').update(fs.readFileSync(path.join(ROOT,'articles.js'))).digest('hex');
const PORT = Number(process.env.PORT) || 5180;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.txt':'text/plain; charset=utf-8', '.xml':'application/xml; charset=utf-8', '.json': 'application/json', '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.webm': 'video/webm' };

const HEADER = `// ВСЕ МАТЕРИАЛЫ САЙТА. Этот файл пишет редактор (http://localhost:5180/admin/).
// Править вручную тоже можно. Поля карточек:
// type: match | transfer | injury | quote | stat | news | video | table | tour
// img: имя фото из assets/img без расширения, alt: описание фото.
`;

function readData() {
  const src = fs.readFileSync(path.join(ROOT, 'articles.js'), 'utf8');
  const ctx = { window: {} };
  vm.runInNewContext(src, ctx);
  return { site: ctx.window.SITE || { demo: true }, articles: ctx.window.ARTICLES || [], revision:revision(), remote:REMOTE };
}

function json(res, code, obj) {
  res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(obj));
}

function body(req, limit = 40e6) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > limit) { reject(new Error('too big')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function guard(req) {
  // custom header forces a CORS preflight, so other websites cannot call the API
  const host = (req.headers.host || '').split(':')[0];
  if(req.headers.origin&&!['http://localhost:'+PORT,'http://127.0.0.1:'+PORT,'https://90plus.ru'].includes(req.headers.origin))return false;
  return req.headers['x-admin'] === '1' && (host === 'localhost' || host === '127.0.0.1');
}

const server = http.createServer(async (req, res) => {
  let release,mediaCommitted=false;const copiedMedia=[];
  try {
    if(!['localhost','127.0.0.1'].includes((req.headers.host||'').split(':')[0]))return json(res,403,{error:'forbidden'});
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('X-Frame-Options','DENY');
    res.setHeader('Referrer-Policy','no-referrer');
    const url = new URL(req.url, 'http://localhost');
    if(url.pathname==='/_editor-auth'){res.writeHead(editorSessions.valid(req.headers.cookie)?204:401,{'cache-control':'no-store'});return res.end();}
    if (url.pathname.startsWith('/api/')) {
      if (!guard(req)) return json(res, 403, { error: 'forbidden' });
      if(url.pathname==='/api/analytics'){
        if(!editorSessions.valid(req.headers.cookie))return json(res,401,{error:'Требуется вход редактора.'});
        if(req.method!=='GET')return json(res,405,{error:'Метод не разрешён.'});
        return json(res,200,await visitorStats(url.searchParams.get('period')||'today'));
      }
      if(url.pathname==='/api/review'&&req.method==='GET')return json(res,200,{items:reviewContent(readData().articles)});
      if(url.pathname==='/api/recover'&&req.method==='POST'){
        let data;try{data=JSON.parse(await body(req,4096));}catch{return json(res,400,{error:'invalid request'});}
        let result;try{result=await completeEditorRecovery(data?.token,data?.password);}catch{return json(res,503,{error:'recovery unavailable'});}
        if(!result.ok)return json(res,result.error==='password requirements'?400:401,{error:result.error});
        editorSessions.clear();res.setHeader('Set-Cookie',editorSessions.issue());return json(res,200,{ok:true});
      }
      if(url.pathname==='/api/login'&&req.method==='POST'){let credentials;try{credentials=JSON.parse(await body(req,4096));}catch{return json(res,400,{error:'invalid request'});}let valid;try{valid=await verifyEditorPassword(credentials?.username,credentials?.password);}catch{return json(res,503,{error:'password verification unavailable'});}if(!valid){const incident=randomUUID();console.warn('[editor-login]',JSON.stringify({incident,client:credentials?.client==='web-form-v3'?'web-form-v3':'other',usernameValid:credentials?.username==='admin',passwordPresent:typeof credentials?.password==='string'&&credentials.password.length>0,passwordFormatValid:typeof credentials?.password==='string'&&Buffer.byteLength(credentials.password)<=512&&!/[\r\n\0]/.test(credentials.password)}));return json(res,401,{error:'invalid credentials',incident});}res.setHeader('Set-Cookie',editorSessions.issue());return json(res,200,{ok:true});}
      if(url.pathname==='/api/logout'&&req.method==='POST'){res.setHeader('Set-Cookie',editorSessions.revoke(req.headers.cookie));return json(res,200,{ok:true});}
      if(REMOTE&&req.method==='POST')release=await editorLock();
      if(url.pathname==='/api/editorial'&&req.method==='GET'){const items=readEditorialQueue(ROOT),active=readData().articles,published=new Map(readArchive(ROOT).map(a=>[a.id,a]));for(const a of active)published.set(a.id,a);return json(res,200,{items:items.map(item=>({...item,review:reviewSummary(item,[...published.values()],new Set(active.map(a=>a.id)))})),revision:queueRevision(items)});}
      if(url.pathname==='/api/editorial-media'&&req.method==='GET'){
        const entry=readEditorialQueue(ROOT).find(q=>q.id===url.searchParams.get('id'));
        if(!entry||!/^assets\/video\/telegram-[A-Za-z0-9_-]+-\d+\.mp4$/.test(entry.draft.clip||''))return json(res,404,{error:'Видеофайл не найден'});
        const media=editorialMediaFile(ROOT,entry.draft);if(!media||!fs.existsSync(media)||!fs.lstatSync(media).isFile()||fs.lstatSync(media).isSymbolicLink())return json(res,404,{error:'Видеофайл не найден'});
        res.writeHead(200,{'content-type':'video/mp4','content-length':fs.statSync(media).size,'cache-control':'private, no-store'});fs.createReadStream(media).pipe(res);return;
      }
      if(url.pathname==='/api/editorial'&&req.method==='POST'){
        const d=JSON.parse(await body(req,4096));if(d.action!=='dismiss')return json(res,400,{error:'Неизвестное действие'});
        if(REMOTE)await syncEditor(ROOT);
        const items=readEditorialQueue(ROOT);if(d.revision!==queueRevision(items))return json(res,409,{error:'Очередь изменилась. Обновите список.'});
        if(!items.some(q=>q.id===d.id))return json(res,404,{error:'Материал уже обработан'});
        saveEditorialQueue(ROOT,items.filter(q=>q.id!==d.id));if(REMOTE)await publishEditor(ROOT);
        return json(res,200,{ok:true});
      }
      if(REMOTE&&url.pathname==='/api/bot'){
        const file=path.join(ROOT,'auto/config.json');
        if(req.method==='GET')return json(res,200,{enabled:JSON.parse(fs.readFileSync(file)).enabled,report:{...JSON.parse(fs.readFileSync(path.join(ROOT,'auto/status.json'))),videoPlan:videoPlan(readData().articles,readArchive(ROOT),readEditorialQueue(ROOT),JSON.parse(fs.readFileSync(file)))},runs:[],scheduleConfirmed:false,server:'Selectel'});
        if(req.method==='POST'){const d=JSON.parse(await body(req,1000));if(typeof d.enabled!=='boolean')return json(res,400,{error:'Неверная настройка'});await syncEditor(ROOT);const c=JSON.parse(fs.readFileSync(file));c.enabled=d.enabled;fs.writeFileSync(file,JSON.stringify(c,null,2)+'\n');await publishEditor(ROOT);return json(res,200,{ok:true,enabled:d.enabled});}
      }
      if (req.method === 'GET' && url.pathname === '/api/bot') return json(res,200,await botStatus());
      if (req.method === 'POST' && url.pathname === '/api/bot') { const d=JSON.parse(await body(req,1000)); return json(res,200,await setBotEnabled(ROOT,d.enabled)); }
      if (req.method === 'GET' && url.pathname === '/api/data') return json(res, 200, readData());
      if (req.method === 'POST' && url.pathname === '/api/save') {
        const d = JSON.parse(await body(req));
        if(REMOTE)await syncEditor(ROOT);
        if(typeof d.revision!=='string'||d.revision!==revision())return json(res,409,{error:'Лента обновилась после открытия редактора. Скопируйте свой текст и обновите редактор, чтобы загрузить новые новости.'});
        if (!Array.isArray(d.articles)) return json(res, 400, { error: 'articles must be an array' });
        const videoIssue=videoPublicationIssue(d.articles,readData().articles,readArchive(ROOT),JSON.parse(fs.readFileSync(path.join(ROOT,'auto/config.json'),'utf8')));
        if(videoIssue)return json(res,400,{error:videoIssue});
        const knownVideos=new Set(readArchive(ROOT).concat(readData().articles).filter(a=>['telegram','video'].includes(a.type)).map(a=>a.id));
        for(const a of d.articles)if(['telegram','video'].includes(a.type)&&!knownVideos.has(a.id))a.added=new Date().toISOString();
        const pending=readEditorialQueue(ROOT),resolvedReviews=[];
        for(const article of d.articles)if(article.editorialReviewId){
          const q=pending.find(q=>q.id===article.editorialReviewId);
          if(!q||q.draft.id!==article.id)return json(res,409,{error:'Материал уже обработан или очередь изменилась. Обновите редактор.'});
          if(!article.title?.trim()||!article.lede?.trim())return json(res,400,{error:'Перед публикацией заполните заголовок и лид проверенной новости.'});
          resolvedReviews.push(q.id);article.origin='manual';article.editorialReviewed={queueId:q.id,at:new Date().toISOString()};if(!readData().articles.some(a=>a.id===article.id))article.added=new Date().toISOString();delete article.editorialReviewId;
        }
        for(const a of d.articles){if(a.background!==undefined&&(!Array.isArray(a.background)||a.background.length>20||a.background.some(p=>typeof p!=='string'||p.length>7000)))return json(res,400,{error:'Неверный формат бэкграунда'});if(a.featured!==undefined&&typeof a.featured!=='boolean')return json(res,400,{error:'Неверная отметка «Главное»'});if(a.featured===true&&!Number.isFinite(Date.parse(a.featuredUntil)))return json(res,400,{error:'Укажите срок показа в «Главном»'});}
        const previous = new Map(readData().articles.map(a => [a.id,a]));
        stampArticleChanges(d.articles,[...previous.values()]);
        for (const article of d.articles) { if (!article.added) { const old=previous.get(article.id); if (old?.added) article.added=old.added; else if (!old) article.added=new Date().toISOString(); } }
        for (const article of d.articles) {
          if (article.type !== 'telegram' || !article.tg) continue;
          const old=previous.get(article.id);
          if(old?.tg===article.tg) { if(old.clip&&!article.clip)article.clip=old.clip; if(old.stream&&!article.stream)article.stream=old.stream; }
          if (!article.poster && old?.tg===article.tg && old.poster) { article.poster=old.poster; article.posterUpdated=old.posterUpdated; }
          const pendingVideo=pending.find(q=>resolvedReviews.includes(q.id)&&q.draft.id===article.id&&q.draft.mediaPending&&q.draft.tg===article.tg);
          if(pendingVideo){
            const clip=cachedTelegramVideo(article.tg,{root:path.join(ROOT,'.editorial-media')});
            if(!clip||clip!==pendingVideo.draft.clip)return json(res,400,{error:'Файл черновика недоступен. Обновите очередь.'});
            const target=path.join(ROOT,clip);fs.mkdirSync(path.dirname(target),{recursive:true});if(!fs.existsSync(target)){fs.copyFileSync(editorialMediaFile(ROOT,pendingVideo.draft),target);copiedMedia.push(target);}
          }
          delete article.mediaPending;
          const media=await prepareTelegramVideo(article,{root:ROOT,force:true});
          if(media.videoUnavailable&&old?.tg!==article.tg)return json(res,400,{error:'Видео недоступно для публикации на сайте. Telegram не отдал файл либо файл не удалось сохранить. Выберите другой ролик.'});
          for(const key of ['clip','stream','videoUnavailable','videoIssue'])delete article[key];
          Object.assign(article,media);
        }
        for (const article of d.articles) { const old=previous.get(article.id); if(old) for(const key of ['sourceSnapshot','sourcePublished','origin','isRumor'])if(!Object.hasOwn(article,key)&&old[key]!==undefined)article[key]=old[key]; }
        d.articles.forEach(assignCompetition);
        const out = HEADER + 'window.SITE = ' + JSON.stringify({ demo: !!(d.site && d.site.demo) }) + ';\nwindow.ARTICLES = ' + JSON.stringify(d.articles, null, 2) + ';\n';
        updateArchive(ROOT,d.articles,{remove:[...previous.keys()].filter(id=>!d.articles.some(a=>a.id===id))});
        fs.copyFileSync(path.join(ROOT, 'articles.js'), path.join(ROOT, 'articles.backup.js'));
        fs.writeFileSync(path.join(ROOT, 'articles.js'), out);
        if(resolvedReviews.length)saveEditorialQueue(ROOT,pending.filter(q=>!resolvedReviews.includes(q.id)));
        mediaCommitted=true;
        if(REMOTE)await publishEditor(ROOT);
        return json(res, 200, { ok: true, count: d.articles.length,revision:revision(),published:REMOTE,resolvedReviews });
      }
      if (req.method === 'POST' && url.pathname === '/api/photo') {
        const d = JSON.parse(await body(req));
        if (!/^photo-[a-z0-9-]{3,40}$/.test(d.name || '')) return json(res, 400, { error: 'bad name' });
        const dir = path.join(ROOT, 'assets', 'img');
        fs.mkdirSync(dir, { recursive: true });
        const sizes = { '-500': d.w500, '-960': d.w960, '': d.w1280 };
        for (const [suffix, b64] of Object.entries(sizes)) {
          if (typeof b64 !== 'string' || b64.length > 14e6) return json(res, 400, { error: 'bad image' });
          fs.writeFileSync(path.join(dir, d.name + suffix + '.webp'), Buffer.from(b64, 'base64'));
        }
        return json(res, 200, { ok: true });
      }
      return json(res, 404, { error: 'not found' });
    }

    // static files
    let rel = decodeURIComponent(url.pathname);
    if (rel.endsWith('/')) rel += 'index.html';
    if(!/^(?:\/(?:index\.html|analytics\.js|analytics\.css|styles\.css|app\.js|league-badges\.js|features\.js|reading\.js|video-media\.js|video-player\.js|video-player\.css|reader-text\.js|reader-text\.css|reader\.js|engagement\.js|clubs\.js|articles\.js|tables\.js|favicon\.svg|manifest\.webmanifest|sw\.js|credits\.html|about\.html|advertising\.html|contacts\.html|storage\.html|storage\.js|sheet-swipe\.js|news\.css|club-follow\.js|club-matching\.js|highlights\.js|page-route\.js|article-url\.js|article-links\.js|editor-tools\.js|site-counter\.js|login\.html|login\.js|sitemap\.xml|migration\.js|robots\.txt)|\/(?:news|teams|guides|insights|digest)\/[a-zA-Z0-9_-]+\.html|\/admin\/(?:index\.html|admin\.js|bot\.js|stats\.js|review\.js|editorial\.js)|\/assets\/[a-zA-Z0-9_./-]+)$/.test(rel))return json(res,404,{error:'Not found'});
    const file = path.normalize(path.join(ROOT, rel));
    if (!file.startsWith(ROOT + path.sep) || /(^|[\\/])server\.mjs$/.test(file) || /[\\/]\./.test(file.slice(ROOT.length))) {
      res.writeHead(404); return res.end('Not found');
    }
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end('Not found'); }
    const size=fs.statSync(file).size;
    const headers={'content-type':TYPES[path.extname(file)]||'application/octet-stream','cache-control':'no-cache','accept-ranges':'bytes'};
    const range=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||'');
    if(range && (range[1] || range[2])) {
      const start=range[1]?Number(range[1]):Math.max(0,size-Number(range[2]));
      const end=range[1]&&range[2]?Math.min(Number(range[2]),size-1):size-1;
      if(start>=size || end<start) { res.writeHead(416,{'content-range':'bytes */'+size}); return res.end(); }
      res.writeHead(206,{...headers,'content-range':'bytes '+start+'-'+end+'/'+size,'content-length':end-start+1});
      if(req.method==='HEAD')return res.end();
      fs.createReadStream(file,{start,end}).pipe(res);
    } else {
      res.writeHead(200,{...headers,'content-length':size});
      if(req.method==='HEAD')return res.end();
      fs.createReadStream(file).pipe(res);
    }
  } catch (e) {
    json(res, e.status||500, { error: String(e.message || e) });
  } finally { if(!mediaCommitted)for(const file of copiedMedia)if(fs.existsSync(file))fs.unlinkSync(file);if(release)release(); }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('Сайт:      http://localhost:' + PORT + '/');
  console.log('Редактор:  http://localhost:' + PORT + '/admin/');
  console.log('Остановить: Ctrl+C');
});
