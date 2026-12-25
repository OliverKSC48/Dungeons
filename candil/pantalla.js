// CANDIL · pantalla: dibujo, luz, entrada (ratón, táctil, mando), menús y bucle.
'use strict';
const cv=$('c'),cx=cv.getContext('2d');let VW=640,VH=360,SC=2,DPR=1,wc=cnv(1,1),wx=wc.getContext('2d'),tc=cnv(1,1),tx=tc.getContext('2d'),lc=cnv(1,1),lx=lc.getContext('2d');
function resize(){DPR=window.devicePixelRatio||1;const w=Math.max(200,innerWidth)*DPR,h=Math.max(200,innerHeight)*DPR,t=inp.mode=='touch';SC=Math.max(1,Math.round(Math.min(w/(t?240:420),h/(t?240:300))),t?Math.round(20*DPR/T):1);VW=Math.ceil(w/SC);VH=Math.ceil(h/SC);
 for(const c of[cv,wc,tc]){c.width=VW;c.height=VH}cv.style.width=VW*SC/DPR+'px';cv.style.height=VH*SC/DPR+'px';for(const c of[cx,wx,tx])c.imageSmoothingEnabled=false;if(S&&P&&paused)draw()}
addEventListener('resize',resize);

// ---------- fondo ----------
const hills=[['#7f8fc4','#262a58',34,58],['#5a6fae','#1d2149',46,40],['#8a5c98','#221a42',40,16]].map(([d,n,amp,base],l)=>[d,n].map(col=>{const c=cnv(1024,170),x=c.getContext('2d');x.fillStyle=col;for(let i=0;i<1024;i++){const a=i/1024*6.2832;let h=base+amp*(.5+.28*Math.sin(a*(3+l)+l*2)+.16*Math.sin(a*(7+l*2)+1)+.07*Math.sin(a*(19+l)));x.fillRect(i,170-h|0,1,h+1);if(l==2&&i%19<11){const k=i%19-5,t=5+hash(i/19|0,3)*13;if(k==0)x.fillRect(i,170-h-t|0,2,t+2);const r=Math.sqrt(Math.max(0,36-k*k))*.7;x.fillRect(i,170-h-t-r|0,1,r+2)}}return c}));
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),css=c=>`rgb(${c.map(v=>v|0)})`;
function sky(g,t,camX,deep,time){const n=ss(.56,.67,t)*(1-ss(.94,1,t)),dk=Math.max(ss(.47,.57,t)*(1-ss(.6,.68,t)),1-ss(0,.06,t),ss(.93,.98,t));
 let a=mix([72,158,196],[14,14,44],n),b=mix([255,226,178],[52,44,96],n);a=mix(a,[92,62,132],dk*.7);b=mix(b,[255,140,98],dk*.8);a=mix(a,[20,12,30],deep);b=mix(b,[20,12,30],deep);
 const q=40;for(let i=0;i<q;i++){g.fillStyle=css(mix(a,b,Math.min(1,i/(q-3))));g.fillRect(0,Math.floor(VH*i/q),VW,Math.ceil(VH/q)+1)}
 if(deep<1){if(n>.05)for(let i=0;i<90;i++){g.globalAlpha=n*(1-deep)*(.4+.6*Math.abs(Math.sin(time/50+i*3)));g.fillStyle=i%7?'#dfe6ff':'#ffd8a8';const s=i%11?1:2;g.fillRect(hash(i,1)*VW|0,hash(i,2)*VH*.6|0,s,s)}
  g.globalAlpha=1-deep;const orb=(p,r,c1,c2,ring)=>{if(p<0||p>1)return;const x=VW*(.05+p*.9)|0,y=VH*.62-Math.sin(p*3.14)*VH*.48|0;for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt(r*r-j*j));g.fillStyle=c1;g.fillRect(x-w,y+j,w*2,1);if(j>-r+3&&j<r-3){const v=Math.round(Math.sqrt((r-3)*(r-3)-j*j));g.fillStyle=c2;g.fillRect(x-v,y+j,v*2-2,1)}}if(ring){g.fillStyle='#ffd8a8';g.fillRect(x-r-6,y+1,r*2+12,2)}};
  orb(t/.62,13,'#ffd06a','#fff3c8');orb((t-.6)/.38,10,'#8f8fd0','#d0d4ff',1);orb((t-.66)/.32,4,'#d88a98','#ffc0b0');
  hills.forEach((h,l)=>{const o=((camX*(.06+l*.09))%1024+1024)%1024,y=VH-150+l*18;for(let x=-o;x<VW;x+=1024){g.globalAlpha=1-deep;g.drawImage(h[0],x|0,y);if(n>0){g.globalAlpha=n*(1-deep);g.drawImage(h[1],x|0,y)}}});g.globalAlpha=1}}

// ---------- trozos de terreno ----------
const tt=cnv(T,T),tg=tt.getContext('2d');
function chunk(X,Y){const k=Y*64+X;let c=chunks.get(k);if(c&&!c.d){return c.c}if(!c){if(chunks.size>70)for(const q of chunks.keys()){chunks.delete(q);if(chunks.size<50)break}c={c:cnv(192,192)};chunks.set(k,c)}c.d=0;const g=c.c.getContext('2d');g.clearRect(0,0,192,192);
 for(let j=0;j<16;j++)for(let i=0;i<16;i++){const x=X*16+i,y=Y*16+j;if(!inb(x,y))continue;const px=i*T,py=j*T,id=at(x,y),t=TD[id],w=wall[y*W+x];
  const op=(a,b)=>{const q=at(a,b);return TD[q].solid&&!TD[q].clear},v=hash(x,y,3)*4|0;
  if(w){g.drawImage(TEX[WD[w]][v],px,py);g.fillStyle=w>3&&w<6?'#241a3888':'#140d28c0';g.fillRect(px,py,T,T);g.fillStyle='#120a2055';if(op(x,y-1))g.fillRect(px,py,T,3);if(op(x-1,y))g.fillRect(px,py,2,T);if(op(x+1,y))g.fillRect(px+10,py,2,T)}
  if(!TEX[id])continue;if(!t.solid||t.clear){g.drawImage(TEX[id][v],px,py);continue}
  tg.clearRect(0,0,T,T);tg.drawImage(TEX[id][v],0,0);const u=!op(x,y-1),d=!op(x,y+1),l=!op(x-1,y),r=!op(x+1,y),q=t.ramp||TD[t.base||STONE].ramp,R=(f,a,b,w=1,h=1)=>{tg.fillStyle=f;tg.fillRect(a,b,w,h)};
  if(u&&id!=PLANK&&id!=BRICK)R(q[3],0,1,12,1);if(d)R(q[0],0,10,12,1);
  if(id==GRASS||id==MYC&&u){const G=id==GRASS?['#1f7f86','#3fbfae','#7fe8d0']:['#7a3f9c','#a565c9','#d8a0f0'];if(u){R(G[1],0,0,12,4);R(G[2],0,1,12,1);for(let a=0;a<12;a+=2)R(G[a%4?1:0],a,4,2,1+hash(x*12+a,y)*3|0)}if(l&&id==GRASS){R(G[1],0,0,2,12);R(G[0],2,2,1,8)}if(r&&id==GRASS){R(G[1],10,0,2,12);R(G[0],9,2,1,8)}}
  tg.fillStyle=OUT;if(u)tg.fillRect(0,0,12,1);if(d)tg.fillRect(0,11,12,1);if(l)tg.fillRect(0,0,1,12);if(r)tg.fillRect(11,0,1,12);
  if(id!=PLANK&&id!=BRICK){if(u&&l){tg.clearRect(0,0,2,1);tg.clearRect(0,0,1,2);R(OUT,1,1)}if(u&&r){tg.clearRect(10,0,2,1);tg.clearRect(11,0,1,2);R(OUT,10,1)}if(d&&l){tg.clearRect(0,11,2,1);tg.clearRect(0,10,1,2);R(OUT,1,10)}if(d&&r){tg.clearRect(10,11,2,1);tg.clearRect(11,10,1,2);R(OUT,10,10)}}
  g.drawImage(tt,px,py)}
 return c.c}

