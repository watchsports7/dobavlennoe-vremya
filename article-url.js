(function(root){
 'use strict';
 var letters={а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'yo',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'shch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya'};
 function slug(title){
  var value=String(title||'').toLowerCase().replace(/[а-яё]/g,function(c){return letters[c];}).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
  if(value.length>150)value=value.slice(0,151).replace(/-[^-]*$/,'').slice(0,150);
  return value||'novost';
 }
 function path(article){
  var id=typeof article==='string'?article:article.id,links=root.F90ArticleSlugs||{},name=(Object.prototype.hasOwnProperty.call(links,id)&&links[id])||(typeof article==='object'&&article.slug)||id;
  if(!/^[a-zA-Z0-9_-]+$/.test(name))throw Error('Недопустимый адрес новости');
  return 'news/'+name+'.html';
 }
 root.F90ArticleURL={slug:slug,path:path};
})(typeof window==='undefined'?globalThis:window);
