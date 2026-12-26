/* 疆域图 */
(function(){
'use strict';
var D=window.ZI,Z=D.zi,N=D.nat,W=D.W,H=D.H,BH=window.Bihua,$=function(i){return document.getElementById(i)};
var cv=$('tu'),g=cv.getContext('2d'),DPR=1,SW=0,SH=0,V={x:0,y:0,k:30},Y=2026,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
var IX={},CELL={},sel=null,hov=null,flt=null,mode='kan',ff=0,ke=null,phone=false;
var MN={'双':'站得最稳','圈':'站得住','点':'看情形','问':'还在争','叉':'不成立','空':'不归对错管'};
var MM={'双':'反复验证过，大规模试验或元分析也支持','圈':'有像样的证据，效果或适用面有限','点':'在一些条件下成立，或比当初说的小','问':'证据打架，或根本不够','叉':'推翻了，或查无实据','空':'制度、主张、事件，没有批'};
function rnd(s){return function(){s=(s*16807)%2147483647;return s/2147483647}}
Z.forEach(function(z,i){ z.i=i; IX[z.c]=z; z.m=z.m||[]; z.f=z.f||''; z.sz=z.b?2:1; z.cx=z.x+z.sz/2; z.cy=z.g+z.sz/2; z.kids=[]; for(var a=0;a<z.sz;a++)for(var b=0;b<z.sz;b++)CELL[(z.x+a)+','+(z.g+b)]=z; z.hy=hand(rnd(i*97+13)) });
Z.forEach(function(z){z.f.split('').forEach(function(c){IX[c]&&IX[c].kids.push(z)})});
N.forEach(function(n,i){ n.y0=Math.min.apply(null,Z.filter(function(z){return z.p===i}).map(function(z){return z.y})); n.cells=[]; for(var k=0;k<n.n.length;k++)CELL[n.x+','+(n.y+k)]={cap:i}; });
// 手画的红圈、红叉（单位：一格）
function hand(r){
  function loop(R,off){var p=[],a0=-2.3+r()*.9,n=26,sx=.98+r()*.08,sy=.93+r()*.1,d=(r()-.5)*.05;for(var i=0;i<=n;i++){var t=i/n,a=a0+t*(Math.PI*2+.42),q=R*(1+off*t+Math.sin(a*2+d*40)*.018);p.push([Math.cos(a)*q*sx+d,Math.sin(a)*q*sy])}return p}
  function path(p){var P=new Path2D();P.moveTo(p[0][0],p[0][1]);for(var i=1;i<p.length-1;i++)P.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);return P}
  var x=new Path2D(),j=function(){return (r()-.5)*.07}; x.moveTo(-.36+j(),-.35+j()); x.quadraticCurveTo(j(),.04+j(),.37+j(),.36+j()); x.moveTo(.36+j(),-.37+j()); x.quadraticCurveTo(.03+j(),-.02+j(),-.37+j(),.38+j());
  return {o:path(loop(.455,.045)),o2:path(loop(.40,.03)),x:x};
}
function mark(z,y){var m=null;for(var i=0;i<z.m.length;i++)if(z.m[i][1]<=y)m=z.m[i][0];return m}
function drawMark(c,m,h,k,sz){ // c 已平移到字的中心，k 为一格像素
  if(!m) return; c.strokeStyle=c.fillStyle='#d3222c'; c.lineCap='round'; var s=k*sz,lw=Math.max(1.1,Math.min(3.4,s*.03))/s; c.save(); c.scale(s,s); c.lineWidth=lw;
  if(m==='圈'||m==='双') c.stroke(h.o); if(m==='双'){c.scale(.885,.885);c.stroke(h.o)}
  if(m==='叉'){c.lineWidth=lw*1.9;c.stroke(h.x)}
  if(m==='点'){c.beginPath();c.moveTo(.30,.27);c.quadraticCurveTo(.41,.31,.41,.42);c.quadraticCurveTo(.31,.40,.30,.27);c.fill();c.stroke()}
  if(m==='问'){c.lineWidth=lw*1.35;c.beginPath();c.moveTo(.23,-.33);c.bezierCurveTo(.25,-.49,.47,-.46,.45,-.31);c.bezierCurveTo(.44,-.22,.335,-.22,.335,-.10);c.stroke();c.beginPath();c.arc(.335,-.015,lw*1.1,0,7);c.fill()}
  c.restore();
}
// ---------- 描红的账 ----------
var F=window.FSRS.make(),KEY='jiaoyuxue-miaohong',M={};
try{M=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){M={}}
Object.keys(M).forEach(function(c){if(!IX[c])delete M[c]});
function save(){try{localStorage.setItem(KEY,JSON.stringify(M))}catch(e){}}
function now(){return Date.now()/864e5}
function recall(c,add){var m=M[c];return m?F.R(now()+(add||0)-m[2],m[0]):0}
function grade(c,gd){var m=M[c],n;if(m)n=F.next({S:m[0],D:m[1]},now()-m[2],gd);else n=F.first(gd);M[c]=[+n.S.toFixed(3),+n.D.toFixed(3),now(),(m?m[3]:0)+1];save()}
// ---------- 画图 ----------
function size(){DPR=Math.min(2,window.devicePixelRatio||1);SW=cv.clientWidth;SH=cv.clientHeight;cv.width=SW*DPR;cv.height=SH*DPR;phone=SW<=860}
function bounds(){return phone?{l:0,t:132,r:SW,b:SH-74}:{l:6,t:8,r:SW-6,b:SH-90}}
function fit(){var b=bounds(),k=phone?Math.max(30,(b.b-b.t)/H):Math.min((b.r-b.l)/(W-1.4),(b.b-b.t)/(H-1.2)); if(phone){V={k:k,x:24.5-(b.l+b.r)/2/k,y:14-(b.t+b.b)/2/k}} else V={k:k,x:W/2-(b.l+b.r)/2/k,y:H/2-(b.t+b.b)/2/k+.1}; clamp()}
function whole(){var b=bounds(),k=Math.min((b.r-b.l)/(W-1.2),(b.b-b.t)/(H-1));return {k:k,x:W/2-(b.l+b.r)/2/k,y:H/2-(b.t+b.b)/2/k}}
function clamp(){V.k=Math.max(whole().k*.9,Math.min(170,V.k));var mx=SW/V.k,my=SH/V.k;V.x=Math.max(-mx*.55,Math.min(W-mx*.45,V.x));V.y=Math.max(-my*.55,Math.min(H-my*.45,V.y))}
var pend=false;function ask(){if(!pend){pend=true;requestAnimationFrame(paint)}}
var anim={};// 正在写的字：c → 开始时刻
function on(z){return z.y<=Y}
function rects(c,k){c.beginPath();Z.forEach(function(z){if(on(z))c.rect((z.x-V.x)*k,(z.g-V.y)*k,z.sz*k,z.sz*k)});N.forEach(function(n){if(n.y0<=Y)c.rect((n.x-V.x)*k,(n.y-V.y)*k,k,n.n.length*k)})}
function natAt(x,y){var c=CELL[x+','+y];if(!c)return -1;if(c.cap!==undefined)return N[c.cap].y0<=Y?c.cap:-1;return on(c)?c.p:-1}
function paint(t){
  pend=false; if(!phone){var wh=whole();$('ti').classList.toggle('shou',V.k>wh.k*1.06||Math.abs(V.x-wh.x)*V.k>26||Math.abs(V.y-wh.y)*V.k>26)} var k=V.k,c=g; c.setTransform(DPR,0,0,DPR,0,0); c.fillStyle='#e6f2ea'; c.fillRect(0,0,SW,SH);
  var x0=Math.floor(V.x),y0=Math.floor(V.y),x1=Math.ceil(V.x+SW/k),y1=Math.ceil(V.y+SH/k),x,y;
  // 海：计里画方
  c.strokeStyle='#d3e7da'; c.lineWidth=1; c.beginPath(); for(x=x0;x<=x1;x++){var X=Math.round((x-V.x)*k)+.5;c.moveTo(X,0);c.lineTo(X,SH)} for(y=y0;y<=y1;y++){var YY=Math.round((y-V.y)*k)+.5;c.moveTo(0,YY);c.lineTo(SW,YY)} c.stroke();
  // 岸：一圈圈水纹
  c.lineJoin='round'; rects(c,k); [[.82,'#d5e9dc'],[.62,'#bfdecb'],[.60,'#dcede2'],[.42,'#a5d1b7'],[.40,'#d0e6d8']].forEach(function(r){c.lineWidth=2*r[0]*k;c.strokeStyle=r[1];c.stroke()});
  c.lineWidth=2*.13*k+Math.max(3,k*.1); c.strokeStyle='#1d7453'; c.stroke(); c.lineWidth=2*.13*k; c.strokeStyle='#fdfefc'; c.stroke(); c.fillStyle='#fdfefc'; c.fill();
  // 田字格
  var vis=Z.filter(function(z){return on(z)&&z.x+z.sz>x0&&z.x<x1&&z.g+z.sz>y0&&z.g<y1});
  c.lineWidth=1; c.strokeStyle='#b4d9c5'; c.setLineDash([Math.max(1.5,k*.07),Math.max(1.5,k*.07)]); c.beginPath();
  vis.forEach(function(z){var a=(z.x-V.x)*k,b=(z.g-V.y)*k,s=z.sz*k;c.moveTo(a+s/2,b);c.lineTo(a+s/2,b+s);c.moveTo(a,b+s/2);c.lineTo(a+s,b+s/2);if(z.b){c.moveTo(a,b);c.lineTo(a+s,b+s);c.moveTo(a+s,b);c.lineTo(a,b+s)}}); c.stroke(); c.setLineDash([]);
  c.strokeStyle='#4fa983'; c.lineWidth=Math.max(1,k*.022); c.beginPath(); vis.forEach(function(z){c.rect((z.x-V.x)*k,(z.g-V.y)*k,z.sz*k,z.sz*k)}); c.stroke();
  // 国界
  c.strokeStyle='#1d7453'; c.lineWidth=Math.max(2.4,k*.085); c.lineCap='square'; c.beginPath();
  for(y=Math.max(0,y0);y<Math.min(H,y1+1);y++)for(x=Math.max(0,x0);x<Math.min(W,x1+1);x++){var o=natAt(x,y);if(o<0)continue;var r=natAt(x+1,y),d=natAt(x,y+1);if(r>=0&&r!==o){c.moveTo((x+1-V.x)*k,(y-V.y)*k);c.lineTo((x+1-V.x)*k,(y+1-V.y)*k)}if(d>=0&&d!==o){c.moveTo((x-V.x)*k,(y+1-V.y)*k);c.lineTo((x+1-V.x)*k,(y+1-V.y)*k)}} c.stroke();
  // 国名
  c.textAlign='center'; c.textBaseline='middle';
  N.forEach(function(n,i){if(n.y0>Y)return;var a=(n.x-V.x)*k,b=(n.y-V.y)*k;c.fillStyle='#1d7453';c.fillRect(a,b,k,n.n.length*k);for(var j=0;j<n.n.length;j++){var q=BH.get(n.n[j]);if(!q)continue;c.save();c.translate(a+k*.08,b+(j+.07)*k);c.scale(k*.84/512,k*.84/512);c.fillStyle='#fff';c.fill(q.all);c.restore()}});
  // 字
  var busy=false,rel=null; if(sel&&mode==='kan'){rel={};rel[sel.c]=1;sel.f.split('').forEach(function(q){rel[q]=1});sel.kids.forEach(function(q){rel[q.c]=1})}
  vis.forEach(function(z){
    var q=BH.get(z.c),s=z.sz*k,a=(z.x-V.x)*k,b=(z.g-V.y)*k,lab=s*.15>=9.9,two=lab&&z.n.length>7,f=s*(lab?(two?.69:.74):.88),ax=a+(s-f)/2,ay=b+(lab?s*.02:(s-f)/2-s*.005),dim=1;
    if(flt&&mode==='kan'&&(mark(z,Y)||'空')!==flt) dim=.13; else if(rel&&!rel[z.c]) dim=.3;
    c.save(); c.translate(ax,ay); c.scale(f/512,f/512);
    if(mode==='miao'){
      var R=recall(z.c,ff); c.fillStyle='#fce9e7'; c.fill(q.all); c.strokeStyle='#eba09b'; c.lineWidth=Math.max(.8,Math.min(1.8,k*.022))*512/f; c.stroke(q.all); if(R>0){c.globalAlpha=Math.pow(R,1.6);c.fillStyle='#1f2329';c.fill(q.all)}
    } else {
      c.globalAlpha=dim; c.fillStyle='#1f2329'; var t0=anim[z.c],p=99; if(t0!==undefined){p=(t-t0)/(z.b?900:620)*q.n; if(p>=q.n){delete anim[z.c];p=99}else busy=true}
      if(p>=99) c.fill(q.all); else if(p>0) BH.part(c,q,p);
    }
    c.restore(); c.globalAlpha=dim;
    if(lab){var fs=Math.min(s*.125,17),nm=z.n,L=nm.length<=7?[nm]:[nm.slice(0,Math.ceil(nm.length/2)),nm.slice(Math.ceil(nm.length/2))];if(L.length===2)fs*=.86;fs=Math.min(fs,s*.95/L[0].length);c.fillStyle='#1f2329';c.font='400 '+fs+'px "Hei JY","Noto Sans SC",sans-serif';if(mode==='kan'||M[z.c])L.forEach(function(l,i){c.fillText(l,a+s/2,b+s-(L.length-i-.5)*fs*1.12-s*.035)})}
    if(mode==='kan'&&anim[z.c]===undefined){c.save();c.translate(a+s/2,b+(lab?s*.02+f/2:s/2));drawMark(c,mark(z,Y),z.hy,lab?k*(two?.78:.84):k,z.sz);c.restore()}
    c.globalAlpha=1;
  });
  // 来历
  if(sel&&mode==='kan'&&on(sel)){
    var ln=function(A,B,st){if(!on(A)||!on(B))return;var ax=(A.cx-V.x)*k,ay=(A.cy-V.y)*k,bx=(B.cx-V.x)*k,by=(B.cy-V.y)*k,d=Math.hypot(bx-ax,by-ay);if(d<k*1.2)return;var ux=(bx-ax)/d,uy=(by-ay)/d,ra=A.sz*k*.56,rb=B.sz*k*.6,mx=(ax+bx)/2-uy*d*.13,my=(ay+by)/2+ux*d*.13;ax+=ux*ra;ay+=uy*ra;bx-=ux*rb;by-=uy*rb;
      [['#fdfefc',5.5],[st,2.2]].forEach(function(q){c.strokeStyle=q[0];c.lineWidth=q[1];c.lineCap='round';c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo(mx,my,bx,by);c.stroke()});
      var an=Math.atan2(by-my,bx-mx);c.fillStyle=st;c.beginPath();c.moveTo(bx,by);c.lineTo(bx-10*Math.cos(an-.42),by-10*Math.sin(an-.42));c.lineTo(bx-10*Math.cos(an+.42),by-10*Math.sin(an+.42));c.fill()};
    sel.f.split('').forEach(function(q){IX[q]&&ln(IX[q],sel,'#1f2329')}); sel.kids.forEach(function(q){ln(sel,q,'#1d7453')});
  }
  if(sel&&on(sel)){c.strokeStyle='#d3222c';c.lineWidth=3;c.lineJoin='miter';c.strokeRect((sel.x-V.x)*k,(sel.g-V.y)*k,sel.sz*k,sel.sz*k)}
  if(hov&&hov!==sel&&on(hov)){c.strokeStyle='#1f2329';c.lineWidth=2;c.strokeRect((hov.x-V.x)*k,(hov.g-V.y)*k,hov.sz*k,hov.sz*k)}
  if(busy) ask();
}
// ---------- 镜头 ----------
var fly=0;
function go(to,ms){cancelAnimationFrame(fly);var a={x:V.x,y:V.y,k:V.k},t0=performance.now();ms=still?0:(ms||520);
  var ca=[a.x+SW/2/a.k,a.y+SH/2/a.k],cb=[to.x+SW/2/to.k,to.y+SH/2/to.k];
  (function f(t){var u=ms?Math.min(1,(t-t0)/ms):1,e=u<.5?2*u*u:1-2*(1-u)*(1-u);V.k=a.k*Math.pow(to.k/a.k,e);V.x=ca[0]+(cb[0]-ca[0])*e-SW/2/V.k;V.y=ca[1]+(cb[1]-ca[1])*e-SH/2/V.k;ask();if(u<1)fly=requestAnimationFrame(f)})(t0)}
function room(){var b=bounds();if(!$('ka').hidden||ke){if(phone)b.b=SH-74-Math.min(SH*.56,$('ka').hidden?150:$('ka').offsetHeight);else b.r=SW-410}return b}
function center(z,k){k=Math.max(k||V.k,phone?34:0);var b=room();go({k:k,x:z.cx-(b.l+b.r)/2/k,y:z.cy-(b.t+b.b)/2/k})}
function seen(z){var b=room(),x=(z.cx-V.x)*V.k,y=(z.cy-V.y)*V.k,m=V.k*1.4;return x>b.l+m&&x<b.r-m&&y>b.t+m&&y<b.b-m}
// ---------- 卡片 ----------
var ge=null;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function yr(y){return y<0?'前'+(-y)+'年':y+'年'}
function chip(z){return '<button data-z="'+z.c+'"><i>'+z.c+'</i>'+esc(z.n)+'</button>'}
function open(z,opt){
  opt=opt||{}; sel=z; hov=null; $('ts').hidden=true; if(!z){$('ka').hidden=true;ask();hash();return}
  if(z.y>Y) setY(z.y);
  var m=mark(z,Y),hist=z.m.length>1?z.m.map(function(q){return q[1]+'年批“'+MN[q[0]]+'”'}).join('，')+'。':'',par=z.f.split('').filter(function(c){return IX[c]}).map(function(c){return IX[c]});
  $('ka').className=''; $('ka').innerHTML='<button class="guan" aria-label="关上">×</button><div class="kt"><div><div class="py">'+z.py+'</div><canvas class="zige" title="再写一遍"></canvas></div><div><h2>'+esc(z.n)+'</h2><div class="en" lang="en">'+esc(z.en)+'</div><div class="ren">'+(z.w?esc(z.w)+'<br>':'')+yr(z.y)+(z.l?' · '+esc(z.l):'')+'<br><span class="guo">'+N[z.p].n+'国</span></div></div></div>'+
    '<p class="sm">'+esc(z.t)+'</p>'+(m?'<div class="pih"><canvas></canvas><div><b>'+MN[m]+'。</b>'+esc(z.k||'')+(hist?'<br><small style="font-family:var(--hei);font-size:13px">'+hist+'</small>':'')+'</div></div>':'')+
    (par.length?'<div class="lian">接着 '+par.map(chip).join('')+'</div>':'')+(z.kids.length?'<div class="lian">后来有 '+z.kids.map(chip).join('')+'</div>':'')+
    '<div class="zuo"><button class="niu" data-a="miao">跟着描一遍</button><button class="niu" data-a="lian">复制链接</button></div>';
  $('ka').hidden=false; $('ka').scrollTop=0; ge=new BH.Ge($('ka').querySelector('.zige')); ge.set(z.c,true); var pc=$('ka').querySelector('.pih canvas'); if(pc) icon(pc,m,z.hy);
  if(!opt.stay){ if(!seen(z)) center(z); else ask() } hash();
}
function icon(c,m,h){var r=Math.min(3,window.devicePixelRatio||1),s=c.clientWidth||26;c.width=c.height=s*r;var q=c.getContext('2d');q.setTransform(r,0,0,r,0,0);if(m==='空'){q.strokeStyle='#4fa983';q.strokeRect(3.5,3.5,s-7,s-7);return}q.translate(s/2,s/2);if(m==='点')q.translate(-s*.36,-s*.34);if(m==='问')q.translate(-s*.34,s*.24);drawMark(q,m,h,s,m==='点'||m==='问'?1.02:.98)}
$('ka').addEventListener('click',function(e){
  var b=e.target.closest('button,canvas.zige');if(!b)return;
  if(b.classList.contains('guan')){flow=null;open(null);return}
  if(b.dataset.z){open(IX[b.dataset.z]);return}
  if(b.classList.contains('zige')&&!$('ka').classList.contains('miaoing')){ge.write();return}
  var a=b.dataset.a;
  if(a==='lian'){var u=location.href.split('#')[0]+'#z='+encodeURIComponent(sel.c);(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(function(){b.textContent='复制好了'},function(){location.hash='z='+encodeURIComponent(sel.c);b.textContent='地址栏里就是'})}
  if(a==='miao'){$('ka').classList.add('miaoing');b.disabled=true;b.textContent='按住，照着红字写';ge.miao(function(){b.textContent='描好了';$('ka').classList.remove('miaoing');if(!M[sel.c]){grade(sel.c,3);b.textContent='描好了，记到你的描红本里了'}})}
  if(flow) flowClick(a);
});
// ---------- 描红 ----------
var flow=null;
var FFV=[0,1,3,7,14,30,90,180,365],FFN=['此刻','明天','三天后','一星期后','两星期后','一个月后','三个月后','半年后','一年后'];
function setMode(m){mode=m;document.querySelectorAll('#mo .niu').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.m===m)});$('mh').hidden=m!=='miao';$('li').hidden=m==='miao';ff=0;flow=null;endKe();if(m==='miao'){Y=2026;setY(2026);open(null);panel()}else open(null);ask();hash()}
function due(){return Object.keys(M).filter(function(c){return recall(c)<.9}).sort(function(a,b){return recall(a)-recall(b)})}
function panel(){
  if(mode!=='miao')return; var ks=Object.keys(M),n=ks.length,i=FFV.indexOf(ff),s=ks.reduce(function(a,c){return a+recall(c,ff)},0),d=due(); if(phone&&flow){$('mh').hidden=true;return} $('mh').hidden=false;
  $('mh').innerHTML=n?'<h2>你的描红本</h2><p>描过 '+n+' 个字。'+FFN[i]+'，你大约还记得 <b class="shu" id="mhs">'+s.toFixed(1)+' </b> 个</p><label>快进到：<b id="ffn">'+FFN[i]+'</b><input type="range" min="0" max="8" value="'+i+'" id="ff"></label><div class="zuo" style="margin-top:8px"><button class="niu hong" data-a="xin">学五个新字</button>'+(d.length?'<button class="niu" data-a="fu">复习 '+Math.min(12,d.length)+' 个</button>':'')+'<button class="niu" data-a="qing">撕掉重来</button></div>'
    :'<h2>一张要你自己描的地图</h2><p>整张图现在是空心的红字。描一个，读懂它，再合上卡片想一遍，它才变黑。放着不管，墨会按遗忘曲线一天天淡下去；隔几天回来想一遍，淡得就慢了。</p><p>这里用的办法，就是图上“忘、隔、测、插”四个字说的。记录只存在你自己的浏览器里。</p><button class="niu hong" data-a="xin">先学五个字</button>';
  var r=$('ff'); if(r) r.oninput=function(){ff=FFV[+r.value];var s=ks.reduce(function(a,c){return a+recall(c,ff)},0);$('mhs').textContent=s.toFixed(1)+' ';$('ffn').textContent=FFN[+r.value];$('mh').querySelector('p').firstChild.data='描过 '+n+' 个字。'+FFN[+r.value]+'，你大约还记得 ';ask()};
}
$('mh').addEventListener('click',function(e){var a=e.target.dataset&&e.target.dataset.a;if(!a)return;ff=0;
  if(a==='xin'){var R=rnd(Object.keys(M).length*31+7),p=Z.filter(function(z){return !M[z.c]}).map(function(z){return [z,(z.b?0:1)+R()*.9+(('忘隔测难区启格'.indexOf(z.c)>=0)?-1:0)]}).sort(function(a,b){return a[1]-b[1]}).slice(0,5).map(function(q){return q[0].c});if(!p.length)return;
    var qz=p.slice();qz.push(qz.shift());flow={q:p.map(function(c){return [c,'xue']}).concat(qz.map(function(c){return [c,'kao']})),i:0,n:p.length,ok:0,kao:0};step()}
  if(a==='fu'){var d=due().slice(0,12);flow={q:d.map(function(c){return [c,'kao']}),i:0,ok:0,kao:0};step()}
  if(a==='qing'){if(e.target.dataset.s){M={};save();panel();ask()}else{e.target.dataset.s=1;e.target.textContent='真的撕掉？'}}
});
function step(){
  var f=flow;panel();if(!f)return;if(f.i>=f.q.length){var left=f.q.map(function(q){return q[0]}).filter(function(c,i,a){return a.indexOf(c)===i}),t=left.reduce(function(a,c){return a+recall(c,1)},0),mm=left.reduce(function(a,c){return a+recall(c,30)},0);
    sel=null;$('ka').className='';$('ka').innerHTML='<button class="guan" aria-label="关上">×</button><h2 style="font:500 23px/1.4 var(--kai);margin:0 0 6px">'+f.kao+' 个里想起来 '+f.ok+' 个</h2><p class="sm" style="margin-top:4px">按一万人的平均记性算，这 '+left.length+' 个字，明天还剩 '+t.toFixed(1)+' 个，一个月后还剩 '+mm.toFixed(1)+' 个。明天回来复习一遍，会好得多。</p><p style="font-size:14px;color:var(--qian);margin:10px 0 0">关上这张卡，把描红本里的“快进”往右拖，可以看着它们淡下去。</p>';flow=null;panel();ask();return}
  var c=f.q[f.i][0],k=f.q[f.i][1],z=IX[c],nx=f.i+1;sel=z;ask();if(!seen(z))setTimeout(function(){center(z)},30);
  $('ka').hidden=false;$('ka').className='miaoing';
  if(k==='xue'){
    $('ka').innerHTML='<button class="guan" aria-label="关上">×</button><p style="margin:0 0 6px;font-size:14px;color:var(--qian)">第 '+nx+' 个，共 '+f.n+' 个新字。照着红字描，红点是起笔的地方。</p><canvas class="zige" style="width:230px;height:230px;margin:0 auto;cursor:crosshair"></canvas><div class="kt" style="display:block"><h2 style="margin-top:8px">'+esc(z.n)+' <small class="py" style="font-size:16px">'+z.py+'</small></h2><div class="ren">'+(z.w?esc(z.w)+' · ':'')+yr(z.y)+' · '+N[z.p].n+'国</div></div><p class="sm" style="margin-top:8px">'+esc(z.t)+'</p><div class="zuo"><button class="niu" data-a="zidong">替我写</button><button class="niu hong" data-a="xia" disabled>下一个</button></div>';
    ge=new BH.Ge($('ka').querySelector('.zige'));ge.c=z.c;ge.miao(function(){var b=$('ka').querySelector('[data-a=xia]');if(b)b.disabled=false});
  } else {
    $('ka').innerHTML='<button class="guan" aria-label="关上">×</button><p style="margin:0 0 6px;font-size:14px;color:var(--qian)">'+N[z.p].n+'国</p><canvas class="zige" style="margin:0 auto;cursor:default"></canvas><p class="sm" style="text-align:center;margin:10px 0">这个字说的是什么？先在心里说一遍，再翻开。</p><div class="zuo" style="justify-content:center"><button class="niu hong" data-a="fan">翻开</button></div>';
    ge=new BH.Ge($('ka').querySelector('.zige'));ge.c=z.c;ge.draw(0,'miao');
  }
  $('ka').scrollTop=0;
}
function flowClick(a){
  var f=flow,z=IX[f.q[f.i][0]];
  if(a==='zidong')ge.auto(); if(a==='xia'){f.i++;step()}
  if(a==='fan'){ge.draw(99);var s=$('ka').querySelector('.sm');s.style.textAlign='';s.innerHTML='<b style="font-weight:500">'+esc(z.n)+'</b>，'+(z.w?esc(z.w)+'，':'')+yr(z.y)+'。<br>'+esc(z.t);$('ka').querySelector('.zuo').innerHTML='<button class="niu" data-a="bu">没想起来</button><button class="niu hong" data-a="dui">想起来了</button>'}
  if(a==='bu'||a==='dui'){f.kao++;if(a==='dui')f.ok++;else if(!f.q[f.i][2])f.q.push([z.c,'kao',1]);if(!f.q[f.i][2]||M[z.c])grade(z.c,a==='dui'?3:1);f.i++;step()}
}
document.querySelectorAll('#mo .niu').forEach(function(b){b.onclick=function(){setMode(b.dataset.m)}});
// ---------- 六堂课 ----------
$('kelist').innerHTML=D.ke.map(function(k,i){return '<button data-k="'+i+'"><b>'+esc(k.t)+'</b><small>'+esc(k.s)+'</small></button>'}).join('');
$('kebtn').onclick=function(){var h=!$('kelist').hidden;$('kelist').hidden=h;this.setAttribute('aria-expanded',!h)};
$('kelist').onclick=function(e){var b=e.target.closest('button');if(!b)return;$('kelist').hidden=true;$('kebtn').setAttribute('aria-expanded',false);setMode('kan');if(Y<2026)setY(2026);ke={i:+b.dataset.k,j:0};keStep()};
function keStep(){var K=D.ke[ke.i],s=K.z[ke.j];$('ke').hidden=false;$('ke').innerHTML='<button class="guan" aria-label="下课">×</button><div class="ti"><span>'+esc(K.t)+'</span></div><p>'+(ke.j===0?esc(K.s)+' ':'')+esc(s[1])+'</p><div class="zuo"><button class="niu" data-d="-1"'+(ke.j?'':' disabled')+'>上一个</button><button class="niu shi" data-d="1">'+(ke.j<K.z.length-1?'下一个':'下课')+'</button><div class="ge">'+K.z.map(function(q,i){return '<button data-j="'+i+'" class="'+(i===ke.j?'now':i<ke.j?'guo2':'')+'" aria-label="'+q[0]+'">'+q[0]+'</button>'}).join('')+'</div></div>';
  open(IX[s[0]],{stay:true});if(phone)$('ka').hidden=true;center(IX[s[0]],phone?40:Math.max(V.k,whole().k*1.25));hash()}