// ---------- luz RGB por casilla, suavizada al ampliar ----------
let LW=0,LH=0,LX=0,LY=0,L=[],LD,li;const M=15;
function light(){const x0=Math.floor(cam.l/T)-M,y0=Math.floor(cam.t/T)-M,w=Math.ceil(VW/T)+2*M+2,h=Math.ceil(VH/T)+2*M+2;if(w!=LW||h!=LH){LW=w;LH=h;L=[0,1,2].map(()=>new Float32Array(w*h));LD=new Float32Array(w*h);lc.width=w;lc.height=h;li=lx.createImageData(w,h)}LX=x0;LY=y0;
 const n=night(),dk=Math.max(0,1-Math.abs(S.t-.58)/.07,1-Math.min(S.t,1-S.t)/.05),sk=mix(mix([1,1,1],[.2,.25,.42],n),[1,.72,.6],dk*.5),[A,B,C]=L;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=x0+i,y=y0+j,q=j*w+i;let r=0,g=0,b=0,d=.89;if(!inb(x,y)){d=.6;if(y<0){[r,g,b]=sk}}else{const k=y*W+x,t=TD[tile[k]];if(t.solid&&!t.clear)d=.66;else{if(!wall[k]&&y<82)[r,g,b]=sk;if(liq[k]){d=.8;if(liq[k]&16){r=1;g=.5;b=.2}}}if(t.light){r=Math.max(r,t.light[0]);g=Math.max(g,t.light[1]);b=Math.max(b,t.light[2])}if(tile[k]==BRAZ&&S.won){r=1.6;g=1.3;b=.8}}A[q]=r;B[q]=g;C[q]=b;LD[q]=d}
 const pt=(px,py,r,g,b)=>{const fx=px/T-.5,fy=py/T-.5,X=Math.floor(fx),Y=Math.floor(fy);for(let j=0;j<2;j++)for(let i=0;i<2;i++){const a=X+i-x0,c=Y+j-y0;if(a<0||c<0||a>=w||c>=h)continue;const k=.89**(Math.abs(fx-X-i)+Math.abs(fy-Y-j)),q=c*w+a;A[q]=Math.max(A[q],r*k);B[q]=Math.max(B[q],g*k);C[q]=Math.max(C[q],b*k)}};
 if(!P.dead){const p=(has('lente')?1.6:1.05)*(P.dark?.25:1);pt(P.x+4,P.y+5,p,p*.84,p*.58)}for(const s of shots){const c=s.k=='centella'?[.7,.4,.9]:s.k=='orbe'?[.3,.6,.65]:s.k=='flecha'||s.k=='ceniza'?0:[.8,.45,.2];c&&pt(s.x,s.y,...c)}for(const m of mobs)if(m.k=='medusa')pt(m.x+7,m.y+7,.25,.5,.55);else if(m.k=='caldera')pt(m.x+21,m.y+28,1,.55,.2);else if(m.k=='reina')pt(m.x+22,m.y+14,.7,.5,.6);else if(m.k=='sala')pt(m.x+11,m.y+5,.5,.25,.1);
 for(const a of L)for(let p=0;p<2;p++){for(let j=0;j<h;j++){for(let i=1,q=j*w+1;i<w;i++,q++){const v=a[q-1]*LD[q];if(v>a[q])a[q]=v}for(let i=w-2,q=j*w+w-2;i>=0;i--,q--){const v=a[q+1]*LD[q];if(v>a[q])a[q]=v}}for(let q=w;q<w*h;q++){const v=a[q-w]*LD[q];if(v>a[q])a[q]=v}for(let q=w*(h-1)-1;q>=0;q--){const v=a[q+w]*LD[q];if(v>a[q])a[q]=v}}
 const D=li.data;for(let q=0;q<w*h;q++){D[q*4]=Math.min(255,A[q]*330+5);D[q*4+1]=Math.min(255,B[q]*330+5);D[q*4+2]=Math.min(255,C[q]*330+11);D[q*4+3]=255}lx.putImageData(li,0,0);
 for(let j=M;j<h-M;j++)for(let i=M;i<w-M;i++)if(A[j*w+i]+C[j*w+i]>.22){const x=x0+i,y=y0+j;if(inb(x,y))seen[y*W+x]=1}}

