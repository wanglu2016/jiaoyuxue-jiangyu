/* 每页共用的导航 */
(function(){
  var P=[['index.html','疆域'],['yiwang.html','遗忘'],['renzi.html','认字'],['xiaoban.html','小班'],['jiajing.html','家境'],['hesuan.html','合算'],['dutu.html','读图']];
  var here=location.pathname.split('/').pop()||'index.html';
  document.querySelectorAll('.dao').forEach(function(n){
    n.setAttribute('aria-label','各页');
    n.innerHTML=P.map(function(p){return '<a href="'+p[0]+'"'+(p[0]===here?' aria-current="page"':'')+'>'+p[1]+'</a>'}).join('');
    var c=n.querySelector('[aria-current]'); if(c&&n.scrollWidth>n.clientWidth) n.scrollLeft=c.offsetLeft-60;
  });
})();
