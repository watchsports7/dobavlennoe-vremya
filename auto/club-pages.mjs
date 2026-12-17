import '../article-url.js';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import '../club-matching.js';
const BASE='https://90plus.ru/';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
import {clubPage,clubPageData,clubName} from './club-content.mjs';
export {clubPage,plural} from './club-content.mjs';
export function matchesClub(a,c){return globalThis.F90ClubMatching.matches(a,c);}

export function readClubs(root){
 if(!fs.existsSync(path.join(root,'clubs.js')))return [];
 const c={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'clubs.js'),'utf8'),c,{timeout:1000});
 return (c.window.CLUBS||[]).filter(x=>/^[a-zA-Z0-9_-]+$/.test(x.id));
}
export function readRussianClubs(root){return readClubs(root).filter(x=>x.rubric==='Россия');}
export function buildClubPages(root,articles,clubs=readRussianClubs(root)){
 if(!clubs.length)return [];
 clubs=[...clubs].sort((a,b)=>a.name.localeCompare(b.name,'ru'));
 const ctx={window:{}};
 if(fs.existsSync(path.join(root,'tables.js')))vm.runInNewContext(fs.readFileSync(path.join(root,'tables.js'),'utf8'),ctx,{timeout:1000});
 const league=ctx.window.TABLES?.['Россия']||{};
 const dir=path.join(root,'teams');fs.mkdirSync(dir,{recursive:true});
 for(const c of clubs)fs.writeFileSync(path.join(dir,c.id+'.html'),clubPage(c,articles,league,Date.now(),clubs));
 fs.writeFileSync(path.join(dir,'index.html'),`<!-- f90-generated --><!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="../"><title>Футбольные клубы РПЛ — новости, матчи и результаты | Футбол 90+</title><meta name="description" content="Выберите футбольный клуб РПЛ: новости команды, ближайшие матчи, результаты и положение в таблице. Команды расположены по алфавиту."><link rel="canonical" href="${BASE}teams/"><link rel="stylesheet" href="news.css"><script src="migration.js"></script><link rel="stylesheet" href="analytics.css?v=1"><script src="analytics.js?v=1" defer></script></head><body><header><a class="brand" href="./">Футбол <b>90+</b></a><a href="news/">Новости</a></header><main><h1>Клубы РПЛ</h1><p class="section-intro">Выберите футбольную команду: новости клуба, ближайшие матчи, результаты и положение в РПЛ. Клубы расположены по алфавиту.</p><div class="club-directory">${clubs.map(c=>`<a href="teams/${c.id}.html">${/^https:\/\/pictures\.cdn\.sports\.ru\//.test(c.logo||'')?`<img src="${esc(c.logo)}" alt="" width="36" height="36" loading="lazy" onerror="this.hidden=true">`:''}<span>${esc(clubName(c))}</span></a>`).join('')}</div></main></body></html>`);
 return [BASE+'teams/',...clubs.filter(c=>clubPageData(c,articles,league).hasContent).map(c=>BASE+'teams/'+c.id+'.html')];
}