// ---------- dibujo de la escena ----------
const spr=(g,s,x,y,f=1,w=0)=>g.drawImage(w?(f>0?s.w:s.wl):f>0?s.r:s.l,Math.round(x)-1,Math.round(y)-1);
function drawPlayer(g,x,y,o){ // también se usa en el menú
 const f=o.f,mv=o.g&&Math.abs(o.vx)>.4,ph=o.an,b=mv?Math.abs(Math.sin(ph*1.5))*1.6|0:!o.vx&&(o.tick>>5)%2?1:0;g.save();g.translate(Math.round(x),Math.round(y));if(f<0)g.scale(-1,1);
 const leg=(k,c)=>{const s=mv?Math.sin(ph*1.5+k*3.14):0,lift=o.g?Math.max(0,s*2)|0:k?2:0,dx=o.g?Math.round(s*2.4):k?2:-2;g.fillStyle=OUT;g.fillRect(-3+k*3+dx,16-lift,4,6);g.fillStyle=c;g.fillRect(-2+k*3+dx,16-lift,2,4);g.fillStyle='#b9694f';g.fillRect(-2+k*3+dx,19-lift,3,2)};
 leg(0,'#3b3a7c');leg(1,'#4d4c96');const lean=o.g?0:1;
 g.drawImage(PON[o.ar||0].r,-6,8+b*.5|0);g.drawImage((o.dark?HEADOFF:HEAD).r,-6+lean,-1+b);
 const it=o.it;if(it){const u=o.sw>0,p=u?1-o.sw/o.swN:0;let a;g.translate(1,12);
  if(it.tool=='arco'||it.tool=='vara'){a=u?(f>0?o.swA:Math.PI-o.swA):.3;g.rotate(a+(it.tool=='arco'?.785:.785));g.drawImage(ICON[it.k].s.r,it.tool=='arco'?-4:-1,it.tool=='arco'?-10:-13)}
  else if(it.tool){a=u?-1.5+2.7*(1-(1-p)**2):.55;g.rotate(a);g.drawImage(ICON[it.k].s.r,-1,-14);if(u&&it.tool=='espada'&&p<.8){g.globalAlpha=.35*(1-p);g.fillStyle=TIER[it.tier].c[2];for(let i=0;i<7;i++)g.fillRect(8+i*.6,-15-i*.4+i*2,3,2);g.globalAlpha=1}}
  else{const c=ICON[it.k].c;g.drawImage(c,2,-6-(u?Math.sin(p*3.14)*4:0),9,9)}
  g.setTransform(1,0,0,1,0,0);g.translate(Math.round(x),Math.round(y));if(f<0)g.scale(-1,1)}
 g.fillStyle=OUT;g.fillRect(-1,11+b,5,4);g.fillStyle='#ffd0a8';g.fillRect(2,12+b,2,2);g.fillStyle=(['#3fbfae','#b9694f','#e0774c','#39b0e6','#ffc03a'])[o.ar||0];g.fillRect(-1,12+b,3,2);g.restore()}
