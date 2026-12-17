const norm=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ').trim();
const ordinals={перв:1,втор:2,трет:3,четверт:4,пят:5,шест:6,седьм:7,восьм:8,девят:9,десят:10};
export function rankingSpec(item){
 const title=norm(item.title),text=norm(item.title+' '+item.text);
 const money=/стоимост|дорог|оценк|transfermarkt/u.test(text);
 const top=title.match(/топ[\s-]*(\d{1,2})|(?:пятерк|десятк|тройк)/u);
 const ordinal=title.match(/(?:стал[аи]?|занял[аи]?|оказал[а-я]*|выш[а-я]*)\s+(?:на\s+)?(перв|втор|трет|четверт|пят|шест|седьм|восьм|девят|десят)[а-я]*\s+(?:сам[а-я]*\s+)?(?:дорог|мест|строч)/u);
 if(!money||!top&&!ordinal&&!/рейтинг[а-я]*.*(?:дорог|стоимост)|(?:дорог|стоимост).*рейтинг/u.test(title))return null;
 const count=top?(Number(top[1])||(/пятерк/.test(top[0])?5:/десятк/.test(top[0])?10:3)):ordinal?ordinals[ordinal[1]]:0;
 return {count,money:true,metric:/подешев|снижен|падени/u.test(title)?'decrease':/подорож|прирост|вырос/u.test(title)?'increase':'value'};
}
const price=s=>{const t=norm(s).replace(/€/g,' евро ').replace(/\$/g,' доллар ');const m=t.match(/(\d+(?:[.,]\d+)?)\s*(млн|миллион[а-я]*|млрд|миллиард[а-я]*)/u);if(!m)return null;const currency=/евро/.test(t)?'EUR':/доллар/.test(t)?'USD':/рубл/.test(t)?'RUB':null;return currency?{number:m[1].replace(',','.'),unit:/млрд|миллиард/.test(m[2])?'b':'m',currency}:null;};
const samePrice=(a,b)=>a&&b&&a.number===b.number&&a.unit===b.unit&&a.currency===b.currency;
const hasPrice=(text,value)=>[...norm(text).matchAll(/\d+(?:[.,]\d+)?\s*(?:млн|миллион[а-я]*|млрд|миллиард[а-я]*)/gu)].some(m=>samePrice(price(m[0]+' '+(text.match(/€|евро|\$|доллар[а-я]*|рубл[а-я]*/iu)||[])[0]),price(value)));
function hasName(text,name){const words=norm(text).match(/[а-яa-z]+/gu)||[];return norm(name).split(/[\s-]+/u).filter(Boolean).every((part,i)=>part.length>=3&&words.some(w=>w.startsWith(part.slice(0,Math.min(i?6:4,part.length)))));}
export function rankingBriefIssue(brief,item){
 const spec=rankingSpec(item);if(!spec)return '';
 if(!brief||brief.available!==true)return 'рейтинг: в прочитанных источниках нет полного списка с именами и стоимостью';
 if(!Array.isArray(brief.rows)||brief.rows.length<Math.max(2,spec.count)||brief.rows.length>20)return 'рейтинг: не хватает участников обещанного списка';
 const names=new Set(),source=norm(item.title+' '+item.text);
 for(const row of brief.rows){
  if(!row||typeof row.name!=='string'||row.name.trim().length<3||row.name.length>100||typeof row.value!=='string'||row.value.length>80||typeof row.evidence!=='string'||row.evidence.length<20||row.evidence.length>1000)return 'рейтинг: неверный формат строки';
  const key=norm(row.name);if(names.has(key))return 'рейтинг: участник повторён';names.add(key);
  if(!source.includes(norm(row.evidence))||!hasName(row.evidence,row.name))return 'рейтинг: имя не подтверждено фрагментом источника';
  const expected=price(row.value);if(!expected)return 'рейтинг: нет суммы с единицей и валютой';
  const values=[...norm(row.evidence).matchAll(/\d+(?:[.,]\d+)?\s*(?:млн|миллион[а-я]*|млрд|миллиард[а-я]*)/gu)].map(m=>price(m[0]+' '+(row.evidence.match(/€|евро|\$|доллар[а-я]*|рубл[а-я]*/iu)||[])[0]));
  if(!values.some(v=>samePrice(v,expected)))return 'рейтинг: стоимость не подтверждена фрагментом источника';
  if(spec.metric!=='value'&&(typeof row.change!=='string'||!price(row.change)||!hasPrice(row.evidence,row.change)))return 'рейтинг: изменение стоимости не подтверждено для '+row.name;
 }
 return '';
}
export function missingRankingFact(card,item){
 const spec=rankingSpec(item);if(!spec)return '';
 const brief=item.rankingBrief||card.rankingBrief,issue=rankingBriefIssue(brief,item);if(issue)return issue;
 // The list belongs to the event, never just to historical background.
 const paragraphs=[card.title,card.lede,...(card.body||[])];
 for(const row of brief.rows){
  const matching=paragraphs.filter(p=>hasName(p,row.name));if(!matching.length)return 'рейтинг: в новости пропущен участник '+row.name;
  if(!matching.some(p=>hasPrice(p,row.value)))return 'рейтинг: рядом с именем '+row.name+' отсутствует подтверждённая стоимость '+row.value;
  if(spec.metric!=='value'&&!matching.some(p=>hasPrice(p,row.change)))return 'рейтинг: пропущено изменение стоимости '+row.name+' — '+row.change;
 }
 return '';
}
export function rankingChecklist(item){
 const spec=rankingSpec(item);if(!spec)return '';
 return '\nРейтинг стоимости: укажи '+(spec.count?'всех '+spec.count+' участников':'весь подтверждённый список')+' с именами, стоимостью, валютой и критерием отбора. Не смешивай российских футболистов со всеми игроками РПЛ. Равные оценки не превращай в разные суммы. Без полного списка публикация запрещена.'+(spec.metric!=='value'?' Для подорожавших/подешевевших обязательны величина и направление изменения каждого участника, а не только новая цена.':'')+(item.rankingBrief?'\nОбязательные строки списка:\n'+item.rankingBrief.rows.map(r=>'- '+r.name+' — '+r.value+(r.change?' (изменение '+r.change+')':'')).join('\n'):'');
}
