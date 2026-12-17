import fs from 'node:fs';
import path from 'node:path';
import '../article-url.js';
const safe=s=>typeof s==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)&&s.length<=180&&!/^page-\d+$/.test(s)&&s!=='index';
// This registry outlives the feed and title edits. Deleted slugs stay reserved.
export function prepareArticleUrls(root,articles){
 const file=path.join(root,'auto/article-urls.json'),stored=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{};
 if(!stored||Array.isArray(stored)||typeof stored!=='object')throw Error('Некорректный реестр адресов');
 const links=Object.assign(Object.create(null),stored),used=new Set([...articles.map(a=>a.id),...Object.keys(links)]);
 const dir=path.join(root,'news');
 if(fs.existsSync(dir))for(const name of fs.readdirSync(dir))if(/^[a-zA-Z0-9_-]+\.html$/.test(name)&&!fs.readFileSync(path.join(dir,name),'utf8').startsWith('<!-- f90-generated -->'))used.add(name.slice(0,-5));
 for(const [id,slug] of Object.entries(links)){if(!/^[a-zA-Z0-9_-]+$/.test(id)||!safe(slug)||used.has(slug))throw Error('Конфликт адресов новостей');used.add(slug);}
 for(const a of articles.slice().sort((a,b)=>a.id.localeCompare(b.id))){
  if(Object.hasOwn(links,a.id))continue;
  const base=globalThis.F90ArticleURL.slug(a.title);let slug=base,n=2;
  while(used.has(slug)||!safe(slug))slug=base+'-'+n++;
  links[a.id]=slug;used.add(slug);
 }
 const sorted=Object.fromEntries(Object.entries(links).sort(([a],[b])=>a.localeCompare(b)));
 fs.mkdirSync(path.dirname(file),{recursive:true});
 const json=JSON.stringify(sorted,null,2)+'\n';if(!fs.existsSync(file)||fs.readFileSync(file,'utf8')!==json){fs.writeFileSync(file+'.tmp',json);fs.renameSync(file+'.tmp',file);}
 const current=Object.fromEntries(articles.map(a=>[a.id,links[a.id]]));
 fs.writeFileSync(path.join(root,'article-links.js'),'// Generated from the permanent article URL registry.\nwindow.F90ArticleSlugs='+JSON.stringify(current)+';\n');
 return articles.map(a=>({...a,slug:links[a.id]}));
}
