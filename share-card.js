(function(root){
 'use strict';
 function wrap(ctx,text,width){var lines=[],line='';String(text||'').split(/\s+/).forEach(function(word){var next=line?line+' '+word:word;if(line&&ctx.measureText(next).width>width){lines.push(line);line=word;}else line=next;});if(line)lines.push(line);return lines;}
 root.F90ShareImage=async function(a){
  if(!a||!a.title)throw Error('Новость не найдена');
  if(document.fonts)await document.fonts.ready;
  var canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;
  var ctx=canvas.getContext('2d');ctx.fillStyle='#0b110d';ctx.fillRect(0,0,1080,1350);
  ctx.strokeStyle='#293822';ctx.lineWidth=3;ctx.strokeRect(40,40,1000,1270);
  ctx.fillStyle='#d4ff3f';ctx.font='bold 52px Inter, sans-serif';ctx.fillText('ФУТБОЛ 90+',78,130);
  ctx.font='28px Inter, sans-serif';ctx.fillStyle='#c4c7c0';ctx.fillText(a.rubric||'Футбол',78,205);
  ctx.fillStyle='#fff';ctx.font='600 66px Oswald, sans-serif';var lines=wrap(ctx,a.title,910);var y=330;
  lines.forEach(function(line){ctx.fillText(line,78,y);y+=84;});
  y+=35;ctx.font='34px Inter, sans-serif';ctx.fillStyle='#dce5d6';wrap(ctx,a.lede,910).forEach(function(line){if(y<1165){ctx.fillText(line,78,y);y+=51;}});
  ctx.fillStyle='#d4ff3f';ctx.font='bold 32px Inter, sans-serif';ctx.fillText('90plus.ru',78,1250);
  var blob=await new Promise(function(resolve){canvas.toBlob(resolve,'image/png');});if(!blob)throw Error('Браузер не смог создать картинку');
  var file=new File([blob],'90plus-'+a.id+'.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:a.title,text:'https://90plus.ru/news/'+encodeURIComponent(a.id)+'.html'});return 'image';}
  var url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=file.name;link.click();setTimeout(function(){URL.revokeObjectURL(url);},1000);return 'download';
 };
})(globalThis);
