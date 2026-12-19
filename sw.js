const CACHE='f90-app-v34';
const CORE=['./','analytics.js','analytics.css','index.html','page-route.js','article-url.js','article-links.js','editor-tools.js','site-counter.js','highlights.js','club-matching.js','sheet-swipe.js','migration.js','styles.css','app.js','league-badges.js','features.js','reading.js','reader-text.js','reader-text.css','related.js','video-media.js','reader.js','engagement.js','clubs.js','articles.js','favicon.svg','manifest.webmanifest','assets/fonts.css','assets/fonts/inter-cyr.woff2','assets/fonts/inter-lat.woff2','assets/fonts/oswald-cyr.woff2','assets/fonts/oswald-lat.woff2','assets/brand/icon-192.png','assets/brand/icon-512.png','assets/leagues/euro.ico','assets/leagues/world-cup.png','assets/leagues/football.svg','assets/leagues/cup.svg','assets/leagues/bundesliga.png','assets/leagues/epl.png','assets/leagues/laliga.ico','assets/leagues/ligue1.webp','assets/leagues/rpl.png','assets/leagues/ucl.ico','assets/leagues/uecl.ico','assets/leagues/uel.ico'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('f90-app-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url),base=new URL(self.registration.scope);
 if(event.request.method!=='GET'||url.origin!==base.origin||!url.pathname.startsWith(base.pathname))return;
 const rel=url.pathname.slice(base.pathname.length);
 if(/^(admin\/|api\/|auto\/)|\.(mp4|webm|mjs)$/.test(rel))return;
 if(!(CORE.includes(rel)||rel===''||rel==='tables.js'||/^assets\/img\/.+\.webp$/.test(rel)))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE), key=url.origin+url.pathname;
  try{const response=await fetch(event.request);if(response.ok)await cache.put(key,response.clone());return response;}
  catch(e){const saved=await cache.match(key);if(saved)return saved;if(event.request.mode==='navigate')return (await cache.match(new URL('./',base).href))||Response.error();return Response.error();}
 })());
});