function endKe(){if(ke){ke=null;$('ke').hidden=true}}
$('ke').onclick=function(e){var b=e.target.closest('button');if(!b)return;if(b.classList.contains('guan')){endKe();hash();return}if(b.dataset.j)ke.j=+b.dataset.j;else{ke.j+=+b.dataset.d;if(ke.j>=D.ke[ke.i].z.length){endKe();open(null);go(phone?V:whole());return}}keStep()};
// ---------- 年份：一把尺子 ----------
var TK=[[-2000,0],[-500,.07],[1000,.19],[1600,.29],[1800,.385],[1900,.535],[1950,.68],[2000,.905],[2026,1]];
function y2u(y){for(var i=1;i<TK.length;i++)if(y<=TK[i][0])return TK[i-1][1]+(y-TK[i-1][0])/(TK[i][0]-TK[i-1][0])*(TK[i][1]-TK[i-1][1]);return 1}
function u2y(u){u=Math.max(0,Math.min(1,u));for(var i=1;i<TK.length;i++)if(u<=TK[i][1])return Math.round(TK[i-1][0]+(u-TK[i-1][1])/(TK[i][1]-TK[i-1][1])*(TK[i][0]-TK[i-1][0]));return 2026}
var chi=$('chi');
function ruler(){
  var w=chi.clientWidth,h=chi.clientHeight,c=chi.getContext('2d'),P=12,iw=w-2*P;chi.width=w*DPR;chi.height=h*DPR;c.setTransform(DPR,0,0,DPR,0,0);c.clearRect(0,0,w,h);var top=h*.46,X=function(y){return P+y2u(y)*iw};
  c.fillStyle='#e6f2ea';c.fillRect(P-8,top,iw+16,h-top-3);c.strokeStyle='#1d7453';c.lineWidth=1.5;c.strokeRect(P-8,top,iw+16,h-top-3);
  c.lineWidth=1;c.strokeStyle='#1d7453';c.fillStyle='#1f2329';c.font='400 12px "Hei JY",sans-serif';c.textAlign='center';c.textBaseline='alphabetic';c.beginPath();
  var nar=w<520;for(var y=1600;y<=2026;y+=nar?(y<1900?50:y<1950?25:10):(y<1800?20:y<1900?10:y<1950?5:1)){var t=X(y),big=y%50===0,mid=y%10===0;c.moveTo(t,top);c.lineTo(t,top+(big?11:mid?7:4))}[-2000,-1500,-1000,-500,0,500,1000].forEach(function(y){c.moveTo(X(y),top);c.lineTo(X(y),top+9)});c.stroke();
  (w<520?[-2000,1800,1950,2000]:[-2000,-500,1000,1600,1800,1850,1900,1925,1950,1960,1970,1980,1990,2000,2010,2020]).forEach(function(y){c.textAlign=y===-2000?'left':'center';c.fillText(y<0?(nar?'古':'前'+(-y)):y,X(y)-(y===-2000?4:0),h-8)});
  // 每个字在尺子上留一小竖，同一处的往上摞
  var st={};if(nar){for(var b=0;b<iw;b+=4){var a=u2y(b/iw),e=u2y((b+4)/iw),m=Z.filter(function(z){return z.y>=a&&(z.y<e||b+4>=iw)}).length;if(!m)continue;c.fillStyle=a<=Y?'#1f2329':'#b9cdc2';c.fillRect(P+b,top-2-Math.min(22,m*1.1+1),3,Math.min(22,m*1.1+1))}}else Z.forEach(function(z){var q=Math.round(X(z.y)/2.5)*2.5,n=st[q]=(st[q]||0)+1;if(n>9)return;c.fillStyle=z.y<=Y?'#1f2329':'#b9cdc2';c.fillRect(q-.8,top-2-n*3.1,1.7,2.4)});
  var x=X(Y);c.fillStyle='#d3222c';c.fillRect(x-1,2,2,h-6);c.beginPath();c.moveTo(x-7,1);c.lineTo(x+7,1);c.lineTo(x,10);c.fill();
}
function legend(){var n={};Z.forEach(function(z){if(on(z)){var m=mark(z,Y)||'空';n[m]=(n[m]||0)+1}});document.querySelectorAll('#li button').forEach(function(b){b.querySelector('em').textContent=n[b.dataset.m]||0})}
function setY(y,an){y=Math.max(-2000,Math.min(2026,y));if(an&&!still){var t=performance.now(),d=0;Z.forEach(function(z){if(z.y>Y&&z.y<=y){anim[z.c]=t+(d++)*40}})}Y=y;$('ny').textContent=yr(Y);var c=Z.filter(on).length;$('ns').textContent='写了 '+c+' 个字';chi.setAttribute('aria-valuenow',Y);chi.setAttribute('aria-valuetext',yr(Y)+'，'+c+'个字');legend();ruler();ask()}
function chiDrag(e){var b=chi.getBoundingClientRect(),y=u2y((e.clientX-b.left-12)/(b.width-24));stop();if(y!==Y){setY(y,y>Y);if(sel&&sel.y>Y)open(null)}}
chi.addEventListener('pointerdown',function(e){chi.setPointerCapture(e.pointerId);chi._d=1;if(mode==='miao')setMode('kan');chiDrag(e)});chi.addEventListener('pointermove',function(e){chi._d&&chiDrag(e)});['pointerup','pointercancel'].forEach(function(n){chi.addEventListener(n,function(){chi._d=0;hash()})});
chi.addEventListener('keydown',function(e){var s={ArrowLeft:-1,ArrowRight:1,PageDown:-25,PageUp:25}[e.key];if(e.key==='Home')s=-9999;if(e.key==='End')s=9999;if(s){e.preventDefault();stop();setY(Y+s,s>0)}});
var play=0;function stop(){if(play){cancelAnimationFrame(play);play=0;$('bo').textContent='写一遍'}}
$('bo').onclick=function(){if(play){stop();return}if(mode==='miao')setMode('kan');endKe();open(null);go(whole(),300);var u=Y>=2026?0:y2u(Y),l=performance.now();if(Y>=2026){anim={};setY(-2000)}this.textContent='停笔';
  play=requestAnimationFrame(function f(t){u+=(t-l)/30000*(u<.3?1.35:1);l=t;var y=u2y(u);if(y>Y)setY(y,true);if(u>=1){play=0;$('bo').textContent='写一遍';hash();return}play=requestAnimationFrame(f)})};
