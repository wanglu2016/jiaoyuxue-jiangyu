(function(){
'use strict';
var Q=YE,C=Q.C,D=window.WANG,S=Q.b64(D.S,Uint16Array),d=Q.b64(D.d,Uint16Array),n=S.length,s0=new Float64Array(n),dc=new Float64Array(n);
for(var i=0;i<n;i++){s0[i]=Math.pow(10,S[i]/65535*6-3);dc[i]=d[i]/65535}
function ret(i,t){var f=Math.pow(.9,-1/dc[i])-1;return Math.pow(1+f*t/s0[i],-dc[i])}
// ---- 一万条 ----
var c=Q.el('qu'),bg=null,T=30,tp=Q.tip(c.parentNode),job=0,geo;
var EB=[[20/1440,.582],[63/1440,.442],[525/1440,.358],[1,.337],[2,.278],[6,.254],[31,.211]];
function med(t){return ret(n>>1,t)}
function frame(o){var g=o.g,x=geo.x,y=geo.y;[0,.25,.5,.75,1].forEach(function(v){Q.line(g,geo.l,y(v),geo.r,y(v),v?C.xian:C.lv,v?1:1.5);Q.txt(g,v*100+'%',geo.l-8,y(v)+4,{a:'right',s:12.5,c:C.qian})});
  (T===30?(innerWidth<700?[0,7,14,21,30]:[0,2,7,14,21,30]):[0,30,90,180,270,365]).forEach(function(t){Q.line(g,x(t),y(0),x(t),y(0)+5,C.lv,1.5);Q.txt(g,t?(t===365?'一年':t===30?'一个月':t+'天'):'记住了',x(t),y(0)+20,{a:t===0?'left':t===T?'right':'center',s:12.5,c:C.qian})})}
function over(g){var x=geo.x,y=geo.y;g.strokeStyle=C.mo;g.lineWidth=3;g.beginPath();for(var k=0;k<=160;k++){var t=T*Math.pow(k/160,2);k?g.lineTo(x(t),y(med(t))):g.moveTo(x(t),y(1))}g.stroke();
  EB.forEach(function(e){if(e[0]<=T)Q.dot(g,x(e[0]),y(e[1]),5,C.hong,'#fff',1.5)});
  Q.txt(g,'正中间那个人',x(T*.62),y(med(T*.62))-12,{s:14,w:500});Q.txt(g,'艾宾浩斯，1885',x(T===30?6:31)+10,y(T===30?.254:.211)+19,{s:14,c:C.hong,w:500})}
function draw(){
  cancelAnimationFrame(job);var o=Q.cv(c,innerWidth<700?360:480);geo={l:46,r:o.w-16,t:16,b:o.h-34};geo.x=Q.lin(0,T,geo.l,geo.r);geo.y=Q.lin(0,1,geo.b,geo.t);var g=o.g;frame(o);
  // 打乱次序画，每条很淡，叠出浓淡
  var ord=[],r=Q.rng(5);for(var i=0;i<n;i++)ord.push(i);for(i=n-1;i>0;i--){var j=Math.floor(r()*(i+1)),t=ord[i];ord[i]=ord[j];ord[j]=t}
  var K=T===30?30:46,k=0,ts=[];for(i=0;i<=K;i++)ts.push(T*Math.pow(i/K,2));
  function batch(m){g.strokeStyle='rgba(29,116,83,.022)';g.lineWidth=1;for(var e=Math.min(n,k+m);k<e;k++){var p=ord[k],f=Math.pow(.9,-1/dc[p])-1;g.beginPath();g.moveTo(geo.x(0),geo.y(1));for(var q=1;q<=K;q++)g.lineTo(geo.x(ts[q]),geo.y(Math.pow(1+f*ts[q]/s0[p],-dc[p])));g.stroke()}}
  function done(){frame(o);over(g);bg=document.createElement('canvas');bg.width=c.width;bg.height=c.height;bg.getContext('2d').drawImage(c,0,0)}
  bg=null;if(Q.still){batch(n);done()}else(function f(){batch(420);if(k<n)job=requestAnimationFrame(f);else done()})();
  var q=function(f){return Q.pct(ret(Math.floor(n*f),30))};
  Q.el('cha').innerHTML='把一万人按记性排成一队。过三十天，排在后面第一千位的，还想得起 '+q(.1)+'；正中间的，'+q(.5)+'；排在前面第一千位的，'+q(.9)+'。全班用同一张复习表，对两头的人都不合适。';
}
c.addEventListener('pointermove',function(e){if(!bg)return;var p=Q.pos(c,e),t=Math.max(T/200,geo.x.inv(p[0])),v=geo.y.inv(p[1]);if(t>T||v<0||v>1){leave();return}
  var a=0,b=n-1;var best=0,bd=9;for(var i=0;i<n;i+=3){var z=Math.abs(ret(i,t)-v);if(z<bd){bd=z;best=i}}
  var g=c.getContext('2d');g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(bg,0,0);g.restore();g.strokeStyle=C.hong;g.lineWidth=2.5;g.beginPath();for(var k=0;k<=120;k++){var u=T*Math.pow(k/120,2);k?g.lineTo(geo.x(u),geo.y(ret(best,u))):g.moveTo(geo.x(u),geo.y(1))}g.stroke();
  tp.show(p[0],geo.y(ret(best,t)),'从忘得快的数起，第 '+Q.num(best+1)+' 个<br>过 '+(t<1?'不到一':Math.round(t))+' 天，还记得 '+Q.pct(ret(best,t)))});
function leave(){tp.hide();if(bg){var g=c.getContext('2d');g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(bg,0,0);g.restore()}}
c.addEventListener('pointerleave',leave);
document.querySelectorAll('#chi1 .niu').forEach(function(b){b.onclick=function(){T=+b.dataset.t;document.querySelectorAll('#chi1 .niu').forEach(function(o){o.setAttribute('aria-pressed',o===b)});draw()}});
// ---- 排复习 ----
var P=Q.el('pai'),KT=30,KN=3,F=FSRS.make(D.rep['中']),plan=[],drag=-1,pg,cols={tu:'考前突击',jun:'平均隔开',kuan:'越隔越远',hao:'机器找的'};
function run(pl){ // 返回各段：[开始日, 分支[{p,S,D}]]
  var b=[Object.assign({p:1},F.first(3))],seg=[[0,b]],last=0;pl.slice().sort(function(a,b){return a-b}).forEach(function(t){var gap=t-last,nb=[];b.forEach(function(m){var r=gap>0?F.R(gap,m.S):1,u=F.next(m,gap,3),v=F.next(m,gap,1);nb.push({p:m.p*r,S:u.S,D:u.D});if(r<1)nb.push({p:m.p*(1-r),S:v.S,D:v.D})});b=nb;last=t;seg.push([t,b])});return seg}
function val(seg,t){var s=seg[0];for(var i=0;i<seg.length;i++)if(seg[i][0]<=t)s=seg[i];return s[1].reduce(function(a,m){return a+m.p*F.R(t-s[0],m.S)},0)}
function preset(k){var a=[],i;if(k==='tu')for(i=0;i<KN;i++)a.unshift(KT-1-i);if(k==='jun')for(i=1;i<=KN;i++)a.push(Math.round(KT*i/(KN+1)));if(k==='kuan'){var q=Math.pow(KT*.62,1/KN);for(i=1;i<=KN;i++)a.push(Math.max(i,Math.round(Math.pow(q,i))))}
  if(k==='hao'){var best=null,bv=-1,st=[preset('jun'),preset('kuan'),preset('tu')],score=function(p){var s=run(p);return val(s,KT)+val(s,KT+90)};st.forEach(function(p){var v=score(p),ch=true;while(ch){ch=false;for(var j=0;j<KN;j++)[-14,-7,-3,-1,1,3,7,14].forEach(function(e){var q=p.slice();q[j]=Math.max(1,Math.min(KT-1,q[j]+e));if(new Set(q).size<KN&&KT-1>=KN)return;var w=score(q);if(w>v+1e-6){v=w;p=q;ch=true}})}if(v>bv){bv=v;best=p}});a=best}
  return a.sort(function(x,y){return x-y})}
function drawP(){
  var o=Q.cv(P,innerWidth<700?300:340),g=o.g,E=KT+Math.max(7,Math.round(KT)),l=46,r=o.w-16,t=24,b=o.h-46;pg={x:Q.lin(0,E,l,r),y:Q.lin(0,1,b,t),l:l,r:r,b:b,t:t,E:E};var x=pg.x,y=pg.y;
  g.fillStyle='#f1f7f3';g.fillRect(x(KT),t,r-x(KT),b-t);[0,.25,.5,.75,1].forEach(function(v){Q.line(g,l,y(v),r,y(v),v?C.xian:C.lv,v?1:1.5);Q.txt(g,v*100+'%',l-8,y(v)+4,{a:'right',s:12.5,c:C.qian})});
  var s=run(plan),no=run([]);g.lineWidth=1.5;g.strokeStyle=C.ge2;g.beginPath();for(var i=0;i<=200;i++){var u=E*i/200;i?g.lineTo(x(u),y(val(no,u))):g.moveTo(x(u),y(1))}g.stroke();Q.txt(g,'不复习',x(E*.985),y(val(no,E*.985))+18,{a:'right',s:13,c:C.lv});
  g.strokeStyle=C.mo;g.lineWidth=2.8;g.beginPath();s.forEach(function(q,k){var a=q[0],e=k+1<s.length?s[k+1][0]:E;for(var j=0;j<=40;j++){var u=a+(e-a)*Math.pow(j/40,1.7),v=q[1].reduce(function(z,m){return z+m.p*F.R(u-a,m.S)},0);j||k?g.lineTo(x(u),y(v)):g.moveTo(x(u),y(v));if(!j&&k)g.lineTo(x(u),y(v))}});g.stroke();
  Q.line(g,x(KT),t-8,x(KT),b,C.lv,2);Q.txt(g,'考试',x(KT)+8,b-10,{s:15,w:500,c:C.lv2,hc:'#f1f7f3'});var v=val(s,KT);Q.dot(g,x(KT),y(v),6,C.hong,'#fff',2);Q.txt(g,Q.pct(v),x(KT)+11,y(v)+(v>.86?27:-12),{hc:'#f1f7f3',s:20,w:500,c:C.hong});
  plan.forEach(function(p,i){Q.line(g,x(p),b,x(p),t+8,drag===i?C.hong:C.miao,drag===i?2:1.5,[4,4]);g.fillStyle=C.hong;g.beginPath();g.moveTo(x(p),b-2);g.lineTo(x(p)-8,b+13);g.lineTo(x(p)+8,b+13);g.fill();if(!(KN>2&&i&&i<KN-1&&x(plan[i+1])-x(plan[i-1])<70))Q.txt(g,'第'+p+'天',x(p),b+29+(i&&x(plan[i])-x(plan[i-1])<48?(i%2?13:0):0),{a:'center',s:12.5,c:C.hong})});
  Q.txt(g,'学会',x(0),b+16,{s:12.5,c:C.qian});P.setAttribute('aria-label','复习排在第'+plan.join('、')+'天，考试那天记得'+Q.pct(v));table();
}
function table(){var rows=['tu','jun','kuan','hao'].map(function(k){return [cols[k],preset(k)]});rows.unshift(['你排的',plan]);
  Q.el('bi').innerHTML='<tr><th>排法</th><th>复习的日子</th><th>考试那天</th><th>再过一个月</th><th>再过一年</th></tr>'+rows.map(function(r,i){var s=run(r[1]);return '<tr'+(i?'':' style="font-weight:500"')+'><td>'+r[0]+'</td><td>第 '+r[1].join('、')+' 天</td><td>'+Q.pct(val(s,KT))+'</td><td>'+Q.pct(val(s,KT+30))+'</td><td>'+Q.pct(val(s,KT+365))+'</td></tr>'}).join('')}
function near(e){var p=Q.pos(P,e),b=-1,bd=26;plan.forEach(function(d,i){var z=Math.abs(pg.x(d)-p[0]);if(z<bd){bd=z;b=i}});return b}
P.addEventListener('pointerdown',function(e){drag=near(e);if(drag>=0){P.setPointerCapture(e.pointerId);drawP()}});
P.addEventListener('pointermove',function(e){if(drag<0){P.style.cursor=near(e)>=0?'ew-resize':'';return}var t=Math.max(1,Math.min(KT-1,Math.round(pg.x.inv(Q.pos(P,e)[0]))));if(plan.indexOf(t)<0){plan[drag]=t;drawP()}});
['pointerup','pointercancel'].forEach(function(n){P.addEventListener(n,function(){if(drag>=0){drag=-1;plan.sort(function(a,b){return a-b});drawP()}})});
document.querySelectorAll('[data-p]').forEach(function(b){b.onclick=function(){plan=preset(b.dataset.p);drawP()}});
['kt','kn','kw'].forEach(function(i){Q.el(i).onchange=function(){KT=+Q.el('kt').value;KN=Math.min(+Q.el('kn').value,KT-1);F=FSRS.make(D.rep[Q.el('kw').value]);plan=preset('tu');drawP()}});
// ---- 第二遍 ----
var G=Q.el('ge'),RI=[7,14,21,35,70,120,180,350,700],RN=['一星期','两星期','三星期','五星期','十星期','四个月','半年','一年','两年'],M=FSRS.make(D.rep['中']);
function two(g,T){var m=M.first(3),r=M.R(g,m.S),u=M.next(m,g,3),v=M.next(m,g,1);return r*M.R(T,u.S)+(1-r)*M.R(T,v.S)}
function drawG(){var k=+Q.el('ri').value,T=RI[k],o=Q.cv(G,innerWidth<700?280:320),g=o.g,l=46,r=o.w-20,t=28,b=o.h-42,X=Math.log,x=function(d){return l+(X(d)-X(1))/(X(700)-X(1))*(r-l)},pts=[];for(var i=0;i<=240;i++){var d=Math.exp(X(700)*i/240);pts.push([d,two(d,T)])}
  var mx=pts.reduce(function(a,p){return p[1]>a[1]?p:a}),lo=Math.min(two(1,T),two(700,T),mx[1]-.1),y=Q.lin(Math.max(0,Math.floor(lo*20-1)/20),Math.min(1,Math.ceil(mx[1]*20+.6)/20),b,t);
  for(var v=0;v<=1.001;v+=.05){var q=y(v);if(q<=b+1&&q>=t-1){Q.line(g,l,q,r,q,C.xian);Q.txt(g,Math.round(v*100)+'%',l-8,q+4,{a:'right',s:12.5,c:C.qian})}}Q.line(g,l,b,r,b,C.lv,1.5);
  [1,2,4,7,14,30,60,120,240,500].forEach(function(d){Q.line(g,x(d),b,x(d),b+5,C.lv,1.5);Q.txt(g,d+'天',x(d),b+20,{a:'center',s:12.5,c:C.qian})});Q.txt(g,'两遍之间隔几天',r,b+37,{a:'right',s:12.5,c:C.qian});
  g.strokeStyle=C.mo;g.lineWidth=2.8;g.beginPath();pts.forEach(function(p,i){i?g.lineTo(x(p[0]),y(p[1])):g.moveTo(x(p[0]),y(p[1]))});g.stroke();Q.line(g,x(mx[0]),y(mx[1]),x(mx[0]),b,C.hong,1.5,[4,4]);Q.dot(g,x(mx[0]),y(mx[1]),6,C.hong,'#fff',2);Q.txt(g,'隔 '+Math.round(mx[0])+' 天，'+Q.pct(mx[1]),x(mx[0]),y(mx[1])-13,{a:x(mx[0])>r-90?'right':'center',s:15,w:500,c:C.hong});
  Q.el('rit').textContent=RN[k];Q.el('gep').textContent='第二天就看第二遍，再等'+RN[k]+'，记得 '+Q.pct(two(1,T))+'；隔 '+Math.round(mx[0])+' 天看，记得 '+Q.pct(mx[1])+'。同样是两遍。'}
Q.el('ri').oninput=drawG;
function all(){draw();drawP();drawG()}
plan=preset('tu');Q.onsize(all);
})();
