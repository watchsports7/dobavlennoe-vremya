import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {load} from 'cheerio';
import '../video-media.js';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const MAX_FILE=8*1024*1024,MAX_POOL=100*1024*1024;
const mediaUrl=globalThis.F90Video.mediaUrl;
export function thumbnail(html){
 const tag=html.match(/<[^>]*class="[^"]*tgme_widget_message_video_thumb[^"]*"[^>]*>/i)?.[0]||'';
 return mediaUrl(tag.match(/background-image:\s*url\(['"]?([^'"\)]+)['"]?\)/i)?.[1]);
}
export function videoSource(html){const $=load(html);return mediaUrl($('video:not(.blured)').first().attr('src')||$('video:not(.blured) source').first().attr('src'));}
export function parseTelegramPreview(html,post){
 const $=load(html),message=$('[data-post]').filter((_,el)=>$(el).attr('data-post')===post).first();
 if(!message.length)return {poster:null,stream:null,reason:'post-unavailable'};
 const player=message.find('.tgme_widget_message_video_player').first(),limited=player.hasClass('not_supported')||/Media is too big/i.test(player.text());
 return {poster:thumbnail(message.html()||''),stream:limited?null:videoSource(message.html()||''),reason:limited?'telegram-web-limit':'video-not-exposed'};
}
async function telegramHtml(post,fetchImpl){
 const r=await fetchImpl('https://t.me/'+post+'?embed=1&mode=tme&dark=1',{signal:AbortSignal.timeout(15000),redirect:'error'});
 if(!r.ok)throw Error('Не удалось открыть пост Telegram');
 const reader=r.body.getReader(),chunks=[];let bytes=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>2000000)throw Error('Слишком большая страница Telegram');chunks.push(value);}}catch(e){await reader.cancel();throw e;}
 return Buffer.concat(chunks).toString('utf8');
}
export async function telegramPreview(post,{fetchImpl=fetch,now=Date.now()}={}){
 if(!/^[A-Za-z0-9_]{4,}\/\d+$/.test(post||''))throw Error('Нужна ссылка на публичный пост Telegram');
 const preview=parseTelegramPreview(await telegramHtml(post,fetchImpl),post);
 return {...preview,reason:preview.stream?null:preview.reason,posterUpdated:new Date(now).toISOString()};
}
export function cachedTelegramVideo(post,{root=ROOT}={}){
 if(!/^[A-Za-z0-9_]{4,}\/\d+$/.test(post||''))return null;
 const rel='assets/video/telegram-'+post.replace('/','-')+'.mp4',file=path.join(root,rel);
 let fd;
 try{const stat=fs.lstatSync(file);if(!stat.isFile()||stat.isSymbolicLink()||stat.size<1000||stat.size>MAX_FILE)return null;fd=fs.openSync(file,'r');const head=Buffer.alloc(8);fs.readSync(fd,head,0,8,0);return head.subarray(4,8).toString()==='ftyp'?rel:null;}catch{return null;}finally{if(fd!==undefined)fs.closeSync(fd);}
}
export async function cacheTelegramVideo(post,src,{root=ROOT,fetchImpl=fetch}={}){
 if(!/^[A-Za-z0-9_]{4,}\/\d+$/.test(post||'')||!mediaUrl(src))return null;
 const cached=cachedTelegramVideo(post,{root});if(cached)return cached;
 const dir=path.join(root,'assets/video'),name='telegram-'+post.replace('/','-')+'.mp4',file=path.join(dir,name),rel='assets/video/'+name;
 fs.mkdirSync(dir,{recursive:true});const used=fs.readdirSync(dir).filter(f=>/^telegram-.*\.mp4$/.test(f)).reduce((n,f)=>{const stat=fs.lstatSync(path.join(dir,f));return n+(stat.isFile()&&!stat.isSymbolicLink()?stat.size:0);},0);
 if(used>=MAX_POOL)return null;
 const r=await fetchImpl(mediaUrl(src),{signal:AbortSignal.timeout(45000),redirect:'error'});
 const size=Number(r.headers.get('content-length')||0),type=r.headers.get('content-type')||'';
 if(!r.ok||!type.includes('video/mp4')||size>MAX_FILE||used+size>MAX_POOL){await r.body?.cancel();return null;}
 const reader=r.body.getReader(),chunks=[];let bytes=0;
 for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>MAX_FILE||used+bytes>MAX_POOL){await reader.cancel();return null;}chunks.push(value);}
 const data=Buffer.concat(chunks);if(data.length<1000||data.subarray(4,8).toString()!=='ftyp')return null;
 fs.writeFileSync(file+'.tmp',data);fs.renameSync(file+'.tmp',file);return rel;
}
export async function prepareTelegramVideo(card,{root=ROOT,fetchImpl=fetch,now=Date.now(),force=false}={}){
 const cached=cachedTelegramVideo(card.tg,{root});
 const result={...card};
 if(cached){
  result.clip=cached;delete result.stream;delete result.videoUnavailable;delete result.videoIssue;
  if(!result.poster||!result.posterUpdated||now-Date.parse(result.posterUpdated)>3600000)try{const p=await telegramPreview(card.tg,{fetchImpl,now});if(p.poster){result.poster=p.poster;result.posterUpdated=p.posterUpdated;}}catch{}
  return result;
 }
 if(!force&&card.videoUnavailable&&now-Date.parse(card.videoCheckedAt)<3600000)return card;
 delete result.clip;delete result.stream;
 let preview;
 try{preview=await telegramPreview(card.tg,{fetchImpl,now});}catch{}
 if(preview?.poster){result.poster=preview.poster;result.posterUpdated=preview.posterUpdated;}
 if(preview?.stream)try{result.clip=await cacheTelegramVideo(card.tg,preview.stream,{root,fetchImpl});}catch{}
 result.videoCheckedAt=new Date(now).toISOString();
 if(result.clip){delete result.videoUnavailable;delete result.videoIssue;}
 else{delete result.clip;result.videoUnavailable=true;result.videoIssue=preview?.stream?'video-not-cached':preview?.reason||'source-unavailable';}
 return result;
}
export function cleanupTelegramVideos(articles,{root=ROOT}={}){
 const dir=path.join(root,'assets/video');
 const used=new Set(articles.map(a=>a.clip).filter(Boolean));
 if(fs.existsSync(dir))for(const name of fs.readdirSync(dir)){if(/^telegram-[A-Za-z0-9_-]+-\d+\.mp4$/.test(name)&&!used.has('assets/video/'+name))fs.unlinkSync(path.join(dir,name));}
}
