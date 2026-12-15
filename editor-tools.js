(function(){
 function sync(){var on=false;try{on=localStorage.getItem('f90-editor-tools')==='1';}catch(_){}document.documentElement.classList.toggle('editor-mode',on);}
 sync();window.addEventListener('storage',sync);window.addEventListener('focus',sync);
})();
