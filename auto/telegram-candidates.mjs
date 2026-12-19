import {load} from 'cheerio';
import {parseTelegramPreview} from './telegram-preview.mjs';

// Aspect ratio is a presentation concern; a landscape football clip is still a candidate.
export function parseTelegramCandidates(html,channel){
 const $=load(html),items=[];
 $('.tgme_widget_message[data-post]').each((_,element)=>{
  const message=$(element),post=message.attr('data-post'),date=message.find('time[datetime]').first().attr('datetime');
  if((!/^[A-Za-z0-9_]{4,}\/\d+$/.test(post||'')||post.split('/')[0].toLowerCase()!==String(channel.user).toLowerCase())||!Number.isFinite(Date.parse(date))||message.find('.tgme_widget_message_forwarded_from').length)return;
  const caption=message.find('.tgme_widget_message_text').first().clone();caption.find('br').replaceWith(' ');
  const text=caption.text().replace(/\s+/g,' ').trim();if(text.length<25)return;
  const preview=parseTelegramPreview($.html(element),post);if(!preview.stream)return;
  items.push({source:'Telegram: '+channel.name,title:text.split(/(?<=[.!?])\s/)[0].slice(0,110),text:text.slice(0,1500),link:'https://t.me/'+post,guid:'tg:'+post,date:new Date(date),cats:[],tg:post,poster:preview.poster,stream:preview.stream,
   note:'Это подпись к видео из Telegram-канала. Самого видео ты не видишь: не описывай, что в нём происходит, пересказывай только подпись.'});
 });
 return items;
}
