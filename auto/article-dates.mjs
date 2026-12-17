// These timestamps describe content changes, never visits or a build/deploy time.
const CONTENT=['title','lede','body','background','author','type','cat','rubric','league','photo','img','alt','video','tg','clip','match','transfer','quote','big','table','tour','publicationStatus','supersededBy'];
function stable(value){if(Array.isArray(value))return value.map(stable);if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(k=>[k,stable(value[k])]));return value;}
const content=a=>JSON.stringify(CONTENT.map(k=>stable(a[k])));
export function stampArticleChanges(articles,previous,now=new Date()){
 const old=new Map(previous.map(a=>[a.id,a]));
 for(const a of articles){const before=old.get(a.id);if(!before)continue;
  if(content(a)!==content(before))a.modified=now.toISOString();
  else if(before.modified!==undefined)a.modified=before.modified;else delete a.modified;
 }
}
export function articleLastmod(article,now=Date.now()){
 const valid=value=>{const ms=Date.parse(value);return Number.isFinite(ms)&&ms<=now?ms:null;};
 const published=valid(article.added),modified=valid(article.modified);
 const last=modified!==null&&(published===null||modified>=published)?modified:published;
 return last===null?null:new Date(last).toISOString();
}
