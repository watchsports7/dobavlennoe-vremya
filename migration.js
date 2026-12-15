(function(){
 var old='/dobavlennoe-vremya/';
 if(location.hostname==='watchsports7.github.io'&&location.pathname.indexOf(old)===0){
  location.replace('https://90plus.ru/'+location.pathname.slice(old.length)+location.search+location.hash);
 }
})();
