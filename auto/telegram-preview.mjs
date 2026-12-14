import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const DIR=path.join(ROOT,'assets','video');
const MAX_FILE=8*1024*1024,MAX_POOL=100*1024*1024;
function mediaUrl(raw){try{const u=new URL((raw||'').replace(/&amp;/g,'&'));return u.protocol==='https:'&&/(^|\.)(telesco\.pe|cdn-telegram\.org|telegram\.org|t\.me)$/.test(u.hostname)?u.href:null;}catch{return null;}}
export function thumbnail(html){
 const tag=html.match(/<[^>]*class="[^"]*tgme_widget_message_video_thumb[^"]*"[^>]*>/i)?.[0]||'';
 return mediaUrl(tag.match(/background-image:\s*url\(['"]?([^'"\)]+)['"]?\)/i)?.[1]);
}
export function videoSource(html){return mediaUrl(html.match(/<video[^>]+src="([^"]+)"/i)?.[1]);}
export async function telegramPreview(post){
 if(!/^[A-Za-z0-9_]{4,}\/\d+$/.test(post||''))throw Error('Нужна ссылка на публичный пост Telegram');
 const r=await fetch('https://t.me/'+post+'?embed=1&mode=tme&dark=1',{signal:AbortSignal.timeout(15000)});
 if(!r.ok)throw Error('Не удалось открыть пост Telegram');const html=await r.text();
 return {poster:thumbnail(html),stream:videoSource(html),posterUpdated:new Date().toISOString()};
}
export async function cacheTelegramVideo(post,src){
 if(!/^[A-Za-z0-9_]{4,}\/\d+$/.test(post||'')||!mediaUrl(src))return null;
 const name='telegram-'+post.replace('/','-')+'.mp4',file=path.join(DIR,name),rel='assets/video/'+name;
 if(fs.existsSync(file))return rel;
 fs.mkdirSync(DIR,{recursive:true});const used=fs.readdirSync(DIR).filter(f=>/^telegram-.*\.mp4$/.test(f)).reduce((n,f)=>n+fs.statSync(path.join(DIR,f)).size,0);
 if(used>=MAX_POOL)return null;
 const r=await fetch(src,{signal:AbortSignal.timeout(45000)});
 const size=Number(r.headers.get('content-length')||0),type=r.headers.get('content-type')||'';
 if(!r.ok||!type.includes('video/mp4')||size>MAX_FILE||used+size>MAX_POOL){await r.body?.cancel();return null;}
 const reader=r.body.getReader(),chunks=[];let bytes=0;
 for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>MAX_FILE||used+bytes>MAX_POOL){await reader.cancel();return null;}chunks.push(value);}
 const data=Buffer.concat(chunks);if(data.length<1000||data.subarray(4,8).toString()!=='ftyp')return null;
 fs.writeFileSync(file,data);return rel;
}
export function cleanupTelegramVideos(articles){
 const used=new Set(articles.map(a=>a.clip).filter(Boolean));
 if(fs.existsSync(DIR))for(const name of fs.readdirSync(DIR)){if(/^telegram-[A-Za-z0-9_-]+-\d+\.mp4$/.test(name)&&!used.has('assets/video/'+name))fs.unlinkSync(path.join(DIR,name));}
}
