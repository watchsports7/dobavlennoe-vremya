const CACHE='f90-app-v39';
const CORE=['./','analytics.js','analytics.css','index.html','page-route.js','article-url.js','article-links.js','editor-tools.js','site-counter.js','highlights.js','club-matching.js','sheet-swipe.js','migration.js','styles.css','app.js','league-badges.js','features.js','reading.js','reader-text.js','reader-text.css','related.js','video-media.js','video-player.js','video-player.css','reader.js','engagement.js','clubs.js','articles.js','favicon.svg','manifest.webmanifest','assets/fonts.css','assets/fonts/inter-cyr.woff2','assets/fonts/inter-lat.woff2','assets/fonts/oswald-cyr.woff2','assets/fonts/oswald-lat.woff2','assets/brand/icon-192.png','assets/brand/icon-512.png','assets/leagues/euro.ico','assets/leagues/world-cup.png','assets/leagues/football.svg','assets/leagues/cup.svg','assets/leagues/bundesliga.png','assets/leagues/epl.png','assets/leagues/laliga.ico','assets/leagues/ligue1.webp','assets/leagues/rpl.png','assets/leagues/ucl.ico','assets/leagues/uecl.ico','assets/leagues/uel.ico'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('f90-app-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
// This is per open document, not a persistent visitor history.
const feedStates=new Map();
function feedState(event,state){
 if(!event.clientId)return;
 feedStates.set(event.clientId,state);if(feedStates.size>50)feedStates.delete(feedStates.keys().next().value);
 event.waitUntil(self.clients.get(event.clientId).then(client=>{if(client)client.postMessage({type:'f90-feed-status',state});}).catch(()=>{}));
}
self.addEventListener('message',event=>{
 if(event.data?.type==='f90-feed-status-request'&&event.source?.id){
  const state=feedStates.get(event.source.id);if(state)event.source.postMessage({type:'f90-feed-status',state});
 }
});
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url),base=new URL(self.registration.scope);
 if(event.request.method!=='GET'||url.origin!==base.origin||!url.pathname.startsWith(base.pathname))return;
 const rel=url.pathname.slice(base.pathname.length);
 if(/^(admin\/|api\/|auto\/)|\.(mp4|webm|mjs)$/.test(rel))return;
 if(!(CORE.includes(rel)||rel===''||rel==='tables.js'||/^assets\/img\/.+\.webp$/.test(rel)))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE), key=url.origin+url.pathname;
  const saved=await cache.match(key),network=fetch(event.request).then(async response=>{if(response.ok)try{await cache.put(key,response.clone());}catch(_){}return response;});
  // Keep a late successful response for the next visit, without replacing current reading.
  event.waitUntil(network.then(()=>{},()=>{}));
  let timer;
  try{
   const bounded=saved&&(CORE.includes(rel)||rel===''||rel==='tables.js');
   const response=bounded?await Promise.race([network,new Promise(resolve=>{timer=setTimeout(()=>resolve(null),3500);})]):await network;
   if(response){if(rel==='articles.js')feedState(event,'network');return response;}
   if(rel==='articles.js')feedState(event,'saved');return saved;
  }catch(e){
   if(saved){if(rel==='articles.js')feedState(event,'saved');return saved;}
   if(event.request.mode==='navigate')return (await cache.match(new URL('./',base).href))||Response.error();return Response.error();
  }finally{clearTimeout(timer);}
 })());
});
