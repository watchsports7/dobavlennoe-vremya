import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {readArchive} from './article-archive.mjs';
import {retainFeedVideos} from './video-plan.mjs';
import {consolidateSchedules} from './schedule-events.mjs';

// Run for manual publication as well as the scheduled collector. A release must
// not depend on the bot completing a paid rewrite before existing clips return.
export function prepareFeed(root){
 const file=path.join(root,'articles.js'),source=fs.readFileSync(file,'utf8'),ctx={window:{}};
 vm.runInNewContext(source,ctx,{timeout:1000});
 const active=ctx.window.ARTICLES||[],configFile=path.join(root,'auto/config.json');
 const config=fs.existsSync(configFile)?JSON.parse(fs.readFileSync(configFile,'utf8')):{};
 const articles=consolidateSchedules(retainFeedVideos(active,readArchive(root),config.keepCards,{root}));
 if(JSON.stringify(active)!==JSON.stringify(articles)){
  const prefix=source.split('window.SITE')[0];
  if(!source.includes('window.SITE'))throw Error('Неизвестный формат ленты');
  fs.writeFileSync(file+'.tmp',prefix+'window.SITE = '+JSON.stringify(ctx.window.SITE||{demo:false})+';\nwindow.ARTICLES = '+JSON.stringify(articles,null,2)+';\n');
  fs.renameSync(file+'.tmp',file);
 }
 return articles;
}
