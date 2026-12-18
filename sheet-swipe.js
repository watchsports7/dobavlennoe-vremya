(function(){
 var sheet=document.getElementById('sheet'),inner=sheet&&sheet.querySelector('.sheet__inner');
 if(!inner)return;
 var gesture=null,recovery=null;
 var touchLayout=matchMedia('(max-width: 640px), (hover: none) and (pointer: coarse)');
 var reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function reset(animate){
  var distance=gesture&&gesture.drag?gesture.dy:0;
  gesture=null;if(recovery){recovery.cancel();recovery=null;}
  sheet.style.transform='';sheet.classList.remove('is-dragging');
  if(animate&&distance>0&&sheet.open&&!reduced.matches&&sheet.animate)recovery=sheet.animate([{transform:'translateY('+distance+'px)'},{transform:'translateY(0)'}],{duration:180,easing:'cubic-bezier(.2,.8,.2,1)'});
 }
 function selected(){var selection=window.getSelection&&window.getSelection();return selection&&!selection.isCollapsed;}
 sheet.addEventListener('touchstart',function(e){
  reset();
  if(!sheet.open||!touchLayout.matches||e.touches.length!==1||selected())return;
  var handle=e.target.closest('.sheet__grab');
  if(!handle&&e.target.closest('a,button,input,textarea,select,video,audio,[contenteditable]'))return;
  gesture={x:e.touches[0].clientX,y:e.touches[0].clientY,t:e.timeStamp,dy:0,drag:false,handle:!!handle,scrolling:!handle&&inner.scrollTop>2};
 },{passive:true});
 sheet.addEventListener('touchmove',function(e){
  if(!gesture)return;
  if(e.touches.length!==1||selected()){reset(true);return;}
  // While reading, a downward swipe scrolls the article back towards its start.
  // A further pull can dismiss it only once the scroll has reached the top.
  if(gesture.scrolling){
   gesture.x=e.touches[0].clientX;gesture.y=e.touches[0].clientY;gesture.t=e.timeStamp;
   if(inner.scrollTop<=2)gesture.scrolling=false;
   return;
  }
  var dy=e.touches[0].clientY-gesture.y,dx=e.touches[0].clientX-gesture.x;
  if(!gesture.drag){
   if(dy< -8||Math.abs(dx)>Math.max(12,Math.abs(dy))){reset();return;}
   if(dy<10)return;
   if(!gesture.handle&&inner.scrollTop>2){reset();return;}
   // Do not fight a native scroll gesture that the browser has already claimed.
   if(!e.cancelable){reset();return;}
   gesture.drag=true;gesture.t=e.timeStamp;sheet.classList.add('is-dragging');
  }
  if(e.cancelable)e.preventDefault();else{reset(true);return;}
  gesture.dy=Math.max(0,dy);sheet.style.transform='translateY('+Math.min(gesture.dy,innerHeight)+'px)';
 },{passive:false});
 sheet.addEventListener('touchend',function(e){
  if(!gesture)return;
  var threshold=Math.max(72,Math.min(110,sheet.getBoundingClientRect().height*.14));
  var close=gesture.drag&&(gesture.dy>=threshold||(gesture.dy>=40&&gesture.dy/Math.max(1,e.timeStamp-gesture.t)>.55));
  reset(!close);if(close)sheet.close();
 });
 sheet.addEventListener('touchcancel',function(){reset(true);});
 sheet.addEventListener('close',function(){reset();});
 window.addEventListener('resize',function(){reset();});
 var handle=sheet.querySelector('.sheet__grab');
 if(handle)handle.addEventListener('click',function(){sheet.close();});
})();
