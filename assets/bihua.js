/* 笔画：把一个字画出来、一笔一笔写出来、让人跟着描 */
(function(){
  'use strict';
  var B=window.BIHUA||{}, cache={};
  function get(c){
    if(cache[c]) return cache[c];
    var d=B[c]; if(!d) return null;
    var st=d[0].map(function(s){return new Path2D(s)}), all=new Path2D(); st.forEach(function(p){all.addPath(p)});
    var md=d[1].map(function(m){var o=[],L=0;for(var i=0;i<m.length;i+=2){if(i)L+=Math.hypot(m[i]-m[i-2],m[i+1]-m[i-1]);o.push([m[i],m[i+1],L])}return o});
    return cache[c]={st:st,all:all,md:md,n:st.length};
  }
  // 按进度写：k 是写到第几笔（小数部分是这一笔的进度）
  function part(g,Z,k){
    var i,n=Math.min(Z.n,Math.floor(k)); for(i=0;i<n;i++) g.fill(Z.st[i]);
    var f=k-n; if(n<Z.n&&f>0){
      var m=Z.md[n], L=m[m.length-1][2]+60, to=f*L; g.save(); g.clip(Z.st[n]); g.beginPath();
      var a=m[0], b=m[1]||m[0], h=Math.hypot(a[0]-b[0],a[1]-b[1])||1; g.moveTo(a[0]-(b[0]-a[0])/h*30,a[1]-(b[1]-a[1])/h*30);
      for(i=0;i<m.length;i++){ if(m[i][2]+30<=to) g.lineTo(m[i][0],m[i][1]); else {var p=m[i-1]||m[0],d=(m[i][2]-p[2])||1,t=Math.max(0,(to-30-p[2])/d); g.lineTo(p[0]+(m[i][0]-p[0])*t,p[1]+(m[i][1]-p[1])*t); break} }
      if(i===m.length){var q=m[m.length-1],r=m[m.length-2]||m[0],e=Math.hypot(q[0]-r[0],q[1]-r[1])||1; g.lineTo(q[0]+(q[0]-r[0])/e*30,q[1]+(q[1]-r[1])/e*30)}
      g.lineWidth=96; g.lineCap='butt'; g.lineJoin='round'; g.strokeStyle=g.fillStyle; g.stroke(); g.restore();
    }
  }
  function grid(g,s,big){
    g.save(); g.lineWidth=1; g.strokeStyle='#a9d3be'; g.setLineDash([4,4]); g.beginPath();
    g.moveTo(s/2,2);g.lineTo(s/2,s-2);g.moveTo(2,s/2);g.lineTo(s-2,s/2); if(big){g.moveTo(2,2);g.lineTo(s-2,s-2);g.moveTo(s-2,2);g.lineTo(2,s-2)} g.stroke();
    g.setLineDash([]); g.lineWidth=2; g.strokeStyle='#1d7453'; g.strokeRect(1,1,s-2,s-2); g.restore();
  }
  function Ge(cv,o){ this.cv=cv; this.o=o||{}; this.c=null; }
  Ge.prototype={
    size:function(){var s=this.cv.clientWidth||this.o.size||160,r=Math.min(3,window.devicePixelRatio||1); if(this.cv.width!==Math.round(s*r)){this.cv.width=this.cv.height=Math.round(s*r)} var g=this.cv.getContext('2d'); g.setTransform(r,0,0,r,0,0); return [g,s]},
    draw:function(k,mode){
      var a=this.size(),g=a[0],s=a[1],Z=get(this.c); g.clearRect(0,0,s,s); grid(g,s,this.o.mi!==false); if(!Z) return;
      var f=s*.9/512; g.save(); g.translate(s*.05,s*.04); g.scale(f,f);
      if(mode==='miao'){ g.fillStyle='#fbe3e0'; g.fill(Z.all); g.strokeStyle='#e58d88'; g.lineWidth=1.6/f; g.stroke(Z.all) }
      g.fillStyle=this.o.color||'#1f2329'; part(g,Z,k); g.restore(); this.f=f; this.s=s;
    },
    set:function(c,write){ this.c=c; this.stop(); if(write&&!matchMedia('(prefers-reduced-motion:reduce)').matches) this.write(); else this.draw(99) },
    stop:function(){ cancelAnimationFrame(this.r); this.off&&this.off(); this.off=null },
    write:function(done){
      var me=this,Z=get(this.c),t0=null; this.stop(); if(!Z) return this.draw(0);
      var T=Z.md.map(function(m){return 130+m[m.length-1][2]*1.05}), n=0, acc=0;
      (function fr(t){ if(t0===null) t0=t; var e=t-t0; while(n<Z.n&&e>acc+T[n]+70){acc+=T[n]+70;n++}
        me.draw(n>=Z.n?99:n+Math.max(0,Math.min(1,(e-acc)/T[n]))); if(n<Z.n) me.r=requestAnimationFrame(fr); else done&&done() })(performance.now());
    },
    // 描红：照着写。每一笔和中线比一比，差不多就算
    miao:function(done,onstroke){
      var me=this,Z=get(this.c),k=0,pts=null,miss=0,cv=this.cv; this.stop(); if(!Z) return; me.draw(0,'miao'); hint();
      function hint(){ var m=Z.md[k]; if(!m) return; var g=cv.getContext('2d'),f=me.f,s=me.s; g.save(); g.translate(s*.05,s*.04); g.scale(f,f); g.fillStyle='#d3222c'; g.beginPath(); g.arc(m[0][0],m[0][1],13,0,7); g.fill(); g.fillStyle='#fff'; g.font='500 19px sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(k+1,m[0][0],m[0][1]+1); g.restore() }
      function xy(e){var b=cv.getBoundingClientRect(),q=me.s/b.width;return [((e.clientX-b.left)*q-me.s*.05)/me.f,((e.clientY-b.top)*q-me.s*.04)/me.f]}
      function dn(e){ e.preventDefault(); try{cv.setPointerCapture(e.pointerId)}catch(_){} pts=[xy(e)] }
      function mv(e){ if(!pts) return; e.preventDefault(); var p=xy(e),a=pts[pts.length-1],g=cv.getContext('2d'),s=me.s; pts.push(p); g.save(); g.translate(s*.05,s*.04); g.scale(me.f,me.f); g.strokeStyle='rgba(31,35,41,.75)'; g.lineWidth=26; g.lineCap='round'; g.beginPath(); g.moveTo(a[0],a[1]); g.lineTo(p[0],p[1]); g.stroke(); g.restore() }
      function up(){ if(!pts) return; var ok=match(pts,Z.md[k])||miss>=2; pts=null; if(ok){k++;miss=0} else miss++; me.draw(k,'miao'); onstroke&&onstroke(k,Z.n,ok); if(k>=Z.n){me.stop();me.draw(99);done&&done()} else hint() }
      cv.addEventListener('pointerdown',dn); cv.addEventListener('pointermove',mv); cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',up); cv.style.touchAction='none'; cv.style.cursor='crosshair';
      this.off=function(){cv.removeEventListener('pointerdown',dn);cv.removeEventListener('pointermove',mv);cv.removeEventListener('pointerup',up);cv.removeEventListener('pointercancel',up);cv.style.touchAction='';cv.style.cursor=''};
      this.auto=function(){ k=Z.n; me.stop(); me.write(function(){done&&done()}) };
    }
  };
  function match(p,m){
    var a=p[0],b=p[p.length-1],s=m[0],e=m[m.length-1],L=e[2],d=function(x,y){return Math.hypot(x[0]-y[0],x[1]-y[1])};
    if(L<60) return d(a,s)<95;
    if(d(a,s)>105||d(b,e)>115||d(a,s)>d(a,e)+30) return false;
    var sum=0; p.forEach(function(q){var t=1e9;for(var i=1;i<m.length;i++){var x=m[i-1],y=m[i],vx=y[0]-x[0],vy=y[1]-x[1],u=((q[0]-x[0])*vx+(q[1]-x[1])*vy)/(vx*vx+vy*vy||1);u=u<0?0:u>1?1:u;t=Math.min(t,Math.hypot(q[0]-x[0]-u*vx,q[1]-x[1]-u*vy))} sum+=t}); return sum/p.length<62;
  }
  window.Bihua={get:get,part:part,grid:grid,Ge:Ge};
})();