function draw(){
 const g=wx;cam.x=lerp(cam.x,P.x+4+P.vx*16,.12);cam.y=lerp(cam.y,P.y+4+(inp.d&&P.g?30:0),.14);const sh=cam.sh>.5?cam.sh:0;
 cam.l=Math.round(clamp(cam.x-VW/2,T,W*T-T-VW)+rnd(-sh,sh)*.6);cam.t=Math.round(clamp(cam.y-VH/2,-400,H*T-VH)+rnd(-sh,sh)*.6);const l=cam.l,t=cam.t;
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,VW,VH);
 for(let Y=Math.max(0,Math.floor(t/192));Y<=(t+VH)/192&&Y*16<H;Y++)for(let X=Math.max(0,Math.floor(l/192));X<=(l+VW)/192;X++)g.drawImage(chunk(X,Y),X*192-l,Y*192-t);
 const x0=Math.floor(l/T),y0=Math.floor(t/T),x1=x0+Math.ceil(VW/T)+1,y1=y0+Math.ceil(VH/T)+1,wind=S.tick/40;
 for(let y=y0-1;y<=y1+3;y++)for(let x=x0-3;x<=x1+3;x++){if(!inb(x,y))continue;const id=tile[y*W+x];if(!id||!TD[id].obj&&id!=LOGT)continue;const px=x*T-l+6,py=y*T-t+12;
  if(id==LOGT){const c=CANOPY[biome(x)][hash(x,1)*2|0].r;g.drawImage(c,px-(c.width>>1)+Math.round(Math.sin(wind+x)*.8),py-c.height+7);continue}
  let s=OBJ[id];if(id==PLANT){const b=biome(x);s=b=='meadow'?PLANTS[hash(x,y)*4|0]:PLANTB[b]}const c=hash(x,y)>.5&&id!=BED?s.r:s.l,fl=id==TORCH&&!isSolid(x,y+1)?-1:1;g.drawImage(c,px-(c.width>>1)+(id==PLANT?Math.round(Math.sin(wind*1.4+x*.7)*.6):0),py-c.height+fl);
  if(id==TORCH&&!paused&&Math.random()<.02)parts.push({x:x*T+6,y:y*T+2,vx:rnd(-.2,.2),vy:-.5,c:'#ffc552',t:20,s:1});
  if(id==BRAZ&&S.won)for(let i=0;i<9;i++){const h=8+Math.abs(Math.sin(S.tick/7+i*1.7))*16;g.fillStyle=['#ff7a3a','#ffc552','#fff3a8'][i%3];g.fillRect(px-11+i*2.5|0,py-13-h*(i%3?.8:1)|0,4,h)}}
 // gancho, objetos, seres
 const hk=P.hook;if(hk){const dx=hk.x-P.x-4,dy=hk.y-P.y-12,n=Math.hypot(dx,dy)/3|0;for(let i=0;i<n;i++){g.fillStyle=i%2?'#7a3b36':'#4fd0bd';g.fillRect(P.x+4+dx*i/n-l|0,P.y+12+dy*i/n-t|0,2,2)}g.fillStyle='#ffb07a';g.fillRect(hk.x-l-2|0,hk.y-t-2|0,5,5)}
 for(const e of drops){const c=ICON[e.k].c;g.drawImage(c,Math.round(e.x-l-1),Math.round(e.y-t-2+Math.sin(e.t/14)*1.2),10,10)}
 if(npc)spr(g,SPR.topo[npc.vx?(npc.a>>3)%2:0],npc.x-l-2,npc.y-t,npc.f);
 for(const m of mobs){const s=SPR[m.k],f=m.k=='caldera'?(m.op?1:0):(m.a>>(m.k=='polilla'?2:m.k=='reina'?3:4))%2,q=s[f],w=q.r.width-2,h=q.r.height-2,X=m.x-l+(m.w-w)/2,Y=m.y-t+m.h-h+(m.k=='reina'?6:0);
  if(m.st>0&&m.k=='escarabajo'){g.save();g.translate(m.x+8-l|0,m.y+6-t|0);g.rotate(Math.round(m.a*m.f*.35/.785)*.785);g.drawImage(m.fl?q.w:q.r,-9,-7);g.restore()}else spr(g,q,X,Y,m.f,m.fl>3);
  if(m.hp<MD[m.k].hp&&!MD[m.k].boss){g.fillStyle=OUT;g.fillRect(m.x-l|0,m.y-t-6|0,m.w,3);g.fillStyle='#ff6a62';g.fillRect((m.x-l|0)+1,(m.y-t-6|0)+1,(m.w-2)*m.hp/MD[m.k].hp,1)}}
 if(!P.dead&&(P.inv<=0||P.inv>95||P.inv%8<5)){const s=sel();drawPlayer(g,P.x+4.5-l,P.y-t-1,{...P,tick:S.tick,it:s&&IT[s.k],ar:S.eq[0]?IT[S.eq[0].k].tier+1:0})}
 for(const s of shots){const x=s.x-l,y=s.y-t;if(s.k=='flecha'){g.save();g.translate(x|0,y|0);g.rotate(Math.atan2(s.vy,s.vx));g.fillStyle='#e39c74';g.fillRect(-7,0,9,1);g.fillStyle='#fff1d6';g.fillRect(2,-1,3,3);g.fillStyle='#ff7a66';g.fillRect(-8,-1,3,3);g.restore()}else{const c=SHC[s.k],r=s.k=='centella'?2:3;g.fillStyle=OUT;g.fillRect(x-r-1|0,y-r|0,r*2+3,r*2+1);g.fillRect(x-r|0,y-r-1|0,r*2+1,r*2+3);g.fillStyle=c[0];g.fillRect(x-r|0,y-r|0,r*2+1,r*2+1);g.fillStyle=c[1];g.fillRect(x-1|0,y-1|0,2,2)}}
 for(const p of parts){g.fillStyle=p.c;g.fillRect(p.x-l|0,p.y-t|0,p.s,p.s)}
 // líquidos
 for(let y=Math.max(0,y0);y<=y1&&y<H;y++)for(let x=Math.max(0,x0);x<=x1&&x<W;x++){const v=liq[y*W+x];if(!v)continue;const lv=v&16,up=y&&liq[(y-1)*W+x],n=up?12:Math.max(2,(v&15)*1.5|0),X=x*T-l,Y=y*T-t+12-n;g.fillStyle=lv?'#e8502ae6':'#2f8fc099';g.fillRect(X,Y,T,n);if(!up){g.fillStyle=lv?'#ffd86a':'#a5f0f8cc';g.fillRect(X,Y+(Math.sin(S.tick/18+x)>.3?1:0),T,1)}else if(lv&&hash(x,y,S.tick>>5)>.9){g.fillStyle='#ffb03a';g.fillRect(X+4,Y+4,3,2)}}
 if(P.dig){const X=P.dig.x*T-l,Y=P.dig.y*T-t;g.fillStyle='#1a1129';const n=P.dig.p*9|0;for(let i=0;i<=n;i++)g.fillRect(X+1+hash(i,1)*9|0,Y+1+hash(i,2)*9|0,1+i%3,1+(i+1)%2)}
 // luz sobre el mundo, conservando la transparencia del cielo
 if(S.tick%2==0||!L.length||paused)light();tx.globalCompositeOperation='copy';tx.drawImage(wc,0,0);g.globalCompositeOperation='multiply';g.imageSmoothingEnabled=true;g.drawImage(lc,LX*T-l,LY*T-t,LW*T,LH*T);g.imageSmoothingEnabled=false;g.globalCompositeOperation='destination-in';g.drawImage(tc,0,0);g.globalCompositeOperation='source-over';
 sky(cx,S.t,l,ss(74,92,(t+VH/2)/T),S.tick);cx.drawImage(wc,0,0);
 if(S.won){const X=S.braz[0]*T+6-l,Y=S.braz[1]*T-t-6;cx.save();cx.globalCompositeOperation='lighter';cx.fillStyle='#ffc55222';for(const s of[0,3.14]){const a=S.tick/150+s;cx.beginPath();cx.moveTo(X,Y);cx.lineTo(X+Math.cos(a-.09)*900,Y+Math.sin(a-.09)*260);cx.lineTo(X+Math.cos(a+.09)*900,Y+Math.sin(a+.09)*260);cx.fill()}cx.restore()}
 // cursor de casilla
 const s=sel(),it=s&&IT[s.k];if(it&&!P.dead&&(it.tool=='pico'||it.place||it.wall||it.tool=='mazo')&&(inp.mode=='mouse'||inp.use||inp.mode=='pad')){const r=inp.mode=='touch'?P.tg:reachTile(inp.wx,inp.wy,it.tool=='pico');if(r){const d=Math.hypot(r[0]*T+6-P.x-4,r[1]*T+6-P.y-9);if(d<96){const X=r[0]*T-l,Y=r[1]*T-t;if(isT()){cx.strokeStyle=OUT;cx.lineWidth=4;cx.strokeRect(X-1,Y-1,14,14);cx.strokeStyle='#ffe48a';cx.lineWidth=2;cx.strokeRect(X-1,Y-1,14,14);if(P.dig){cx.fillStyle=OUT;cx.fillRect(X-3,Y-9,18,5);cx.fillStyle='#ffc552';cx.fillRect(X-2,Y-8,16*Math.min(1,P.dig.p)|0,3)}}else{cx.strokeStyle='#ffe48acc';cx.lineWidth=1;cx.strokeRect(X+.5,Y+.5,11,11)}}}}
 if(inp.mode=='pad'){cx.fillStyle='#fff1d6';cx.fillRect(inp.wx-l-3|0,inp.wy-t|0,7,1);cx.fillRect(inp.wx-l|0,inp.wy-t-3|0,1,7)}
 cx.font='600 10px "Pixelify Sans",sans-serif';cx.textAlign='center';for(const n of nums){const x=n.x-l|0,y=n.y-t|0;cx.globalAlpha=Math.min(1,n.l/12);cx.fillStyle=OUT;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])cx.fillText(n.t,x+a,y+b);cx.fillStyle=n.c;cx.fillText(n.t,x,y)}cx.globalAlpha=1;cx.textAlign='left'}
