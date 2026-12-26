(function(){
'use strict';
var Q=YE,C=Q.C,D=window.BAN,GN={k:'幼儿园','1':'一年级','2':'二年级','3':'三年级'},gi=0,R=Q.rng(11),lab=null,hist=[],cur=null;
Q.el('nj').innerHTML=D.g.map(function(g,i){return '<button class="niu" data-i="'+i+'" aria-pressed="'+(!i)+'">'+GN[g.g]+'</button>'}).join('');
Q.el('nj').onclick=function(e){var b=e.target.closest('button');if(!b)return;gi=+b.dataset.i;this.querySelectorAll('button').forEach(function(o){o.setAttribute('aria-pressed',o===b)});load();all()};
var P;
function load(){var g=D.g[gi],ix=[];g.t.split('').forEach(function(t,i){if(t!=='2')ix.push(i)});P={y:ix.map(function(i){return g.y[i]}),x:ix.map(function(i){return g.t[i]==='0'?1:0}),s:ix.map(function(i){return g.s[i]})};
  var by={};P.s.forEach(function(s,i){(by[s]=by[s]||[]).push(i)});P.by=Object.keys(by).map(function(k){return by[k]}).filter(function(a){var n=a.reduce(function(t,i){return t+P.x[i]},0);return n>0&&n<a.length});P.d=new Float64Array(P.y.length);P.den=0;
  P.by.forEach(function(a){var m=a.reduce(function(t,i){return t+P.y[i]},0)/a.length,n=a.reduce(function(t,i){return t+P.x[i]},0);a.forEach(function(i){P.d[i]=P.y[i]-m});P.den+=n*(a.length-n)/a.length});
  lab=P.x.slice();hist=[];cur=null;P.real=stat(P.x);Q.el('cs').textContent='';Q.el('rs').textContent='小班 '+Q.num(g.cnt[0])+' 人，普通班 '+Q.num(g.cnt[1])+' 人'}
function stat(x){var t=0;P.by.forEach(function(a){for(var k=0;k<a.length;k++)if(x[a[k]])t+=P.d[a[k]]});return t/P.den}
function redraw(){var x=P.x.slice();P.by.forEach(function(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(R()*(i+1)),t=x[a[i]];x[a[i]]=x[a[j]];x[a[j]]=t}});return x}
function mean(x,v){var s=0,n=0;for(var i=0;i<x.length;i++)if(x[i]===v){s+=P.y[i];n++}return s/n}
function dian(){
  var phone=innerWidth<700,H=phone?420:500,o=Q.cv(Q.el('dian'),H),g=o.g,l=14,r=o.w-14,s=P.y.slice().sort(function(a,b){return a-b}),lo=s[Math.floor(s.length*.002)],hi=s[Math.floor(s.length*.998)],x=Q.lin(lo,hi,l+6,r-6),bw=phone?4.2:5.6,nb=Math.floor((r-l)/bw),mid=H*.5-6,real=cur===null;
  [1,0].forEach(function(v){var B=[],n=0,base=v?mid-14:H-34;for(var i=0;i<P.y.length;i++)if(lab[i]===v){n++;var b=Math.max(0,Math.min(nb-1,Math.round((x(P.y[i])-l)/bw)));B[b]=(B[b]||0)+1}
    var mx=Math.max.apply(null,B.filter(Boolean)),dy=Math.min(bw,(mid-58)/mx*(1)),rr=Math.max(1,Math.min(bw,dy)*.43);g.fillStyle=v?C.lv:C.mo;g.globalAlpha=real?.82:.45;B.forEach(function(c,b){for(var k=0;k<c;k++){g.beginPath();g.arc(l+b*bw,base-k*dy-rr,rr,0,7);g.fill()}});g.globalAlpha=1;Q.line(g,l,base+1,r,base+1,v?C.lv:C.mo,1.5);
    var m=mean(lab,v);Q.line(g,x(m),base+8,x(m),v?22:mid+24,C.hong,2);Q.txt(g,(v?'小班':'普通班'),l+2,v?36:mid+36,{s:19,w:500,kai:true,c:v?C.lv2:C.mo});Q.txt(g,'平均 '+m.toFixed(1),x(m)+7,v?34:mid+36,{s:14.5,w:500,c:C.hong})});
  (phone?[800,900,1000,1100,1200,1300]:[800,850,900,950,1000,1050,1100,1150,1200,1250,1300,1350]).forEach(function(t){if(t>lo+10&&t<hi-10)Q.txt(g,t+'分',x(t),H-12,{a:'center',s:12.5,c:C.qian})});
  if(!real)Q.txt(g,'重新抽的签',r-2,36,{a:'right',s:14,c:C.hong})}
function qian(){
  var o=Q.cv(Q.el('qian'),innerWidth<700?230:260),g=o.g,l=20,r=o.w-20,b=o.h-38,re=P.real,W=Math.max(12,Math.abs(re)*1.25),x=Q.lin(-W*.55,W,l,r),bw=.5,B={},mx=1;hist.forEach(function(v){var k=Math.round(v/bw);B[k]=(B[k]||0)+1;mx=Math.max(mx,B[k])});var y=Q.lin(0,Math.max(mx,12),b,26);
  Object.keys(B).forEach(function(k){var X=x(k*bw);g.fillStyle=C.ge;g.fillRect(X-(x(bw)-x(0))*.44,y(B[k]),(x(bw)-x(0))*.88,b-y(B[k]))});Q.line(g,l,b,r,b,C.lv,1.5);
  for(var t=Math.ceil(-W*.5/5)*5;t<=W;t+=5){Q.line(g,x(t),b,x(t),b+5,C.lv,1.5);Q.txt(g,(t>0?'+':'')+t+(t?'':' 分'),x(t),b+21,{a:'center',s:12.5,c:C.qian})}
  Q.line(g,x(re),14,x(re),b,C.hong,2.5);Q.txt(g,'真的那次：小班高 '+re.toFixed(1)+' 分',x(re)-8,30,{a:'right',s:15,w:500,c:C.hong});if(!hist.length)Q.txt(g,'光凭手气，会落在这一带？',x(0),b-20,{a:'center',s:14,c:C.qian});
  if(cur!==null&&hist.length<30){Q.dot(g,x(cur),b-6,5,C.mo,'#fff',1.5)}}
function say(){var n=hist.length,m=hist.reduce(function(a,v){return Math.max(a,Math.abs(v))},0),e=hist.filter(function(v){return Math.abs(v)>=P.real}).length;Q.el('cs').textContent=n?'抽了 '+Q.num(n)+' 次，手气最好的一次差 '+m.toFixed(1)+' 分'+(e?'，有 '+e+' 次赶上了真的。':'，没有一次赶上真的。'):''}
Q.el('c1').onclick=function(){lab=redraw();cur=stat(lab);hist.push(cur);dian();qian();say()};
var run=0;Q.el('c2').onclick=function(){if(run)return;var k=0;(function f(){for(var i=0;i<(Q.still?1000:20)&&k<1000;i++,k++){lab=redraw();cur=stat(lab);hist.push(cur)}qian();say();if(k<1000)run=requestAnimationFrame(f);else{run=0;lab=P.x.slice();cur=null;dian();qian()}})()};
Q.el('c0').onclick=function(){lab=P.x.slice();cur=null;dian();qian()};
function shui(){
  var K=Object.keys(D.g[0].sub),ph=innerWidth<700,cols=ph?2:4,rows=4/cols,lh=ph?25:30,H=rows*(K.length*lh+66)+10,o=Q.cv(Q.el('shui'),H),g=o.g,L=ph?96:112;
  D.g.forEach(function(G,i){var c=i%cols,w=(o.w-L-16)/cols,x0=L+c*w+8,y0=Math.floor(i/cols)*(K.length*lh+66)+42,x=Q.lin(-.05,.52,x0,x0+w-20);Q.txt(g,GN[G.g],x0,y0-18,{s:17,w:500,kai:true});[0,.2,.4].forEach(function(t){Q.line(g,x(t),y0-6,x(t),y0+K.length*lh,t?C.xian:C.lv,t?1:1.5);Q.txt(g,t?t:'0',x(t),y0+K.length*lh+16,{a:'center',s:12,c:C.qian})});
    K.forEach(function(k,j){var v=G.sub[k],y=y0+j*lh+lh/2+(Math.floor(j/2)*4-4),col=j%2?C.mo:C.hong;if(!c)Q.txt(g,k,L-6,y+5,{a:'right',s:ph?12:13.5});Q.line(g,x(Math.max(-.05,v[0]-1.96*v[1])),y,x(Math.min(.52,v[0]+1.96*v[1])),y,col,2);Q.dot(g,x(v[0]),y,5,col,'#fff',1.5)})})}
function bi(){
  var ph=innerWidth<700,T=[['小班比普通班',function(G){return G.fe[0]/G.sd},C.hong],['普通班加助手',function(G){return G.aide[0]/G.sd},C.mo],['老师教过三年以上',function(G){return G.exp[0]},C.mo],['不穷比穷的孩子',function(G){return G.lunchgap},C.lv]],lh=62,o=Q.cv(Q.el('bi2'),T.length*lh+56),g=o.g,L=ph?14:170,x=Q.lin(0,.8,L,o.w-26);
  [0,.2,.4,.6,.8].forEach(function(t){Q.line(g,x(t),12,x(t),T.length*lh+16,t?C.xian:C.lv,t?1:1.5);Q.txt(g,t?t+' 个标准差':'0',x(t),T.length*lh+36,{a:t>.7?'right':t?'center':'left',s:12.5,c:C.qian})});
  T.forEach(function(t,j){var y=j*lh+(ph?48:44),v=D.g.map(t[1]);Q.txt(g,t[0],ph?L+4:L-14,ph?y-17:y+5,{a:ph?'left':'right',s:15.5,w:500,c:t[2]});Q.line(g,x(Math.min.apply(null,v)),y,x(Math.max.apply(null,v)),y,t[2],1.5);v.map(function(q,i){return [q,i]}).sort(function(a,b){return a[0]-b[0]}).forEach(function(q,n,A){Q.dot(g,x(q[0]),y,6.5,t[2],'#fff',1.5);var near=n&&x(q[0])-x(A[n-1][0])<26;Q.txt(g,['幼','一','二','三'][q[1]],x(q[0]),y+(near&&n%2?-12:22),{a:'center',s:12.5,c:C.qian})})});
  var f=D.g.map(function(G){return G.fe[0]/G.sd/G.lunchgap});Q.el('bw').textContent='小班的好处是 '+Math.min.apply(null,D.g.map(T[0][1])).toFixed(2)+' 到 '+Math.max.apply(null,D.g.map(T[0][1])).toFixed(2)+' 个标准差，在教育实验里算大的。可是穷孩子和不穷的孩子之间，刚进幼儿园就差了 '+D.g[0].lunchgap.toFixed(2)+'，到一年级是 '+D.g[1].lunchgap.toFixed(2)+'。把班变小，大约抵得上这道沟的三到四成。'}
function all(){dian();qian();shui();bi()}
load();Q.onsize(all);
})();
