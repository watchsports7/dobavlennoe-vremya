import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const leagues = [['Россия','rfpl'],['Англия','premier-league'],['Испания','la-liga'],['Франция','ligue-1'],['Германия','bundesliga'],['Лига чемпионов','ucl'],['Лига Европы','uel']];
const file = path.join(root, 'auto/results.json');
let data = {}; try { data = JSON.parse(fs.readFileSync(file, 'utf8')); } catch {}
const browser = await chromium.launch({headless:true,channel:'chromium'});
try {
 for (const [rubric, slug] of leagues) {
  const page = await browser.newPage();
  try {
   await page.goto('https://www.sports.ru/football/tournament/'+slug+'/calendar/', {waitUntil:'domcontentloaded',timeout:45000});
   await page.waitForTimeout(5000);
   await page.getByRole('tab', {name:'Прошедшие',exact:true}).evaluate(el=>el.click());
   await page.waitForFunction(() => !!document.querySelector('article.calendar-card[data-match-status="CLOSED"], article.calendar-card[data-match-status="FINISHED"]'), null, {timeout:20000});
   const rounds = await page.evaluate(() => {
    const groups = new Map(); let round = '';
    for (const el of document.querySelectorAll('.calendar-group-header--stage, article.calendar-card')) {
     if (!el.matches('article')) { round = el.textContent.trim(); continue; }
     if (!['CLOSED','FINISHED'].includes(el.dataset.matchStatus)) continue;
     const teams = [...el.querySelectorAll('[data-testid="calendar-team-name"]')];
     const score = [...el.querySelectorAll('span.calendar-score__score')].map(e=>e.textContent.trim());
     if (!round || teams.length!==2 || score.length!==2 || !score.every(s=>/^\d+$/.test(s))) continue;
     const game = {h:teams[0].textContent.trim(),a:teams[1].textContent.trim(),hs:Number(score[0]),as:Number(score[1]),hl:teams[0].querySelector('img')?.src,al:teams[1].querySelector('img')?.src,t:el.querySelector('time')?.dateTime};
     if (!groups.has(round)) groups.set(round,[]);
     groups.get(round).push(game);
    }
    return [...groups].map(([name,games])=>({name,games})).sort((a,b)=>{ const date=r=>r.games.reduce((d,g)=>g.t && (!d || g.t<d)?g.t:d,''); return date(a).localeCompare(date(b)); });
   });
   if (rounds.length) {data[rubric]={updated:new Date().toISOString(),rounds}; console.log(rubric+': '+rounds.length+' туров, '+rounds.reduce((n,r)=>n+r.games.length,0)+' матчей');}
   else console.log(rubric+': результаты не распознаны, сохранена предыдущая версия');
  } catch(e) { console.log(rubric+': '+e.message.split('\n')[0]); }
  finally { await page.close(); }
 }
 fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n');
} finally { await browser.close(); }