// ---------- 图例 ----------
$('li').innerHTML=['双','圈','点','问','叉','空'].map(function(m){return '<button data-m="'+m+'" aria-pressed="false" title="'+MM[m]+'"><canvas></canvas><span>'+MN[m]+'</span><em></em></button>'}).join('');
document.querySelectorAll('#li button').forEach(function(b){icon(b.querySelector('canvas'),b.dataset.m,hand(rnd(b.dataset.m.charCodeAt(0))));b.onclick=function(){flt=flt===b.dataset.m?null:b.dataset.m;document.querySelectorAll('#li button').forEach(function(o){o.setAttribute('aria-pressed',o.dataset.m===flt)});if(flt)open(null);ask()}});
// ---------- 手势 ----------
var P={},pn=0,mv=0,last=null,pd=0;
function at(x,y){var c=CELL[Math.floor(V.x+x/V.k)+','+Math.floor(V.y+y/V.k)];return c&&c.c&&on(c)?c:null}
cv.addEventListener('pointerdown',function(e){cancelAnimationFrame(fly);cv.setPointerCapture(e.pointerId);if(!P[e.pointerId])pn++;P[e.pointerId]=[e.clientX,e.clientY];mv=pn>1?99:0;last=[e.clientX,e.clientY];pd=0;$('kelist').hidden=true;$('jieguo').hidden=true});
cv.addEventListener('pointermove',function(e){
  if(!P[e.pointerId]){if(e.pointerType==='mouse'){var h=at(e.clientX,e.clientY);cv.classList.toggle('zhi',!!h);if(h!==hov){hov=h;ask()}var t=$('ts');if(h&&(mode==='kan'||M[h.c])){t.hidden=false;t.textContent=h.n+' · '+yr(h.y);var tw=t.offsetWidth/2+6;t.style.left=Math.max(tw,Math.min(SW-tw,(h.cx-V.x)*V.k))+'px';t.style.top=Math.max(30,(h.g-V.y)*V.k)+'px'}else t.hidden=true}return}
  P[e.pointerId]=[e.clientX,e.clientY];var ids=Object.keys(P);
  if(ids.length>=2){var a=P[ids[0]],b=P[ids[1]],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(pd)zoom(d/pd,m[0],m[1],[m[0]-last[0],m[1]-last[1]]);pd=d;last=m;return}
  var dx=e.clientX-last[0],dy=e.clientY-last[1];mv+=Math.abs(dx)+Math.abs(dy);last=[e.clientX,e.clientY];if(mv>5){cv.classList.add('zhua');$('ts').hidden=true;V.x-=dx/V.k;V.y-=dy/V.k;clamp();ask()}});
