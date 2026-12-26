(function(){
'use strict';
var Q=YE,C=Q.C,Z=window.SHENGZI,T=Q.el('tai'),KEY='jiaoyuxue-renzi',st=null,timer=0,ge=null;
try{st=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){st=null}
if(st&&(!st.x||st.x.some(function(a){return !Z[a[0]]})))st=null;
function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function hours(){return (Date.now()-st.t)/36e5}
function home(){
  clearTimeout(timer);
  if(st&&hours()>=10&&!st.b){T.innerHTML='<p class="da">'+(hours()<36?'隔了一夜':'过了 '+Math.round(hours()/24)+' 天')+'。上回那十二个字，再考一次？不看答案，直接考。</p><div class="an"><button class="niu shi" id="g2">再考一次</button><button class="niu" id="g1">换一批，重新开始</button></div>';Q.el('g2').onclick=function(){test(1)};Q.el('g1').onclick=begin;return}
  if(st){result();return}
  T.innerHTML='<p class="da">字会一个一个自己出来，不用点。每个字记它的意思就行，读音顺便看看。</p><div class="an"><button class="niu shi" id="g1">开始</button></div>';Q.el('g1').onclick=begin;
}
function begin(){var p=shuf(Z.map(function(_,i){return i})).slice(0,12);st=null;var x=shuf(p.map(function(i,k){return [i,k<6?1:0,0,0]}));// [字, 1 考自己 0 再看, 今天对否, 隔天对否]
  st={x:x,t:Date.now(),p:null};run(shuf(x).map(function(a){return [a,'xue']}),'先认一遍',function(){rest('再来两轮。有的字直接给你看；有的只给字，你先在心里说出意思，答案过一会儿才出来。',function(){
    run(shuf(x).map(function(a){return [a,a[1]?'kao':'kan']}),'第一轮',function(){run(shuf(x).map(function(a){return [a,a[1]?'kao':'kan']}),'第二轮',guess)})})})}
function rest(s,f){T.innerHTML='<p class="da">'+s+'</p><div class="an"><button class="niu shi" id="go">好</button></div>';Q.el('go').onclick=f}
function run(L,name,done){var i=0;(function next(){if(i>=L.length){done();return}var a=L[i][0],k=L[i][1],z=Z[a[0]];
  T.innerHTML='<p class="xiao">'+name+'　'+(i+1)+' / '+L.length+(k==='kao'?'　先想，再看':k==='kan'?'　再看一遍':'')+'</p><div class="py"></div><canvas></canvas><p class="yi"></p><div class="tiao"><i></i></div>';
  var py=T.querySelector('.py'),yi=T.querySelector('.yi'),show=function(){py.textContent=z[1];yi.textContent=z[2]};ge=new Bihua.Ge(T.querySelector('canvas'));ge.set(z[0],k==='xue');
  if(k!=='kao')show();else{yi.textContent='……';timer=setTimeout(show,3500)}
  var b=T.querySelector('.tiao i');b.style.transition='width 6s linear';requestAnimationFrame(function(){requestAnimationFrame(function(){b.style.width='100%'})});
  i++;setTimeout(next,6000)})()}
function guess(){var v=[3,3];T.innerHTML='<p class="da">考之前猜一猜：两边各六个字，过一会儿你能记得几个？</p><div class="yu"><label>多看两遍的<b id="v0">3</b><input type="range" min="0" max="6" value="3" id="r0"></label><label>考自己两遍的<b id="v1">3</b><input type="range" min="0" max="6" value="3" id="r1"></label></div><div class="an"><button class="niu shi" id="go">猜好了</button></div>';
  [0,1].forEach(function(k){Q.el('r'+k).oninput=function(){v[k]=+this.value;Q.el('v'+k).textContent=v[k]}});Q.el('go').onclick=function(){st.p=v;sums()}}
function sums(){ // 做四十五秒口算，把刚才的字从嘴边赶走
  var end=Date.now()+45000,n=0,ok=0;(function q(){if(Date.now()>=end){rest('口算 '+n+' 道，对了 '+ok+' 道。现在考那十二个字。',function(){test(0)});return}
    var a=12+Math.floor(Math.random()*77),b=3+Math.floor(Math.random()*16),m=Math.random()<.5&&a>b+10,s=m?a-b:a+b,o=shuf([s,s+(Math.random()<.5?10:-10),s+(Math.random()<.5?1:-1)]);
    T.innerHTML='<p class="xiao">先做一会儿口算，把字从嘴边赶走。还有 <span id="se"></span> 秒</p><div class="suan">'+a+(m?' − ':' + ')+b+'</div><div class="an">'+o.map(function(v){return '<button class="niu">'+v+'</button>'}).join('')+'</div>';
    var tk=setInterval(function(){var e=Q.el('se');if(!e){clearInterval(tk);return}var l=Math.ceil((end-Date.now())/1000);e.textContent=Math.max(0,l);if(l<=0){clearInterval(tk);q()}},200);
    T.querySelectorAll('.an button').forEach(function(B){B.onclick=function(){clearInterval(tk);n++;if(+B.textContent===s)ok++;q()}})})()}
function test(k){var L=shuf(st.x),i=0,O=shuf(st.x.map(function(a){return a[0]}));(function next(){if(i>=L.length){if(k)st.b=Date.now();else st.t=Date.now();save();result();return}var a=L[i],z=Z[a[0]];
  T.innerHTML='<p class="xiao">'+(i+1)+' / 12　它是什么意思？</p><canvas style="width:130px;height:130px"></canvas><div class="xuan">'+O.map(function(j){return '<button data-j="'+j+'">'+Z[j][2]+'</button>'}).join('')+'</div><div class="an" style="margin-top:12px"><button class="niu" data-j="-1">想不起来</button></div>';
  ge=new Bihua.Ge(T.querySelector('canvas'));ge.set(z[0],false);T.querySelectorAll('[data-j]').forEach(function(b){b.onclick=function(){a[2+k]=+b.dataset.j===a[0]?1:0;i++;next()}})})()}
function result(){var k=st.b?3:2,A=[[],[]];st.x.forEach(function(a){A[a[1]].push(a)});var s=[0,1].map(function(c){return A[c].reduce(function(t,a){return t+a[k]},0)}),d=s[1]-s[0];
  T.innerHTML='<p class="da">'+(d>1?'考自己的那一半，记得多。':d<-1?'多看的那一半，记得多。':d?'差一个，算打平。':'打平。')+(st.b?'这是隔天的成绩，算数的就是它。':'不过这是今天的成绩。明天再来一次，才见分晓。')+'</p><div class="liang">'+[1,0].map(function(c){return '<div><b>'+(c?'考自己两遍':'多看两遍')+'　'+s[c]+' / 6</b><small>'+(st.p?'你猜 '+st.p[c]+' 个':'')+(st.b?'，当天 '+A[c].reduce(function(t,a){return t+a[2]},0)+' 个':'')+'</small></div><div class="zi6">'+A[c].map(function(a){return '<canvas data-c="'+a[0]+'" data-r="'+a[k]+'" title="'+Z[a[0]][1]+'　'+Z[a[0]][2]+'"></canvas>'}).join('')+'</div>'}).join('')+'</div><p class="xiao">画了红圈的是答对的。'+(st.b?'':hours()<10?'十个钟头以后回到这一页，会让你再考一次。':'')+'</p><div class="an"><button class="niu" id="g1">换一批，再做一回</button></div>';
  T.querySelectorAll('.zi6 canvas').forEach(function(c){var g=new Bihua.Ge(c),r=+c.dataset.r;g.o.color=r?C.mo:'#b9c4be';g.set(Z[+c.dataset.c][0],false);if(r){var x=c.getContext('2d'),w=c.clientWidth;x.strokeStyle=C.hong;x.lineWidth=2;x.beginPath();x.ellipse(w/2,w/2,w*.44,w*.42,-.3,0,6.5);x.stroke()}});Q.el('g1').onclick=begin}
// ---- 前人的结果 ----
function rk(){var o=Q.cv(Q.el('rk'),innerWidth<700?290:330),g=o.g,X=[.12,.5,.86].map(function(v){return 50+v*(o.w-80)}),y=Q.lin(.3,.9,o.h-44,24),R=[.81,.54,.42],K=[.75,.68,.56];[.3,.4,.5,.6,.7,.8,.9].forEach(function(v){Q.line(g,46,y(v),o.w-16,y(v),v>.3?C.xian:C.lv,v>.3?1:1.5);Q.txt(g,Math.round(v*100)+'%',38,y(v)+4,{a:'right',s:12.5,c:C.qian})});['五分钟后','两天后','一星期后'].forEach(function(t,i){Q.txt(g,t,X[i],o.h-20,{a:'center',s:14})});
  [[R,C.ge,'再读一遍'],[K,C.hong,'考自己一遍']].forEach(function(s,j){g.strokeStyle=s[1];g.lineWidth=3;g.beginPath();s[0].forEach(function(v,i){i?g.lineTo(X[i],y(v)):g.moveTo(X[i],y(v))});g.stroke();s[0].forEach(function(v,i){Q.dot(g,X[i],y(v),6,s[1],'#fff',2);var up=(i===0)!==(j===1);Q.txt(g,Math.round(v*100)+'%',X[i],y(v)+(up?-13:23),{a:'center',s:14,w:500,c:j?C.hong:C.lv2})});Q.txt(g,s[2],(X[1]+X[2])/2+(j?18:-18),y((s[0][1]+s[0][2])/2)+(j?-13:25),{a:'center',s:15,w:500,c:j?C.hong:C.lv2})})}
function bin(n,p,k){var c=1;for(var i=0;i<k;i++)c=c*(n-i)/(i+1);return c*Math.pow(p,k)*Math.pow(1-p,n-k)}
var w=0,t=0;for(var a=0;a<=6;a++)for(var b=0;b<=6;b++){var q=bin(6,.56,a)*bin(6,.42,b);if(a>b)w+=q;if(a===b)t+=q}
Q.el('lv').textContent='就算考自己真的像上面那样有用，56% 比 42%，一个人六个字对六个字，也只有 '+Q.pct(w)+' 的机会看得出来，'+Q.pct(t)+' 打平，还有 '+Q.pct(1-w-t)+' 会反过来。所以做实验要很多人，也所以别拿一次小测验去判断一种教法。';
home();Q.onsize(rk);
document.addEventListener('visibilitychange',function(){if(!document.hidden&&st&&st.t&&!st.b&&hours()>=10&&T.querySelector('.liang'))home()});
})();