let mt=0;function drawMenu(){mt++;sky(cx,.555,mt*.6,0,mt);const y=VH-34;cx.fillStyle='#221a42';cx.fillRect(0,y,VW,40);for(let x=0;x<VW;x+=T){cx.drawImage(TEX[SOIL][x/T%4],x,y);cx.drawImage(TEX[SOIL][(x/T+2)%4],x,y+T);cx.drawImage(TEX[SOIL][(x/T+1)%4],x,y+2*T);cx.fillStyle='#3fbfae';cx.fillRect(x,y,T,4);cx.fillStyle='#7fe8d0';cx.fillRect(x,y+1,T,1);if(hash(x,2)>.4)cx.drawImage(PLANTS[x/T%4].r,x-1,y-10)}
 const X=VW*.13|0,F=VW*.86|0;for(let j=0;j<12;j++)for(let i=-2;i<3;i++)cx.drawImage(TEX[BRICK][(i+j+9)%4],F+i*T,y-T-j*T);cx.drawImage(OBJ[BRAZ].r,F-8,y-13*T-3);
 for(const[a,h,k]of[[VW*.05,7,0],[VW*.24,5,1],[VW*.72,6,0]]){for(let j=0;j<h;j++)cx.drawImage(TEX[LOG][j%4],a|0,y-T-j*T);cx.drawImage(CANOPY.meadow[k].r,(a|0)-24,y-h*T-26)}
 cx.save();cx.globalAlpha=.18+.03*Math.sin(mt/20);cx.fillStyle='#ffd87a';for(const r of[30,20,11]){cx.beginPath();cx.arc(X+30,y-20,r,0,7);cx.fill()}cx.restore();drawPlayer(cx,X+30,y-21,{f:1,vx:0,g:1,an:0,tick:mt,it:IT.pico1,sw:0})}

// ---------- HUD ----------
const isT=()=>inp.mode=='touch';
const slot=(s,a,on,i)=>`<button class="s${on?' on':''}" ${a} aria-label="${s?IT[s.k].n+' '+s.n:'Vacío'}">${s?`<i style="background-image:url(${ICON[s.k].url})"></i>${s.n>1?`<u>${s.n}</u>`:''}`:''}${i?`<small>${i}</small>`:''}</button>`;
let hk0='';function hud(f){if(f||S.dirty||hk0!=S.sel){hk0=S.sel;S.dirty=0;$('hot').innerHTML=S.inv.slice(0,10).map((s,i)=>slot(s,`data-h="${i}"`,i==S.sel,isT()?0:(i+1)%10+'')).join('');const s=sel();$('name').textContent=s?IT[s.k].n:'';$('anub').style.backgroundImage=s?`url(${ICON[s.k].url})`:''}
 $('hpb').style.width=S.hp/S.mhp*100+'%';$('hpt').textContent=S.hp+' / '+S.mhp;$('oib').style.width=S.oil+'%';const m=(S.t*24*60+360)%1440|0;const i=`<span>${String(m/60|0).padStart(2,'0')}:${String((m%60/10|0)*10).padStart(2,'0')}</span><span style="color:#ffc552">${S.coins} chispas</span>`;if($('info').h!=i)$('info').innerHTML=$('info').h=i;
 $('boss').hidden=!boss;if(boss){$('bossn').textContent=MD[boss.k].n;$('bossb').style.width=Math.max(0,boss.hp/MD[boss.k].hp*100)+'%'}
 const a=!paused&&!P.dead&&nearAct(),b=$('act');b.hidden=!a;if(a){const t=a[3]+(isT()?'':inp.mode=='pad'?' (X)':' (E)');if(b.textContent!=t)b.textContent=t}$('bh').hidden=!has('gancho')}
$('hot').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-h]');if(b){S.sel=+b.dataset.h;hud(1)}});
$('act').onclick=()=>interact();$('bmap').onclick=()=>openUI('map');$('binv').onclick=()=>openUI('inv');$('bpau').onclick=()=>openUI('pause');

