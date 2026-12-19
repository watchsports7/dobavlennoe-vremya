import {remainingVideoBudget} from './quality.mjs';
import {cachedTelegramVideo} from './telegram-preview.mjs';

const isVideo=a=>a.type==='telegram'||a.type==='video';
export function publishedVideoHistory(active,archive=[]){return [...new Map(archive.concat(active).map(a=>[a.id,a])).values()];}
export function videoPlan(active,archive,queue,config,now=Date.now()){
 const period=Number.isInteger(config.telegram?.maxPerDay)?'day':'hour',limit=period==='day'?config.telegram.maxPerDay:(config.telegram?.maxPerHour??1),remaining=remainingVideoBudget(publishedVideoHistory(active,archive),config,now);
 return {period,timeZone:'Europe/Moscow',limit,published:Math.max(0,limit-remaining),remaining,pending:queue.filter(q=>q.kind==='video').length,reviewRequired:config.editorial?.reviewVideos===true};
}
export function videoPublicationIssue(incoming,active,archive,config,now=Date.now()){
 if(!Number.isInteger(config.telegram?.maxPerDay))return '';
 const history=publishedVideoHistory(active,archive),known=new Set(history.filter(isVideo).map(a=>a.id)),newVideos=incoming.filter(a=>isVideo(a)&&a.publicationStatus!=='review'&&!a.supersededBy&&!known.has(a.id));
 if(newVideos.length>remainingVideoBudget(history,config,now))return 'Лимит видео: не более '+config.telegram.maxPerDay+' нового ролика за день по Москве. Уже опубликованные видео можно редактировать; следующий новый ролик — после 00:00 МСК.';
 return '';
}
// Keep already published, locally playable videos in the bounded public feed.
// Restoring visibility never changes their publication dates or approves drafts.
export function retainFeedVideos(active,archive,keepCards,{root,maxVideos=7}={}){
 const limit=Number.isInteger(keepCards)&&keepCards>0?keepCards:120;
 const videos=publishedVideoHistory(active,archive).filter(a=>a.type==='telegram'&&a.publicationStatus!=='review'&&!a.supersededBy&&!a.videoUnavailable&&!a.mediaPending&&a.clip&&a.clip===cachedTelegramVideo(a.tg,{root}))
  .sort((a,b)=>(Date.parse(b.added)||0)-(Date.parse(a.added)||0)).slice(0,Math.min(maxVideos,limit));
 if(!videos.length)return active.slice(0,limit);
 const ids=new Set(videos.map(a=>a.id)),base=active.slice(0,limit),present=new Set(base.map(a=>a.id)),missing=videos.filter(a=>!present.has(a.id));
 for(let i=base.length-1;base.length+missing.length>limit&&i>=0;i--)if(!ids.has(base[i].id))base.splice(i,1);
 return base.concat(missing);
}
