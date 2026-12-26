/* 分页共用的小工具 */
(function(){
  var C={zhi:'#fdfefc',hai:'#e6f2ea',hai2:'#d5e9dc',ge:'#4fa983',ge2:'#a9d3be',lv:'#1d7453',lv2:'#12563c',mo:'#1f2329',qian:'#66716c',hong:'#d3222c',miao:'#f0a49f',xian:'#cfe3d7'};
  function el(i){return document.getElementById(i)}
  function cv(c,h){var w=c.clientWidth||c.parentNode.clientWidth,r=Math.min(2,window.devicePixelRatio||1);c.style.height=h+'px';c.width=Math.round(w*r);c.height=Math.round(h*r);var g=c.getContext('2d');g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,h);return {g:g,w:w,h:h}}
  function lin(a,b,c,d){var f=function(x){return c+(x-a)/(b-a)*(d-c)};f.inv=function(y){return a+(y-c)/(d-c)*(b-a)};return f}
  function font(g,s,w){g.font=(w||400)+' '+s+'px "Hei JY","Noto Sans SC",sans-serif'}
  function kai(g,s,w){g.font=(w||400)+' '+s+'px "WenKai JY","KaiTi",serif'}
  function txt(g,s,x,y,o){o=o||{};g.save();(o.kai?kai:font)(g,o.s||13,o.w);g.textAlign=o.a||'left';g.textBaseline=o.b||'alphabetic';if(o.halo!==false){g.lineWidth=o.hw||4;g.lineJoin='round';g.strokeStyle=o.hc||C.zhi;g.strokeText(s,x,y)}g.fillStyle=o.c||C.mo;g.fillText(s,x,y);g.restore()}
  function line(g,x1,y1,x2,y2,c,w,d){g.save();g.strokeStyle=c||C.xian;g.lineWidth=w||1;g.setLineDash(d||[]);g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.restore()}
  function dot(g,x,y,r,c,s,w){g.beginPath();g.arc(x,y,r,0,7);if(c){g.fillStyle=c;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=w||1.5;g.stroke()}}
  function b64(s,T){var b=atob(s),n=b.length,u=new Uint8Array(n);for(var i=0;i<n;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)}
  function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  function pct(x,n){return (x*100).toFixed(n||0)+'%'}
  function onsize(f){var t,w=innerWidth;addEventListener('resize',function(){if(innerWidth===w)return;w=innerWidth;clearTimeout(t);t=setTimeout(f,150)});if(document.fonts&&document.fonts.ready)document.fonts.ready.then(f)}
  function num(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,',')}
  function tip(host){var t=document.createElement('div');t.className='tishi';t.hidden=true;host.appendChild(t);return {show:function(x,y,h){t.innerHTML=h;t.hidden=false;var W=host.clientWidth,w=t.offsetWidth,H=t.offsetHeight;t.style.left=Math.max(4,Math.min(W-w-4,x-w/2))+'px';t.style.top=(y-H-12<0?y+16:y-H-12)+'px'},hide:function(){t.hidden=true}}}
  function pos(c,e){var b=c.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
  window.YE={C:C,el:el,cv:cv,lin:lin,font:font,kai:kai,txt:txt,line:line,dot:dot,b64:b64,rng:rng,pct:pct,onsize:onsize,num:num,tip:tip,pos:pos,still:matchMedia('(prefers-reduced-motion:reduce)').matches};
})();
