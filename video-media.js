(function(root){
 'use strict';
 function mediaUrl(raw){
  try{var u=new URL(String(raw||'').replace(/&amp;/g,'&'));return u.protocol==='https:'&&!u.username&&!u.password&&(!u.port||u.port==='443')&&/(^|\.)(telesco\.pe|cdn-telegram\.org|telegram\.org|t\.me)$/.test(u.hostname)?u.href:null;}catch(_){return null;}
 }
 function telegramSource(article){
  if(article.videoUnavailable)return '';
  return /^assets\/video\/telegram-[A-Za-z0-9_-]+-\d+\.mp4$/.test(article.clip||'')?article.clip:mediaUrl(article.stream)||'';
 }
 function visible(article){return article.publicationStatus!=='review'&&!article.supersededBy&&(article.type!=='telegram'||!!telegramSource(article));}
 root.F90Video={mediaUrl:mediaUrl,telegramSource:telegramSource,visible:visible};
})(typeof window!=='undefined'?window:globalThis);