function up(e){if(!P[e.pointerId])return;delete P[e.pointerId];pn--;pd=0;var r=Object.keys(P)[0];if(r)last=P[r];cv.classList.remove('zhua');if(pn===0&&mv<=5&&e.type==='pointerup'){if(flow)return;var z=at(e.clientX,e.clientY);endKe();if(z)open(z===sel?null:z);else open(null)}}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',function(){if(hov){hov=null;$('ts').hidden=true;ask()}});
function zoom(f,x,y,mv){var k0=V.k,wx=V.x+x/k0,wy=V.y+y/k0;V.k=Math.max(whole().k*.9,Math.min(170,k0*f));V.x=wx-x/V.k-(mv?mv[0]/V.k:0);V.y=wy-y/V.k-(mv?mv[1]/V.k:0);clamp();$('ts').hidden=true;ask()}
cv.addEventListener('wheel',function(e){e.preventDefault();cancelAnimationFrame(fly);zoom(Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016)),e.clientX,e.clientY)},{passive:false});
cv.addEventListener('keydown',function(e){var d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(d){e.preventDefault();var o=sel||hov||IX['启'],b=null,bs=1e9;Z.forEach(function(z){if(z===o||!on(z))return;var x=z.cx-o.cx,y=z.cy-o.cy,al=x*d[0]+y*d[1],of=Math.abs(x*d[1])+Math.abs(y*d[0]);if(al>.3){var s=al+of*2.2;if(s<bs){bs=s;b=z}}});if(b)open(b)}
  if(e.key==='+'||e.key==='=')zoom(1.25,SW/2,SH/2);if(e.key==='-')zoom(.8,SW/2,SH/2)});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){$('kelist').hidden=true;$('jieguo').hidden=true;if(!flow){endKe();open(null)}}if(e.key==='/'&&document.activeElement!==$('q')){e.preventDefault();$('q').focus()}});