// ---------- ventanas ----------
let info='',last=null;const X_=`<button data-x="close">Cerrar</button>`;
function openUI(m){if(!S||P.dead)return;uiMode=m;paused=m;info='';inp.use=inp.st=inp.l=inp.r=inp.u=inp.d=inp.jump=0;$('ui').hidden=false;stations();render();$('win').scrollTop=0}
function closeUI(){if(held&&S){give(held.k,held.n);held=null}uiMode=null;$('ui').hidden=true;$('held').hidden=true;if(paused!='menu')paused=null;if(S&&P)hud(1)}
const invG=()=>`<div class="g">${S.inv.map((s,i)=>slot(s,`data-c="inv" data-i="${i}"`,i==S.sel)).join('')}</div>`;
const descOf=k=>{const i=IT[k];return`<b>${i.n}</b>${i.dmg?' · Daño '+i.dmg:''}${i.armor?' · Defensa '+i.armor:''}${i.d?'<br>'+i.d:''}`};
const HELP=`<h3>Teclado y ratón</h3><div class="keys"><b>A D</b><span>Moverte</span><b>Espacio</b><span>Saltar</span><b>S</b><span>Bajar de un andamio</span><b>Clic</b><span>Usar lo que llevas: cavar, colocar, atacar</span><b>1–0, rueda</b><span>Elegir objeto</span><b>E / clic der.</b><span>Abrir baúl, comerciar, descansar</span><b>I / Tab</b><span>Mochila y fabricación</span><b>Q</b><span>Gancho</span><b>M</b><span>Mapa</span></div>
<h3>Pantalla táctil</h3><div class="keys"><b>Joystick izquierdo</b><span>Moverte; hacia arriba, saltar</span><b>Joystick derecho</b><span>Usar lo que llevas en esa dirección: cavar, colocar o atacar. De lado cava un túnel, abajo un pozo y en diagonal una escalera</span><b>Tocar un bloque</b><span>Romperlo o colocar ahí; no hace falta acertar justo</span><b>Botón ↑</b><span>Saltar</span></div>
<h3>Mando</h3><div class="keys"><b>Sticks</b><span>Moverte y apuntar</span><b>A / RT / LT</b><span>Saltar, usar, gancho</span><b>LB RB</b><span>Cambiar objeto</span><b>X / Y</b><span>Interactuar, mochila</span><b>Atrás / Start</b><span>Mapa, pausa</span></div>
<h3>Consejos</h3><p style="margin:0">Tu cabeza alumbra, pero se apaga bajo el agua. Los farolitos evitan que salgan criaturas cerca. De noche la superficie es peligrosa.</p>`;
function render(){if(!uiMode)return;const w=$('win'),sc=w.querySelector('.rl')?.scrollTop||0,m=uiMode;w.className=m=='map'?'big':m=='inv'||m=='chest'||m=='shop'?'':'sm';let h='';
 if(m=='inv'||m=='chest'||m=='shop'){
  const eq=`<h3>Equipo</h3><div class="eq">${['Coraza','Accesorio','Accesorio'].map((n,i)=>`<div>${slot(S.eq[i],`data-c="eq" data-i="${i}"`)}${n}</div>`).join('')}<div style="margin-left:auto">${slot(null,'data-x="trash" title="Tirar"')}Tirar</div></div>`;
  let right;if(m=='inv'){const rs=RC.map((r,i)=>[r,i,canCraft(r)]).filter(([r,i,ok])=>ok||!r[3]||stC[r[3]]||Object.keys(r[2]).some(k=>count(k))).sort((a,b)=>b[2]-a[2]);
   right=`<h3>Fabricar</h3><div class="rl">${rs.map(([r,i,ok])=>`<button class="r${ok?'':' no'}" data-r="${i}"><span class="ic" style="flex:none;background-image:url(${ICON[r[0]].url})"></span><span>${IT[r[0]].n}${r[1]>1?' ×'+r[1]:''}<small>${Object.entries(r[2]).map(([k,n])=>{const c=count(k);return c<n?`<em>${IT[k].n} ${c}/${n}</em>`:`${IT[k].n} ${n}`}).join(', ')}${r[3]&&!stC[r[3]]?` · <em>cerca de: ${IT[r[3]].n}</em>`:''}</small></span></button>`).join('')}</div>`}
  else if(m=='chest')right=`<h3>Baúl</h3><div class="g">${S.chests[chestI].map((s,i)=>slot(s,`data-c="chest" data-i="${i}"`)).join('')}</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button data-x="all">Coger todo</button><button data-x="stash">Guardar lo repetido</button></div>`;
  else right=`<h3>Comprar · tienes ${S.coins} chispas</h3><div class="rl">${SHOP.map(([k,n,p],i)=>`<button class="r${S.coins<p?' no':''}" data-b="${i}"><span class="ic" style="flex:none;background-image:url(${ICON[k].url})"></span><span>${IT[k].n}${n>1?' ×'+n:''}</span>${p}</button>`).join('')}</div><h3>Vender</h3><button data-x="sell" class="pri">${held&&PRICE[held.k]?`Vender ${held.n} por ${held.n*PRICE[held.k]}`:'Elige un material y pulsa aquí'}</button>`;
  h=`<header><h2>${m=='inv'?'Mochila':m=='chest'?'Baúl':'Topacio, el topo mercader'}</h2>${X_}</header><div class="cols"><div>${invG()}${eq}<div id="desc">${info||(isT()?'Toca un objeto y luego el hueco donde lo quieres.':'Clic: mover. Clic derecho: coger la mitad. Mayús + clic: equipar o guardar.')}</div></div><div>${right}</div></div>`}
 if(m=='map')h=`<header><h2>Mapa</h2>${X_}</header><canvas id="mapc" width="${W}" height="${H}"></canvas><p style="margin:8px 0 0">Tú en blanco, el Gran Faro en amarillo y tu punto de regreso en rojo.</p>`;
 if(m=='pause')h=`<header><h2>Pausa</h2></header><div class="stk"><button class="pri" data-x="close">Seguir jugando</button><button data-x="help">Cómo se juega</button><button data-x="snd">Sonido: ${sndOn?'sí':'no'}</button><button data-x="menu">Guardar y salir</button></div>`;
 if(m=='help')h=`<header><h2>Cómo se juega</h2><button data-x="${S?'pause':'closeh'}">Volver</button></header>${HELP}`;
 if(m=='del')h=`<header><h2>¿Borrar la partida ${chestI+1}?</h2></header><p>No se puede recuperar.</p><div class="stk"><button data-x="delok">Borrar</button><button class="pri" data-x="closeh">Conservar</button></div>`;
 if(m=='win')h=`<header><h2>El Gran Faro arde de nuevo</h2></header><p>Has devuelto la luz a la superficie en ${Math.max(1,Math.round(S.play/3600))} minutos de aventura. El mundo sigue siendo tuyo: construye, explora y decora.</p><button class="pri" data-x="close">Seguir jugando</button>`;
 w.innerHTML=h;const rl=w.querySelector('.rl');if(rl)rl.scrollTop=sc;if(m=='map')drawMap();
 const H0=$('held');H0.hidden=!held;if(held)H0.innerHTML=`<i style="background-image:url(${ICON[held.k].url})"></i>${held.n>1?`<u>${held.n}</u>`:''}`}
function drawMap(){const c=$('mapc'),g=c.getContext('2d'),d=g.createImageData(W,H),rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),tm=TD.map(t=>t.map?rgb(t.map):null),wm=WD.map(w=>w?rgb(TD[w].map).map(v=>v*.35):[110,170,200]);for(let i=0;i<W*H;i++){let p=[18,11,32];if(seen[i])p=liq[i]?(liq[i]&16?[240,90,40]:[50,130,190]):tm[tile[i]]||wm[wall[i]];d.data.set([p[0],p[1],p[2],255],i*4)}g.putImageData(d,0,0);const pt=(x,y,k)=>{g.fillStyle='#24123a';g.fillRect(x-3,y-3,7,7);g.fillStyle=k;g.fillRect(x-2,y-2,5,5)};pt(S.braz[0],S.braz[1],'#ffc552');pt(S.spawn[0],S.spawn[1],'#ff5a4a');pt(P.x/T|0,P.y/T|0,'#ffffff')}
const box=c=>c=='inv'?S.inv:c=='eq'?S.eq:S.chests[chestI];
const fits=(c,i,s)=>c!='eq'||!s||(i==0?IT[s.k].armor:IT[s.k].acc&&!S.eq.some((e,j)=>j!=i&&e&&e.k==s.k));
function clickSlot(c,i,alt,shift){const A=box(c),s=A[i];if(s)info=descOf(s.k);
 if(shift&&s&&!held){const it=IT[s.k];if(c=='inv'&&uiMode=='chest'){const l=addTo(box('chest'),s.k,s.n);A[i]=l?{k:s.k,n:l}:null}else if(c!='inv'){const l=addTo(S.inv,s.k,s.n);A[i]=l?{k:s.k,n:l}:null}else if(it.armor){A[i]=S.eq[0];S.eq[0]=s}else if(it.acc&&!has(s.k)){const j=S.eq[1]?2:1;A[i]=S.eq[j];S.eq[j]=s}}
 else if(!held){if(s){if(alt&&s.n>1){const n=Math.ceil(s.n/2);held={k:s.k,n};s.n-=n}else{held=s;A[i]=null}}}
 else if(!fits(c,i,held))info=c=='eq'&&i?'Ahí va un accesorio que no lleves ya.':'Ahí va una coraza.';
 else{info=descOf(held.k);if(s&&s.k==held.k&&IT[s.k].max>1){const n=Math.min(alt?1:held.n,999-s.n);s.n+=n;held.n-=n;if(!held.n)held=null}else if(alt&&!s&&held.n>1){A[i]={k:held.k,n:1};held.n--}else{A[i]=held;held=s||null}}
 sfx('put');S.dirty=1;render()}
