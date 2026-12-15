(function(){
 var sheet=document.getElementById('sheet'),inner=sheet&&sheet.querySelector('.sheet__inner');
 if(!inner)return;
 var gesture=null;
 function reset(){gesture=null;sheet.style.transform='';sheet.classList.remove('is-dragging');}
 sheet.addEventListener('touchstart',function(e){
  reset();
  if(!sheet.open||!matchMedia('(max-width: 640px)').matches||e.touches.length!==1)return;
  var handle=e.target.closest('.sheet__grab');
  if(!handle&&(inner.scrollTop>0||e.target.closest('a,button,input,textarea,select,video')))return;
  gesture={x:e.touches[0].clientX,y:e.touches[0].clientY,t:e.timeStamp,dy:0,drag:false};
 },{passive:true});
 sheet.addEventListener('touchmove',function(e){
  if(!gesture)return;
  if(e.touches.length!==1){reset();return;}
  var dy=e.touches[0].clientY-gesture.y,dx=e.touches[0].clientX-gesture.x;
  if(!gesture.drag){if(dy< -8||Math.abs(dx)>Math.max(12,Math.abs(dy))){reset();return;}if(dy<10)return;gesture.drag=true;sheet.classList.add('is-dragging');}
  if(e.cancelable)e.preventDefault();
  gesture.dy=Math.max(0,dy);sheet.style.transform='translateY('+Math.min(gesture.dy,innerHeight)+'px)';
 },{passive:false});
 sheet.addEventListener('touchend',function(e){
  if(!gesture)return;
  var close=gesture.drag&&(gesture.dy>=100||(gesture.dy>=50&&gesture.dy/Math.max(1,e.timeStamp-gesture.t)>.6));
  reset();if(close)sheet.close();
 });
 sheet.addEventListener('touchcancel',reset);
 sheet.addEventListener('close',reset);
 sheet.querySelector('.sheet__grab').addEventListener('click',function(){sheet.close();});
})();
