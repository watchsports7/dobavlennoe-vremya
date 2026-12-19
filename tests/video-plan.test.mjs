import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {remainingNewsBudget,remainingVideoBudget} from '../auto/quality.mjs';
import {parseTelegramCandidates} from '../auto/telegram-candidates.mjs';
import {videoPlan,videoPublicationIssue,retainFeedVideos} from '../auto/video-plan.mjs';
const config={maxPerHour:3,telegram:{maxPerDay:1},editorial:{reviewVideos:true}},now=Date.parse('2026-12-19T20:59:59Z');
const published={id:'clip-1',type:'telegram',tg:'test_channel/123',origin:'manual',added:'2026-12-19T00:00:00Z'};
test('One video per Moscow calendar day includes approved videos, deduplicates history and resets at midnight',()=>{
 assert.equal(remainingVideoBudget([],config,now),1);
 assert.equal(remainingVideoBudget([published,published],config,now),0);
 assert.equal(remainingVideoBudget([published],config,Date.parse('2026-12-19T21:00:00Z')),1);
 assert.equal(remainingVideoBudget([{...published,added:'2026-12-19T21:00:00Z'}],config,now),1);
 for(const fields of [{publicationStatus:'review'},{supersededBy:'new'},{videoUnavailable:true}])assert.equal(remainingVideoBudget([{...published,...fields}],config,now),1);
 assert.equal(remainingNewsBudget([published],config,now),3);
 assert.deepEqual(videoPlan([published],[published],[{kind:'video'},{kind:'news'}],config,now),{period:'day',timeZone:'Europe/Moscow',limit:1,published:1,remaining:0,pending:1,reviewRequired:true});
});
test('Daily video policy blocks a second or bulk publication but permits editing and restoring a published clip',()=>{
 const newVideo={id:'new',type:'telegram'},news={id:'news',type:'news'};
 assert.match(videoPublicationIssue([newVideo],[published],[],config,now),/Лимит видео/);
 assert.match(videoPublicationIssue([newVideo,{...newVideo,id:'new-2'}],[],[],config,now),/Лимит видео/);
 assert.equal(videoPublicationIssue([{...published,title:'Исправленный заголовок'},news],[published],[],config,now),'');
 assert.equal(videoPublicationIssue([published],[],[published],config,now),'');
 assert.match(videoPublicationIssue([{...news,type:'video'}],[news,published],[],config,now),/Лимит видео/);
 assert.equal(videoPublicationIssue([newVideo],[published],[],config,Date.parse('2026-12-19T21:00:00Z')),'');
});
const channel={user:'test_channel',name:'Test'};
function post(id,ratio,{caption='Игроки футбольного клуба провели тренировку перед матчем.',extra='',stream=true,date='2026-12-19T12:00:00Z'}={}){return `<div class="tgme_widget_message" data-post="test_channel/${id}">${extra}<a class="tgme_widget_message_video_player"><div class="tgme_widget_message_video_wrap" style="padding-top:${ratio}%"></div>${stream?'<video src="https://cdn4.telesco.pe/file/video.mp4"></video>':''}</a><div class="tgme_widget_message_text">${caption}</div><time datetime="${date}"></time></div>`;}
test('Video discovery accepts landscape, square and portrait clips without borrowing media or text from neighbouring posts',()=>{
 const html=post(1,56.25)+post(2,100,{caption:'Футбольный клуб &amp; тренер<br>показали упражнения с мячом.'})+post(3,180)+post(4,180,{caption:''})+post(5,180,{extra:'<div class="tgme_widget_message_forwarded_from">Forwarded</div>'})+post(6,180,{stream:false})+post(7,180,{date:'invalid'});
 const items=parseTelegramCandidates(html,channel);assert.deepEqual(items.map(i=>i.tg),['test_channel/1','test_channel/2','test_channel/3']);
 assert.match(items[1].text,/клуб & тренер показали/);assert.ok(items.every(i=>i.note.includes('Самого видео ты не видишь')));
 assert.equal(parseTelegramCandidates(html,{...channel,user:'other_channel'}).length,0);
 const blocked=post(8,150).replace('tgme_widget_message_video_player','tgme_widget_message_video_player not_supported');assert.equal(parseTelegramCandidates(blocked,channel).length,0);
});
test('Playable archived videos remain in a bounded feed with original dates; drafts, missing and withdrawn media stay out',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'f90-retain-video-'));
 try{
  const bytes=Buffer.alloc(1200);bytes.write('ftyp',4);fs.mkdirSync(path.join(root,'assets/video'),{recursive:true});
  const clip='assets/video/telegram-test_channel-123.mp4';fs.writeFileSync(path.join(root,clip),bytes);
  const video={...published,clip},news=Array.from({length:6},(_,i)=>({id:'news-'+i,type:'news',added:new Date(now-i*60000).toISOString()})),before=JSON.stringify(news);
  const result=retainFeedVideos(news,[video],5,{root});assert.equal(result.length,5);assert.ok(result.some(a=>a.id===video.id&&a.added===video.added));assert.equal(JSON.stringify(news),before);
  for(const fields of [{publicationStatus:'review'},{mediaPending:true},{videoUnavailable:true},{supersededBy:'new'},{clip:'assets/video/telegram-test_channel-999.mp4'}])assert.equal(retainFeedVideos(news,[{...video,...fields}],5,{root}).some(a=>a.id===video.id),false);
  assert.equal(retainFeedVideos([{...video,videoUnavailable:true},...news],[video],5,{root}).filter(a=>a.id===video.id&&!a.videoUnavailable).length,0);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
