(function(){
 'use strict';
 // After refreshing a pushed article URL, the browser now holds static article HTML.
 // A same-document Back entry must load the HTML that belongs to its restored path.
 var loadedPath=location.pathname;
 window.addEventListener('popstate',function(){if(location.pathname!==loadedPath)location.reload();});
})();