$('win').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;audio();const d=b.dataset;
 if(d.c)return clickSlot(d.c,+d.i,0,e.shiftKey);if(d.r){craft(RC[d.r]);info=descOf(RC[d.r][0]);return render()}
 if(d.b){const[k,n,p]=SHOP[d.b];if(S.coins>=p){S.coins-=p;give(k,n);sfx('coin')}info=descOf(k);return render()}
 const x=d.x;if(x=='close')closeUI();if(x=='closeh'){uiMode=null;$('ui').hidden=true}if(x=='menu')toMenu();if(x=='help'||x=='pause'){uiMode=x;render()}if(x=='snd'){sndOn=!sndOn;try{localStorage.setItem('candil-snd',sndOn?'1':'0')}catch(e){}render()}
 if(x=='trash'&&held){info='Has tirado: '+IT[held.k].n;held=null;render()}if(x=='sell'&&held){const p=PRICE[held.k];if(p){S.coins+=p*held.n;held=null;sfx('coin')}else info='Topacio no compra eso.';render()}
 if(x=='all'){const A=box('chest');A.forEach((s,i)=>{if(s){const l=addTo(S.inv,s.k,s.n);A[i]=l?{k:s.k,n:l}:null}});sfx('pick');render()}if(x=='stash'){const A=box('chest');S.inv.forEach((s,i)=>{if(s&&i>9&&A.some(c=>c&&c.k==s.k)){const l=addTo(A,s.k,s.n);S.inv[i]=l?{k:s.k,n:l}:null}});sfx('put');render()}
 if(x=='delok'){try{localStorage.removeItem(KEY(chestI))}catch(e){}uiMode=null;$('ui').hidden=true;slotsUI()}});
$('win').addEventListener('contextmenu',e=>{e.preventDefault();const b=e.target.closest('[data-c]');if(b)clickSlot(b.dataset.c,+b.dataset.i,1)});
$('win').addEventListener('pointerover',e=>{const b=e.target.closest('[data-c]'),d=$('desc');if(b&&d&&!isT()){const s=box(b.dataset.c)[b.dataset.i];if(s)d.innerHTML=descOf(s.k)}});
$('ui').addEventListener('click',e=>{if(e.target==$('ui')&&S&&uiMode!='del'&&uiMode!='win')closeUI()});
function slotsUI(){$('slots').innerHTML=[0,1,2].map(i=>{const d=peek(i);return`<div><button class="go${d?' pri':''}" data-g="${i}">${d?'Continuar partida '+(i+1):'Nueva partida'}<small>${d?`${Math.round(d.S.play/3600)} min · misión ${Math.min(d.S.q+1,QUESTS.length)} de ${QUESTS.length}`:'Mundo recién creado'}</small></button>${d?`<button data-del="${i}">Borrar</button>`:''}</div>`}).join('')}
$('slots').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;audio();chunks.clear();if(b.dataset.g){const i=+b.dataset.g;if(loadW(i))start();else newGame(i);msg('')}else{chestI=+b.dataset.del;uiMode='del';$('ui').hidden=false;render()}});
$('bhelp').onclick=()=>{uiMode='help';$('ui').hidden=false;render()};

