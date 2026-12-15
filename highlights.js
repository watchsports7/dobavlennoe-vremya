(function(root){
 function active(a,now){return a.featured===true&&Number.isFinite(Date.parse(a.featuredUntil))&&Date.parse(a.featuredUntil)>(now===undefined?Date.now():now);}
 root.F90Highlights={active:active};
})(globalThis);