$('quan').onclick=function(){endKe();flow=null;open(null);go(whole())};
// ---------- 查找 ----------
var q=$('q'),jg=$('jieguo'),hit=[],hi=0;
function find(){var s=q.value.trim().toLowerCase();if(!s){jg.hidden=true;hit=[];return}
  hit=Z.map(function(z){var v=z.c===s?100:z.n.toLowerCase().indexOf(s)===0?60:z.n.toLowerCase().indexOf(s)>=0?50:(z.w||'').toLowerCase().indexOf(s)>=0?40:z.en.toLowerCase().indexOf(s)>=0?35:z.t.indexOf(s)>=0?20:(z.k||'').indexOf(s)>=0?12:(z.l||'').indexOf(s)>=0?10:N[z.p].n===s?9:0;return [z,v+(v&&z.b?2:0)]}).filter(function(a){return a[1]}).sort(function(a,b){return b[1]-a[1]}).slice(0,30).map(function(a){return a[0]});hi=0;
  jg.innerHTML=hit.length?hit.map(function(z,i){return '<li><button data-i="'+i+'" class="'+(i?'':'xuan')+'"><i>'+z.c+'</i><span>'+esc(z.n)+'<small>'+(z.w?esc(z.w)+' · ':'')+yr(z.y)+'</small></span></button></li>'}).join(''):'<p>这一册里没有。</p>';jg.hidden=false}
