(function(root){
  function words(s){return String(s||'').toLowerCase().replace(/ё/g,'е').match(/[а-яa-z0-9]+/g)||[];}
  function details(a){
    var summary=words(a.lede).join(' '),title=words(a.title).join(' ');
    return (a.body||[]).filter(function(p){
      var text=words(p).join(' ');
      return text&&text!==summary&&text!==title;
    });
  }
  function time(a){
    var count=words([a.title,a.lede].concat(details(a)).join(' ')).length;
    var seconds=Math.max(10,Math.ceil(count/200*60/5)*5);
    return seconds<60?seconds+' сек':Math.ceil(seconds/60)+' мин';
  }
  root.F90Reading={details:details,time:time};
})(globalThis);
