/* FSRS-6 记忆模型。默认参数是一万名 Anki 用户各自拟合值的中位数（见 tools/wang.py）。日子以天计。 */
(function(){
  'use strict';
  var W=[0.2613,1.0675,3.1593,13.6266,6.4459,0.7475,3.0367,0.0118,1.8026,0.17,0.7756,1.4916,0.0545,0.3123,1.6759,0.4348,1.9283,0.5425,0.0912,0.0658,0.159];
  function cl(x,a,b){return x<a?a:x>b?b:x}
  function make(w){
    w=w||W; var F=Math.pow(.9,-1/w[20])-1;
    function R(t,S){return Math.pow(1+F*Math.max(0,t)/S,-w[20])}
    function D0(g){return cl(w[4]-Math.exp(w[5]*(g-1))+1,1,10)}
    function first(g){return {S:Math.max(.01,w[g-1]),D:D0(g)}}
    // m：{S,D}；t：离上次几天；g：1 忘了 2 吃力 3 想起来 4 很轻松
    function next(m,t,g){
      var r=R(t,m.S),S,D=m.D; 
      if(t<.5){ var inc=Math.exp(w[17]*(g-3+w[18]))*Math.pow(m.S,-w[19]); if(g>=3) inc=Math.max(1,inc); S=m.S*inc }
      else if(g===1){ S=w[11]*Math.pow(D,-w[12])*(Math.pow(m.S+1,w[13])-1)*Math.exp(w[14]*(1-r)); S=Math.min(S,m.S/Math.exp(w[17]*w[18])) }
      else S=m.S*(1+Math.exp(w[8])*(11-D)*Math.pow(m.S,-w[9])*(Math.exp(w[10]*(1-r))-1)*(g===2?w[15]:1)*(g===4?w[16]:1));
      var d=D-w[6]*(g-3)*(10-D)/9; d=w[7]*D0(4)+(1-w[7])*d;
      return {S:cl(S,.01,36500),D:cl(d,1,10)};
    }
    function gap(S,q){return S/F*(Math.pow(q,-1/w[20])-1)}
    return {R:R,first:first,next:next,gap:gap,w:w};
  }
  window.FSRS={W:W,make:make};
})();