q.addEventListener('input',find);q.addEventListener('focus',find);
q.addEventListener('keydown',function(e){if(e.key==='Enter'&&hit[hi]){pick(hit[hi])}if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();hi=Math.max(0,Math.min(hit.length-1,hi+(e.key==='ArrowDown'?1:-1)));jg.querySelectorAll('button').forEach(function(b,i){b.classList.toggle('xuan',i===hi);if(i===hi)b.scrollIntoView({block:'nearest'})})}});
function pick(z){jg.hidden=true;q.blur();if(mode==='miao')setMode('kan');endKe();if(z.y>Y)setY(z.y);open(z,{stay:true});center(z,Math.max(V.k,whole().k*1.5))}
jg.addEventListener('click',function(e){var b=e.target.closest('button');if(b)pick(hit[+b.dataset.i])});
document.addEventListener('pointerdown',function(e){if(!$('so').contains(e.target))jg.hidden=true;if(!$('kelist').contains(e.target)&&e.target!==$('kebtn'))$('kelist').hidden=true});
// ---------- 链接 ----------
function hash(){var h=ke?'k='+(ke.i+1)+'.'+(ke.j+1):mode==='miao'?'m=miao':sel?'z='+encodeURIComponent(sel.c):Y<2026&&!play?'y='+Y:'';try{history.replaceState(null,'',h?'#'+h:location.pathname+location.search)}catch(e){}}
function read(){var m=decodeURIComponent(location.hash.slice(1)).match(/^(\w)=(.+)$/);if(!m)return;if(m[1]==='z'&&IX[m[2]])open(IX[m[2]]);if(m[1]==='y'&&!isNaN(+m[2]))setY(+m[2]);if(m[1]==='m')setMode('miao');if(m[1]==='k'){var a=m[2].split('.').map(Number);if(D.ke[a[0]-1]){ke={i:a[0]-1,j:Math.max(0,Math.min(D.ke[a[0]-1].z.length-1,(a[1]||1)-1))};keStep()}}}
window.addEventListener('hashchange',read);
// ---------- 书名：一笔一笔写出来 ----------
function title(){var c=$('ming'),T='教育学与学习科学疆域图'.split(''),w=c.clientWidth,s=w/11,r=Math.min(3,window.devicePixelRatio||1);c.style.height=s+'px';c.width=w*r;c.height=(s+1)*r;var q=c.getContext('2d'),tot=0,Q=T.map(function(x){var b=BH.get(x);tot+=b.n;return b}),t0=performance.now();
  (function f(t){var k=still?999:(t-t0)/26;q.setTransform(r,0,0,r,0,0);q.fillStyle='#fdfefc';q.fillRect(0,0,w,s+1);T.forEach(function(x,i){q.save();q.translate(i*s,0);q.strokeStyle='#a9d3be';q.lineWidth=1;q.setLineDash([3,3]);q.beginPath();q.moveTo(s/2,0);q.lineTo(s/2,s);q.moveTo(0,s/2);q.lineTo(s,s/2);q.stroke();q.setLineDash([]);q.strokeStyle='#1d7453';q.lineWidth=1.5;q.strokeRect(.75,.75,s-.8,s-.8);q.translate(s*.06,s*.05);q.scale(s*.88/512,s*.88/512);q.fillStyle='#1f2329';if(k>0)BH.part(q,Q[i],Math.min(99,k));k-=Q[i].n;q.restore()});if((t-t0)/26<tot&&!still)requestAnimationFrame(f)})(t0)}
var rt;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){size();fit();ruler();title();ask()},120)});
size();fit();setY(2026);title();read();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){ruler();ask()});
window.TU={V:V,open:open,setY:setY};
})();
