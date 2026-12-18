import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function tableFacts(rows){
 if(!Array.isArray(rows)||rows.length<10||rows.some(r=>!r.team||!Number.isFinite(Number(r.pts))||!Number.isFinite(Number(r.p))||Number(r.p)<=0))return null;
 const ordered=[...rows].sort((a,b)=>Number(b.pts)-Number(a.pts));
 return {leader:ordered[0].team,points:Number(ordered[0].pts),runnerUp:ordered[1].team,gap:Number(ordered[0].pts)-Number(ordered[1].pts),teams:rows.length,played:rows.reduce((n,r)=>n+Number(r.p),0)/2,rows:ordered.map(r=>({team:r.team,points:Number(r.pts),games:Number(r.p),perGame:(Number(r.pts)/Number(r.p)).toFixed(2).replace('.',',')}))};
}
export function buildInsights(root){
 const file=path.join(root,'tables.js');if(!fs.existsSync(file))return [];
 const ctx={window:{}};vm.runInNewContext(fs.readFileSync(file,'utf8'),ctx,{timeout:1000});const league=ctx.window.TABLES?.['Россия'],facts=tableFacts(league?.table);if(!facts)return [];
 const dir=path.join(root,'insights');fs.mkdirSync(dir,{recursive:true});
 const body=`<p class="meta">Расчёт редакции по сохранённому снимку таблицы РПЛ</p><h1>РПЛ в цифрах: очки и плотность таблицы</h1><p class="lede">${esc(facts.leader)}: ${facts.points} очков. Отрыв от ${esc(facts.runnerUp)} — ${facts.gap}.</p><p>В таблице ${facts.teams} команд. Сумма сыгранных матчей всех команд, делённая на два: ${facts.played}. Отложенные встречи могут приводить к разному числу игр у клубов.</p><p><a href="guides/how-to-read-rpl-table.html">Как читать таблицу РПЛ: очки, игры и разница мячей →</a></p><h2>Сколько очков команда набирает за матч</h2><p>Расчёт: очки в таблице ÷ сыгранные матчи, с округлением до двух знаков. Это описание текущего снимка, а не прогноз.</p><table><thead><tr><th>Клуб</th><th>Очки</th><th>Игры</th><th>За матч</th></tr></thead><tbody>${facts.rows.map(r=>`<tr><th>${esc(r.team)}</th><td>${r.points}</td><td>${r.games}</td><td>${r.perGame}</td></tr>`).join('')}</tbody></table><p class="source">Основа расчёта: таблица турнира Sports.ru. При обновлении таблицы расчёт пересобирается. Здесь нет трансляции матчей в реальном времени.</p><p><a href="teams/">Новости и матчи клубов РПЛ</a> · <a href="./">В ленту</a></p>`;
 const page=`<!-- f90-generated --><!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="../"><title>РПЛ в цифрах — очки за матч и положение команд | Футбол 90+</title><meta name="description" content="Расчёт очков за матч по таблице РПЛ. Методика, положение команд и разрыв между лидерами."><link rel="canonical" href="https://90plus.ru/insights/"><link rel="stylesheet" href="news.css"><link rel="stylesheet" href="analytics.css?v=1"><script src="analytics.js?v=1" defer></script></head><body><header><a class="brand" href="./">Футбол <b>90+</b></a><a href="news/">Новости</a></header><main>${body}</main><footer><a href="about.html">О проекте</a> · <a href="contacts.html">Контакты</a></footer></body></html>`;
 fs.writeFileSync(path.join(dir,'index.html'),page);return ['https://90plus.ru/insights/'];
}
