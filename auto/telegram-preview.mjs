// Кадр-обложка из публичного Telegram-поста; сам ролик остаётся в Telegram.
export function thumbnail(html){
 const tag=html.match(/<[^>]*class="[^"]*tgme_widget_message_video_thumb[^"]*"[^>]*>/i)?.[0]||'';
 const raw=tag.match(/background-image:\s*url\(['"]?([^'"\)]+)['"]?\)/i)?.[1]?.replace(/&amp;/g,'&');
 if(!raw)return null;
 try{const url=new URL(raw);return url.protocol==='https:'&&/(^|\.)(telesco\.pe|cdn-telegram\.org|telegram\.org|t\.me)$/.test(url.hostname)?url.href:null;}catch{return null;}
}
export async function telegramPreview(post){
 if(!/^[A-Za-z0-9_]{4,}\/\d+$/.test(post||''))throw Error('Нужна ссылка на публичный пост Telegram');
 const r=await fetch('https://t.me/'+post+'?embed=1&mode=tme&dark=1',{signal:AbortSignal.timeout(15000)});
 if(!r.ok)throw Error('Не удалось открыть пост Telegram');
 const poster=thumbnail(await r.text());
 return {poster,posterUpdated:new Date().toISOString()};
}