// ---------- entrada ----------
function mode(m){if(inp.mode==m)return;const r=(inp.mode=='touch')!=(m=='touch');inp.mode=m;document.body.className=m=='touch'?'touch':'';$('touch').hidden=m!='touch'||!S;if(r)resize();if(S)hud(1)}
let mx=0,my=0,aimId=null;const aim=(x,y)=>{mx=x*DPR/SC;my=y*DPR/SC};
cv.addEventListener('pointerdown',e=>{audio();mode(e.pointerType=='mouse'?'mouse':'touch');if(paused)return;aim(e.clientX,e.clientY);inp.wx=mx+cam.l;inp.wy=my+cam.t;if(e.button==2)return interact();if(e.button)return;aimId=e.pointerId;inp.use=1;inp.mag=1;inp.lock=null;inp.mx0=e.clientX;inp.my0=e.clientY;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){if(inp.mode!='mouse'&&Math.abs(e.movementX)+Math.abs(e.movementY)>2)mode('mouse');if(inp.mode=='mouse')aim(e.clientX,e.clientY)}else if(e.pointerId==aimId){aim(e.clientX,e.clientY);if(Math.hypot(e.clientX-inp.mx0,e.clientY-inp.my0)>14){inp.mx0=e.clientX;inp.my0=e.clientY;inp.mag=1;inp.lock=null}}});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(e.pointerId==aimId){inp.use=inp.st;aimId=null}});
addEventListener('pointermove',e=>{const h=$('held');h.style.left=Math.min(e.clientX,innerWidth-50)+'px';h.style.top=e.clientY+'px'});addEventListener('pointerdown',e=>{const h=$('held');h.style.left=Math.min(e.clientX,innerWidth-50)+'px';h.style.top=e.clientY+'px';if(e.pointerType=='touch'&&inp.mode!='touch')mode('touch')},true);
document.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{if(S&&!paused){S.sel=(S.sel+(e.deltaY>0?1:9))%10;hud(1)}},{passive:true});
const joy=$('joy');let jid=null;const jmove=e=>{const r=joy.getBoundingClientRect(),R=r.width/2;let x=(e.clientX-r.left-R)/R,y=(e.clientY-r.top-R)/R;const d=Math.max(1,Math.hypot(x,y));x/=d;y/=d;$('nub').style.transform=`translate(${x*R*.55}px,${y*R*.55}px)`;inp.l=x<-.28?1:0;inp.r=x>.28?1:0;inp.d=y>.65?1:0;const up=y<-.6;if(up&&!jmove.u)inp.jp=1;if(up||jmove.u)inp.jump=up?1:0;jmove.u=up};
joy.addEventListener('pointerdown',e=>{jid=e.pointerId;joy.setPointerCapture(jid);audio();jmove(e)});joy.addEventListener('pointermove',e=>e.pointerId==jid&&jmove(e));for(const n of['pointerup','pointercancel'])joy.addEventListener(n,()=>{jid=null;$('nub').style.transform='';inp.l=inp.r=inp.d=0;if(jmove.u){jmove.u=false;inp.jump=0}});
// joystick derecho: usar el objeto elegido en una dirección
const as=$('aim');let sid=null;const smove=e=>{const r=as.getBoundingClientRect(),R=r.width/2;let x=(e.clientX-r.left-R)/R,y=(e.clientY-r.top-R)/R;const d=Math.hypot(x,y);if(d>1){x/=d;y/=d}$('anub').style.transform=`translate(${x*R*.5}px,${y*R*.5}px)`;if(d>.3){inp.sx=x;inp.sy=y}};
as.addEventListener('pointerdown',e=>{if(paused)return;sid=e.pointerId;as.setPointerCapture(sid);audio();inp.sx=P.f;inp.sy=0;inp.st=inp.use=1;smove(e)});as.addEventListener('pointermove',e=>e.pointerId==sid&&smove(e));const send=()=>{sid=null;inp.st=inp.use=0;$('anub').style.transform=''};for(const n of['pointerup','pointercancel','lostpointercapture'])as.addEventListener(n,send);
const bj=$('bj');bj.addEventListener('pointerdown',e=>{bj.setPointerCapture(e.pointerId);inp.jump=inp.jp=1});for(const n of['pointerup','pointercancel'])bj.addEventListener(n,()=>inp.jump=0);$('bh').addEventListener('pointerdown',()=>inp.hook=1);
const K={KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r',KeyS:'d',ArrowDown:'d'};
addEventListener('keydown',e=>{const c=e.code;if(!S)return;if(c=='Tab'||c=='Space'||c.startsWith('Arrow'))if(!paused||c=='Tab')e.preventDefault();if(e.repeat)return;audio();
 if(paused){if(c=='Escape'||c=='KeyI'||c=='Tab'||c=='KeyM'&&uiMode=='map'||c=='KeyE'&&uiMode!='pause')if(uiMode)closeUI();return}
 if(isT())mode('mouse');if(K[c])inp[K[c]]=1;if(c=='Space'||c=='KeyW'||c=='ArrowUp')inp.jump=inp.jp=1;if(c=='KeyQ')inp.hook=1;if(c=='KeyE')interact();if(c=='KeyI'||c=='Tab')openUI('inv');if(c=='KeyM')openUI('map');if(c=='Escape'||c=='KeyP')openUI('pause');if(/^Digit\d$/.test(c)){S.sel=(+c[5]+9)%10;hud(1)}});
addEventListener('keyup',e=>{if(K[e.code])inp[K[e.code]]=0;if(['Space','KeyW','ArrowUp'].includes(e.code))inp.jump=0});
addEventListener('blur',()=>{inp.st=inp.l=inp.r=inp.d=inp.jump=inp.use=0});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S){S.pos=[P.x,P.y];if(!P.dead)save();if(!paused)openUI('pause')}});
// mando: en juego y navegando por los menús
let pb=[],pax=0,foc=null,pm=0;function pad(){let p=null;try{p=[...navigator.getGamepads()].find(Boolean)}catch(e){}if(!p)return;const b=p.buttons.map(x=>x.pressed||x.value>.4),e=i=>b[i]&&!pb[i],a=p.axes.map(v=>Math.abs(v)>.28?v:0);if(b.some(Boolean)||a.some(Boolean))mode('pad');else if(inp.mode!='pad'){pb=b;return}
 if(paused){const dx=(b[15]?1:0)-(b[14]?1:0)||Math.sign(a[0]),dy=(b[13]?1:0)-(b[12]?1:0)||Math.sign(a[1]),bs=[...document.querySelectorAll(uiMode?'#win button':'#menu button')];if(!foc||!foc.isConnected||!bs.includes(foc)){foc=pax&&bs.find(q=>q.outerHTML==pax)||bs[0]}
  if((dx||dy)&&pm<=0&&foc){pm=11;const r=foc.getBoundingClientRect();let best=null,bd=1e9;for(const q of bs){if(q==foc)continue;const s=q.getBoundingClientRect(),X=s.left+s.width/2-r.left-r.width/2,Y=s.top+s.height/2-r.top-r.height/2,m=dx?X*dx:Y*dy,o=dx?Math.abs(Y):Math.abs(X);if(m>4&&m+o*2.5<bd){bd=m+o*2.5;best=q}}if(best)foc=best}else if(!dx&&!dy)pm=0;pm--;
  document.querySelectorAll('.gp').forEach(q=>q!=foc&&q.classList.remove('gp'));if(foc){foc.classList.add('gp');if(pm==10)foc.scrollIntoView({block:'nearest'})}
  if(e(0)&&foc){const o=foc,c=o.dataset,r=o.getBoundingClientRect();$('held').style.left=r.left+'px';$('held').style.top=r.top+'px';o.click();const m=c.c?`[data-c="${c.c}"][data-i="${c.i}"]`:c.r?`[data-r="${c.r}"]`:0;if(m)foc=document.querySelector(m)}if((e(1)||e(3)||e(9))&&S&&uiMode)closeUI();else if(e(1)&&uiMode){uiMode=null;$('ui').hidden=true}}
 else{inp.l=a[0]<0||b[14]?1:0;inp.r=a[0]>0||b[15]?1:0;inp.d=a[1]>.6||b[13]?1:0;if(e(0))inp.jp=1;inp.jump=b[0]?1:0;inp.use=b[7]?1:0;if(e(6))inp.hook=1;if(e(4)||e(5)){S.sel=(S.sel+(e(5)?1:9))%10;hud(1)}if(e(2))interact();if(e(3))openUI('inv');if(e(8))openUI('map');if(e(9))openUI('pause');
  if(a[2]||a[3])pad.v=[a[2]*62,a[3]*62];else if(inp.l||inp.r)pad.v=[(inp.r-inp.l)*30,(pad.v&&Math.abs(pad.v[1])>40)?0:pad.v?pad.v[1]:0];const v=pad.v||[30,0];if(!paused){inp.wx=P.x+4+v[0];inp.wy=P.y+9+v[1]}}
 pb=b}

// ---------- bucle ----------
let lt=0,ac=0;function frame(t){requestAnimationFrame(frame);const d=Math.min(100,t-lt);lt=t;pad();if(!S){drawMenu();return}
 if(!paused){ac+=d;let n=0;while(ac>=1000/60-.5&&n++<6){ac-=1000/60;if(inp.mode!='pad'){inp.wx=mx+(cam.l||0);inp.wy=my+(cam.t||0);if(inp.st){const n=Math.hypot(inp.sx,inp.sy)||1;inp.wx=P.x+4+inp.sx/n*60;inp.wy=P.y+9+inp.sy/n*60}}step();if(paused||!S)break}if(ac>100)ac=0;if(S){draw();hud()}}else if(uiMode=='win'||S.tick<2)draw();music()}
if(matchMedia('(pointer:coarse)').matches)mode('touch');resize();slotsUI();requestAnimationFrame(frame);
