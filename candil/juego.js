// CANDIL · juego: sonido, jugador, criaturas, combate, objetos y misiones. Física a 60 pasos/s, unidades en px.
'use strict';
const $=i=>document.getElementById(i);
// ---------- sonido (todo sintetizado) ----------
let AC=null,sndOn=true,noiseB;
try{sndOn=localStorage.getItem('candil-snd')!=='0'}catch(e){}
function audio(){if(!AC)try{AC=new(window.AudioContext||window.webkitAudioContext)();noiseB=AC.createBuffer(1,AC.sampleRate*.5,AC.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){}if(AC&&AC.state=='suspended')AC.resume().catch(()=>{})}
function tone(f,f2,t,v=.1,ty='square',dl=0){if(!AC||!sndOn)return;const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+dl;o.type=ty;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),n+t);g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+.008);g.gain.exponentialRampToValueAtTime(.0008,n+t);o.connect(g).connect(AC.destination);o.start(n);o.stop(n+t+.02)}
function hissN(fr,t,v=.12){if(!AC||!sndOn)return;const s=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter(),n=AC.currentTime;s.buffer=noiseB;f.type='bandpass';f.frequency.value=fr;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0008,n+t);s.connect(f).connect(g).connect(AC.destination);s.start(n,Math.random()*.2,t)}
const SFX={dig:()=>hissN(700+Math.random()*300,.07,.22),brk:()=>{hissN(420,.14,.35);tone(160,70,.1,.08)},put:()=>tone(210,140,.07,.12,'triangle'),swing:()=>hissN(1900,.09,.07),hit:()=>{hissN(900,.09,.3);tone(240,90,.1,.1)},hurt:()=>tone(330,110,.22,.13,'sawtooth'),pick:()=>tone(660,990,.07,.05,'triangle'),coin:()=>{tone(980,980,.05,.04);tone(1320,1320,.09,.04,'square',.05)},jump:()=>tone(240,420,.09,.04,'triangle'),shoot:()=>{tone(700,220,.1,.06,'triangle');hissN(2500,.05,.05)},magic:()=>{tone(880,1500,.14,.05,'sine');tone(1320,600,.16,.03,'triangle')},craft:()=>{tone(520,520,.06,.08,'triangle');tone(780,780,.12,.08,'triangle',.07)},die:()=>tone(300,50,.7,.14,'sawtooth'),boss:()=>{tone(90,45,1.2,.2,'sawtooth');tone(140,60,1.3,.12,'square',.1)},hiss:()=>hissN(3500,.25,.06),win:()=>[392,494,587,784,988,1175].forEach((f,i)=>tone(f,f,.6,.09,'triangle',i*.16)),quest:()=>[523,659,784].forEach((f,i)=>tone(f,f,.16,.06,'triangle',i*.09))};
const lastS={};function sfx(k){const n=performance.now();if(n-(lastS[k]||0)<45)return;lastS[k]=n;SFX[k]&&SFX[k]()}
// música generativa: paseo aleatorio por una escala según el lugar
let mus=0,mi=4;function music(){if(!AC||!sndOn||!S||paused&&paused!='inv')return;if(++mus%(boss?15:34))return;const sc=boss?[0,1,5,7,8]:P.y/T>S.deep?[0,3,5,7,10]:night()>.5?[0,2,3,7,9]:[0,2,4,7,9],b=boss?98:P.y/T>S.deep?130:196;
 if(Math.random()<.3&&!boss)return;mi=clamp(mi+ri(-2,2),0,9);const f=n=>b*2**((sc[n%5]+12*(n/5|0))/12);tone(f(mi),f(mi),boss?.25:1.1,.028,'triangle');if(mus%4==0)tone(f(mi%5)/2,f(mi%5)/2,boss?.4:2,.035,'sine')}

// ---------- estado vivo ----------
let P,mobs=[],shots=[],drops=[],parts=[],nums=[],boss=null,npc=null,cam={x:0,y:0,sh:0},paused='menu',freeze=0,uiMode=null,chestI=-1,held=null;
const inp={l:0,r:0,u:0,d:0,jump:0,jp:0,use:0,ax:0,ay:0,wx:0,wy:0,mode:'mouse',act:0,hook:0,st:0,sx:1,sy:0,mag:0,lock:null};
const DAY=60*60*13,night=()=>ss(.56,.67,S.t)*(1-ss(.94,1,S.t));
function newGame(slot){S={slot,t:.08,tick:0,seed:Math.random()*1e9|0,q:0,play:0,won:0,k1:0,deep:80};genWorld(S.seed);
 S.inv=Array(40).fill(null);S.eq=[null,null,null];S.sel=0;S.hp=100;S.mhp=100;S.oil=100;S.coins=0;S.inv[0]={k:'pico0',n:1};S.inv[1]={k:'espada0',n:1};S.inv[2]={k:'farolito',n:5};S.pos=null;start();save();if(inp.mode=='touch')msg('Arrastra el botón del pico hacia lo que quieras romper',480)}
function start(){P={x:0,y:0,w:9,h:21,vx:0,vy:0,f:1,g:0,an:0,inv:60,sw:0,swN:0,swA:0,coy:0,jb:0,dj:0,step:0,dig:null,hook:null,peak:0,dead:0,cd:0,player:1};
 const p=S.pos||[S.spawn[0]*T,S.spawn[1]*T-24];P.x=p[0];P.y=p[1];P.peak=P.y;if(S.pos==null){let n=0;while(hits(P,P.x,P.y)&&n++<40)P.y-=T}
 mobs=[];shots=[];drops=[];parts=[];nums=[];boss=null;npc=null;held=null;cam.x=P.x;cam.y=P.y;$('menu').hidden=true;$('hud').hidden=false;$('dead').hidden=true;paused=null;$('touch').hidden=inp.mode!='touch';closeUI();hud(1)}
function toMenu(){S.pos=[P.x,P.y];save();S=null;boss=null;closeUI();paused='menu';$('hud').hidden=true;$('touch').hidden=true;$('act').hidden=true;$('menu').hidden=false;slotsUI()}

// ---------- inventario ----------
const has=k=>S.eq.some(e=>e&&e.k==k),sel=()=>S.inv[S.sel],count=k=>S.inv.reduce((a,s)=>a+(s&&s.k==k?s.n:0),0);
function addTo(A,k,n){const m=IT[k].max;for(const s of A)if(s&&s.k==k&&s.n<m){const a=Math.min(n,m-s.n);s.n+=a;n-=a;if(!n)return 0}for(let i=0;i<A.length;i++)if(!A[i]){const a=Math.min(n,m);A[i]={k,n:a};n-=a;if(!n)return 0}return n}
function give(k,n=1){const left=addTo(S.inv,k,n);if(left)drop(k,left,P.x,P.y);S.dirty=1}
function take(k,n){for(let i=39;i>=0&&n;i--){const s=S.inv[i];if(s&&s.k==k){const a=Math.min(n,s.n);s.n-=a;n-=a;if(!s.n)S.inv[i]=null}}S.dirty=1}
function useOne(){const s=sel();if(--s.n<=0)S.inv[S.sel]=null;S.dirty=1}
function drop(k,n,x,y,d=20){if(drops.length>150)drops.shift();drops.push({k,n,x,y,w:8,h:8,vx:rnd(-1,1),vy:rnd(-2.4,-1),t:0,d})}
let stC={};function stations(){stC={};const cx=(P.x+4)/T|0,cy=(P.y+10)/T|0;for(let y=cy-5;y<=cy+5;y++)for(let x=cx-7;x<=cx+7;x++){const s=TD[at(x,y)].st;if(s)stC[s]=1}return stC}
const canCraft=r=>(!r[3]||stC[r[3]])&&Object.entries(r[2]).every(([k,n])=>count(k)>=n);
function craft(r){stations();if(!canCraft(r))return msg(r[3]&&!stC[r[3]]?'Necesitas estar cerca de: '+IT[r[3]].n:'Te faltan materiales');for(const k in r[2])take(k,r[2][k]);give(r[0],r[1]);S.made=S.made||{};S.made[r[0]]=1;sfx('craft')}

// ---------- mensajes y misiones ----------
let msgT=0;function msg(t,n=150){const m=$('msg');m.textContent=t;m.style.opacity=1;msgT=n}
const md=k=>S.made&&S.made[k];
const QUESTS=[
 ['Tala árboles con el pico y reúne 10 de madera',()=>count('madera')>=10||md('banco')],
 ['Abre la mochila y fabrica un banco de trabajo',()=>md('banco')||S.pl&&S.pl[BENCH]],
 ['Coloca el banco cerca de ti',()=>S.pl&&S.pl[BENCH]],
 ['Cava pizarra y fabrica un horno junto al banco',()=>md('horno')],
 ['Busca ferrita (naranja) en las cuevas y funde un lingote',()=>md('ferrita')],
 ['Fabrica una forja y, junto a ella, un pico de ferrita',()=>md('pico1')||count('pico1')],
 ['Baja más: consigue azurio (azul) y fabrica su pico',()=>md('pico2')||count('pico2')],
 ['Prepara un cebo de luz y vence a la Reina Polilla de noche',()=>S.k1],
 ['Extrae solarita entre el basalto, en lo más hondo',()=>count('msolarita')||count('solarita')],
 ['Fabrica carbón rugiente y despierta a Caldera en el basalto',()=>count('ascua')],
 ['Lleva el Ascua Eterna al brasero, en lo alto del Gran Faro',()=>S.won]];
function quests(){while(S.q<QUESTS.length&&QUESTS[S.q][1]()){S.q++;sfx('quest')}$('quest').hidden=S.q>=QUESTS.length;if(S.q<QUESTS.length)$('quest').textContent=QUESTS[S.q][0]}

// ---------- choques ----------
function hits(e,x,y){const x0=Math.floor(x/T),x1=Math.floor((x+e.w-.01)/T),y0=Math.floor(y/T),y1=Math.floor((y+e.h-.01)/T);for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++)if(isSolid(i,j)||!e.player&&!e.item&&TD[at(i,j)].wallE)return true;return false}
function move(e){
 e.hx=0;if(e.vx){const nx=e.x+e.vx;if(!hits(e,nx,e.y))e.x=nx;
  else if(e.g&&!hits(e,nx,e.y-T)&&!hits(e,e.x,e.y-T)&&!e.item){const ny=(Math.floor((e.y+e.h-.01)/T))*T-e.h;e.y=ny>e.y-T-.1?ny:e.y-T;if(!hits(e,nx,e.y))e.x=nx}
  else{e.hx=1;e.x=e.vx>0?Math.floor((nx+e.w)/T)*T-e.w-.01:(Math.floor(nx/T)+1)*T;e.vx=0}}
 const ny=e.y+e.vy,was=e.g;e.g=0;
 if(e.vy>=0&&!e.drop){const b=e.y+e.h,t=Math.floor((ny+e.h)/T);if(t*T>=b-.1&&!hits(e,e.x,e.y))for(let i=Math.floor(e.x/T);i<=Math.floor((e.x+e.w-.01)/T);i++)if(TD[at(i,t)].plat&&t*T<=ny+e.h){e.y=t*T-e.h;e.vy=0;e.g=1;return}}
 if(!hits(e,e.x,ny))e.y=ny;else{if(e.vy>0){e.y=Math.floor((ny+e.h)/T)*T-e.h;if(hits(e,e.x,e.y))e.y=Math.floor(e.y/T)*T;e.g=1}else e.y=(Math.floor(ny/T)+1)*T;e.vy=0}
}
const over=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const liqAt=(x,y)=>{x=x/T|0;y=y/T|0;return inb(x,y)?liq[y*W+x]:0};
function puff(x,y,c,n=6,v=1.6){for(;n--;){if(parts.length>260)parts.shift();parts.push({x,y,vx:rnd(-v,v),vy:rnd(-v*1.3,v*.5),c:Array.isArray(c)?c[n%c.length]:c,t:rnd(14,34)|0,s:ri(1,2)})}}
const num=(x,y,t,c)=>nums.push({x,y,t,c,l:45});

// ---------- romper y colocar ----------
function breakT(x,y,free){const id=at(x,y),t=TD[id];if(!id)return;const i=y*W+x;
 if(id==CHEST&&S.chests[i]){for(const s of S.chests[i])if(s)drop(s.k,s.n,x*T,y*T);delete S.chests[i]}
 if(id==BELL){S.bell=null;npc=null}
 setT(x,y,AIR);puff(x*T+6,y*T+6,t.ramp||t.ore||[t.map||'#4fd0bd'],7);sfx('brk');
 if(id==PLANT){if(Math.random()<.45)drop('fibra',1,x*T,y*T)}else if(t.drop)drop(t.drop,id==BUSH?ri(1,3):1,x*T+2,y*T+2);
 if(id==LOG||id==LOGT){if(Math.random()<.3)drop('resina',1,x*T,y*T);if(id==LOGT){drop('semilla',ri(1,2),x*T,y*T);puff(x*T+6,y*T-10,['#ff8a6a','#a83a5c','#e65a5c'],24,2.6)}}
 const u=at(x,y-1);if((u==LOG||u==LOGT)&&(id==LOG||t.solid))breakT(x,y-1);else if(TD[u].foot)breakT(x,y-1);
}
function dig(tx,ty,it){const id=at(tx,ty),t=TD[id];if(!id||!inb(tx,ty))return P.dig=null;
 if(ty>=H-1||tx<1||tx>=W-1||(t.pow||0)>it.pow){if(P.cd<=0){P.cd=24;sfx('dig');msg(t.pow==99?'El brasero no se puede romper':'Necesitas un pico mejor (potencia '+(t.pow||4)+')')}return P.dig=null}
 if(!P.dig||P.dig.x!=tx||P.dig.y!=ty)P.dig={x:tx,y:ty,p:0};P.dig.p+=it.spd/(t.hard*60);if(S.tick%12==0){sfx('dig');puff(tx*T+6,ty*T+6,t.ramp||t.ore||['#ad6656'],2,1)}
 if(P.dig.p>=1){P.dig=null;breakT(tx,ty)}}
// ¿cabe el objeto en esta casilla? (sin avisos: lo usa la ayuda táctil)
function canPlace(tx,ty,it){if(!inb(tx,ty))return false;const i=ty*W+tx,cur=tile[i],pl=(a,b)=>TD[at(a,b)].plat,near=isSolid(tx-1,ty)||isSolid(tx+1,ty)||isSolid(tx,ty-1)||isSolid(tx,ty+1)||wall[i]||pl(tx-1,ty)||pl(tx+1,ty)||pl(tx,ty+1);
 if(it.wall)return !wall[i]&&!TD[cur].solid&&!!(near||wall[i-1]||wall[i+1]||wall[i-W]||wall[i+W]);
 const id=it.place,t=TD[id];if(cur&&cur!=PLANT||!near||t.foot&&!isSolid(tx,ty+1)&&!pl(tx,ty+1)||id==SEED&&![GRASS,MYC,SALT].includes(at(tx,ty+1))||(liq[i]&15)>4&&t.obj)return false;
 if(t.solid){const b={x:tx*T,y:ty*T,w:T,h:T};if(over(b,P)||mobs.some(m=>over(b,m)))return false}return true}
// Ayuda táctil 1: joystick de acción. Elige la casilla útil según la dirección (túnel, pozo o escalera por los que cabes).
const keep=id=>{const t=TD[id];return!id||id==TORCH||id==BRAZ||!!(t.st||t.act||t.plat||t.wallE)};
function smart(it){const n=Math.hypot(inp.sx,inp.sy)||1,X=inp.sx/n,Y=inp.sy/n,h=Math.abs(X)>.38?Math.sign(X):0,v=Math.abs(Y)>.38?Math.sign(Y):0,b=Math.floor((P.y+P.h-1)/T),l=Math.floor(P.x/T),r=Math.floor((P.x+P.w-.01)/T),f=h>0?r:l,C=[],mid=(P.x+4.5)/T|0,own=y=>{C.push([mid,y]);for(let x=l;x<=r;x++)if(x!=mid)C.push([x,y])};
 if(it.tool=='pico'){for(let k=1;k<5;k++){const x=f+h*k;if(h&&!v)C.push([x,b-1],[x,b]);else if(!h)own(v>0?b+k:b-1-k);else if(v<0){if(k==1)own(b-2);C.push([x,b-1-k],[x,b-k])}else C.push([x,b+k],[x,b-1+k],[x,b-2+k])}
  const c=C.filter(([x,y])=>!keep(at(x,y)));return c.find(([x,y])=>(TD[at(x,y)].pow||0)<=it.pow)||c[0]||null}
 if(it.tool=='mazo'){for(let k=0;k<5;k++)C.push([mid+h*k,b-1+v*k],[mid+h*k,b+v*k]);return C.find(([x,y])=>inb(x,y)&&wall[y*W+x]&&!TD[at(x,y)].solid)||null}
 const t=TD[it.place];
 if(it.wall)for(let k=0;k<5;k++)C.push([mid+h*k,b-1+v*k],[mid+h*k,b+v*k]);
 else if(t.foot)for(let k=1;k<4;k++){const x=mid+(h||P.f)*k;C.push([x,b],[x,b+1],[x,b-1],[x,b+2])}
 else if(t.obj)for(let k=0;k<4;k++)C.push([mid+h*k,b-1+v*k]);
 else if(h&&!v)C.push([f+h,b+1],[f+h,b],[f+h,b-1]);
 else if(!h)v>0?C.push([mid,b+1],[l,b+1],[r,b+1]):C.push([mid,b-2],[mid,b-3],[mid,b-4]);
 else if(v<0)C.push([f+h,b],[f+h,b-1],[f+h,b-2]);else C.push([f+h,b+1],[f+h,b+2]);
 return C.find(([x,y])=>canPlace(x,y,it))||null}
// Ayuda táctil 2: tocar cerca de un bloque vale. El imán solo actúa al apoyar o mover el dedo, para no romper de más.
function magnet(it){const p=it.tool=='pico',fx=inp.wx/T,fy=inp.wy/T,tx=Math.floor(fx),ty=Math.floor(fy),ok=(x,y)=>inb(x,y)&&Math.hypot(x*T+6-P.x-4.5,y*T+6-P.y-9)<80&&(p?at(x,y)&&((x==tx&&y==ty)||!keep(at(x,y))):canPlace(x,y,it)),L=inp.lock;
 if(L&&ok(...L))return L;if(ok(tx,ty)&&!(p&&at(tx,ty)==PLANT&&inp.mag))return inp.lock=[tx,ty];
 if(!inp.mag){inp.lock=null;return Math.hypot(inp.wx-P.x-4,inp.wy-P.y-9)>80&&p?reachTile(inp.wx,inp.wy,1):null}
 let b=null,bd=1.9;for(let y=ty-2;y<=ty+2;y++)for(let x=tx-2;x<=tx+2;x++){const d=Math.hypot(x+.5-fx,y+.5-fy)+(at(x,y)==PLANT?.6:0);if(d<bd&&ok(x,y)){bd=d;b=[x,y]}}
 if(b){inp.mag=0;return inp.lock=b}return reachTile(inp.wx,inp.wy,p)}
const target=it=>inp.st?smart(it):inp.mode=='touch'&&it.tool!='mazo'?magnet(it):reachTile(inp.wx,inp.wy,it.tool=='pico');
function place(tx,ty,it){if(!inb(tx,ty)||P.cd>0)return;const i=ty*W+tx,cur=tile[i];
 const near=isSolid(tx-1,ty)||isSolid(tx+1,ty)||isSolid(tx,ty-1)||isSolid(tx,ty+1)||wall[i]||[at(tx-1,ty),at(tx+1,ty),at(tx,ty+1)].some(a=>TD[a].plat);
 if(it.wall){if(wall[i]||!near&&!wall[i-1]&&!wall[i+1]&&!wall[i-W]&&!wall[i+W])return;wall[i]=it.wall;dirty(tx,ty);useOne();P.cd=5;return sfx('put')}
 const id=it.place,t=TD[id];if(cur&&cur!=PLANT||!near)return;if(t.foot&&!isSolid(tx,ty+1)&&!TD[at(tx,ty+1)].plat)return msg('Necesita suelo debajo');
 if(id==SEED&&![GRASS,MYC,SALT].includes(at(tx,ty+1)))return msg('Plántala sobre hierba');if((liq[i]&15)>4&&t.obj)return;
 if(t.solid){const b={x:tx*T,y:ty*T,w:T,h:T};if(over(b,P)||mobs.some(m=>over(b,m)))return}
 setT(tx,ty,id);if(id==CHEST)S.chests[i]=Array(30).fill(null);if(id==BELL){S.bell=[tx,ty];msg('Suena la campana… alguien vendrá')}
 S.pl=S.pl||{};S.pl[id]=1;useOne();P.cd=t.obj?14:6;P.sw=10;P.swN=10;sfx('put')}
function reachTile(ax,ay,pick){ // casilla apuntada; si está lejos o vacía, la primera sólida en esa dirección
 const cx=P.x+4.5,cy=P.y+9,dx=ax-cx,dy=ay-cy,d=Math.hypot(dx,dy)||1,R=66;const tx=Math.floor(ax/T),ty=Math.floor(ay/T);
 if(d<=R&&(!pick||at(tx,ty)))return[tx,ty];if(d<=R&&inp.mode=='mouse')return[tx,ty];
 for(let s=0;s<=R;s+=3){const x=Math.floor((cx+dx/d*s)/T),y=Math.floor((cy+dy/d*s)/T),t=at(x,y);if(pick?t&&t!=TORCH:0)return[x,y]}
 return pick?null:inp.mode=='mouse'?null:[Math.floor((cx+dx/d*Math.min(d,R))/T),Math.floor((cy+dy/d*Math.min(d,R))/T)]}

// ---------- interacción ----------
function nearAct(){const cx=(P.x+4)/T|0,cy=(P.y+10)/T|0;let b=null,bd=99;for(let y=cy-3;y<=cy+3;y++)for(let x=cx-3;x<=cx+3;x++){const t=TD[at(x,y)];if(t.act&&!(at(x,y)==BELL&&!npc)){const d=Math.hypot(x-cx,y-cy);if(d<bd){bd=d;b=[x,y,at(x,y),t.act]}}}return b}
function interact(a=nearAct()){if(!a||P.dead)return false;const[x,y,id]=a;
 if(id==CHEST){chestI=y*W+x;S.chests[chestI]=S.chests[chestI]||Array(30).fill(null);openUI('chest')}
 else if(id==BELL)openUI('shop');
 else if(id==BED){S.spawn=[x,y-1];if(night()>.4&&!boss&&!mobs.some(m=>Math.hypot(m.x-P.x,m.y-P.y)<160)){S.t=0;msg('Amanece. Reaparecerás aquí.')}else msg('Reaparecerás aquí');save()}
 else if(id==BRAZ){if(S.won)msg('El Gran Faro arde de nuevo');else if(count('ascua')){take('ascua',1);S.won=1;S.wt=0;cam.sh=14;sfx('win');puff(x*T+6,y*T,['#ffc552','#fff3a8','#ff7a66'],80,4);quests();save();setTimeout(()=>S&&openUI('win'),2600)}else msg('Está frío. Solo el Ascua Eterna podría encenderlo.')}
 return true}

// ---------- jugador ----------
function hurt(d,kx=0){if(P.inv>0||P.dead)return;const ar=S.eq[0]?IT[S.eq[0].k].armor:0;d=Math.max(1,Math.round(d*rnd(.9,1.1)-ar*.75));S.hp-=d;P.inv=50;P.lh=S.tick;if(kx){P.vx=kx*2.6;P.vy=-2.4;P.kb=12}num(P.x,P.y,d,'#ff6a62');cam.sh=Math.max(cam.sh,5);sfx('hurt');if(navigator.vibrate&&inp.mode=='touch')try{navigator.vibrate(30)}catch(e){}
 if(S.hp<=0){S.hp=0;P.dead=190;P.hook=null;$('dead').hidden=false;sfx('die');puff(P.x+4,P.y+8,['#ffc552','#fff3a8','#3fbfae'],40,3);const l=S.coins>>1;if(l){S.coins-=l;msg('Pierdes '+l+' chispas')}}}
function heal(n){S.hp=Math.min(S.mhp,S.hp+n);num(P.x,P.y,'+'+n,'#7fe8b0')}
function player(){
 if(P.dead){if(--P.dead==0){$('dead').hidden=true;S.hp=S.mhp;S.oil=100;P.x=S.spawn[0]*T;P.y=S.spawn[1]*T-12;let n=0;while(hits(P,P.x,P.y)&&n++<60)P.y-=T;P.vx=P.vy=0;P.peak=P.y;P.inv=120;if(boss){boss=null;mobs=mobs.filter(m=>!MD[m.k].boss);msg('La bestia se ha marchado')}}return}
 const lq=liqAt(P.x+4,P.y+13),wet=(lq&15)>3,lava=lq&16;P.dark=(liqAt(P.x+4,P.y+4)&15)>4;
 if(lava&&(lq&15)>1)hurt(38);
 const sp=(has('botas')?2.35:1.9)*(wet?.6:1),dir=inp.r-inp.l;
 if(P.kb>0)P.kb--;else if(dir){P.vx=clamp(P.vx+dir*(P.g?.3:.2),-sp,sp);if(!P.sw)P.f=Math.sign(dir)}else P.vx*=P.g?.7:.92;if(Math.abs(P.vx)<.05)P.vx=0;
 P.coy=P.g?7:P.coy-1;P.jb=inp.jp?8:P.jb-1;if(P.g){P.dj=has('alas')?1:0}
 if(P.jb>0){if(P.hook&&P.hook.s){P.hook=null;P.vy=-4.6;P.jb=0;sfx('jump')}else if(P.coy>0){P.vy=-5.5;P.coy=P.jb=0;sfx('jump')}else if(P.dj){P.dj=0;P.vy=-5.2;P.jb=0;sfx('jump');puff(P.x+4,P.y+20,['#c98ad8','#ffc552'],10)}}
 if(!inp.jump&&P.vy<-2&&!P.kb)P.vy*=.82;
 if(wet){if(inp.jump)P.vy=Math.max(P.vy-.55,-2.4);P.vy=Math.min(P.vy+.12,1.8);P.peak=P.y}else P.vy=Math.min(P.vy+.32,has('alas')&&inp.jump&&P.vy>0?1.4:7.5);
 // gancho
 if(inp.hook&&has('gancho')){if(P.hook)P.hook=null;else{const a=Math.atan2(inp.wy-P.y-8,inp.wx-P.x-4);P.hook={x:P.x+4,y:P.y+8,vx:Math.cos(a)*8,vy:Math.sin(a)*8,s:0};sfx('shoot')}}
 const k=P.hook;if(k){if(!k.s){for(let i=0;i<2&&!k.s;i++){k.x+=k.vx/2;k.y+=k.vy/2;const a=k.x/T|0,b=k.y/T|0;if(isSolid(a,b)||TD[at(a,b)].plat){k.s=1;sfx('put')}}if(Math.hypot(k.x-P.x,k.y-P.y)>170)P.hook=null}else{const dx=k.x-P.x-4,dy=k.y-P.y-6,d=Math.hypot(dx,dy);if(d>8){P.vx=dx/d*4.6;P.vy=dy/d*4.6}else P.vx=P.vy=0;P.peak=P.y;if(!isSolid(k.x/T|0,k.y/T|0)&&!TD[at(k.x/T|0,k.y/T|0)].plat)P.hook=null}}
 P.drop=inp.d&&!P.hook;const fy=P.vy;if(P.vy<0||P.vy<1.6&&has('alas'))P.peak=P.y;move(P);P.x=clamp(P.x,T,W*T-T-P.w);
 if(P.g){const f=(P.y-P.peak)/T;if(f>13&&!wet)hurt((f-12)*6);if(f>2)puff(P.x+4,P.y+21,'#cbb6d6',4,1);P.peak=P.y;if(Math.abs(P.vx)>.4){P.an+=Math.abs(P.vx)*.11}else P.an=0}else P.peak=Math.min(P.peak,P.y);
 if(P.inv>0)P.inv--;if(P.cd>0)P.cd--;if(P.sw>0)P.sw--;
 if(S.tick-(P.lh||0)>240&&S.tick%(has('anillo')?14:34)==0&&S.hp<S.mhp)S.hp++;if(S.oil<100&&S.tick%5==0)S.oil=Math.min(100,S.oil+1);
 // usar
 const s=sel(),it=s&&IT[s.k];P.tg=null;if(inp.use&&it&&inp.mode=='touch'&&(it.tool=='pico'||it.tool=='mazo'||it.place||it.wall))P.tg=target(it);if(!inp.use){P.dig=null;P.used=0;return}if(!it){return}
 P.f=inp.wx>P.x+4?1:-1;const a=Math.atan2(inp.wy-P.y-9,inp.wx-P.x-4);
 const swing=()=>{if(!P.sw){P.sw=P.swN=it.use||18;P.swA=a;P.swid=(P.swid||0)+1;return 1}};
 if(it.tool=='pico'){if(swing()&&!P.dig)sfx('swing');const r=target(it);r?dig(r[0],r[1],it):P.dig=null;melee(it)}
 else if(it.tool=='mazo'){if(swing()){const r=target(it);if(r&&inb(...r)){const i=r[1]*W+r[0],w=wall[i];if(w&&!TD[tile[i]].solid){wall[i]=0;dirty(r[0],r[1]);if(WDROP[w])drop(WDROP[w],1,r[0]*T,r[1]*T);puff(r[0]*T+6,r[1]*T+6,TD[WD[w]].ramp,6);sfx('brk')}else sfx('swing')}}}
 else if(it.tool=='espada'){if(swing())sfx('swing');melee(it)}
 else if(it.tool=='arco'){if(!P.sw){if(!count('flecha')){if(!P.used)msg('No te quedan flechas')}else{swing();take('flecha',1);shots.push({x:P.x+4,y:P.y+9,vx:Math.cos(a)*7,vy:Math.sin(a)*7,g:.06,d:it.dmg,k:'flecha',me:1,t:140});sfx('shoot')}}}
 else if(it.tool=='vara'){if(!P.sw){if(S.oil<it.oil){if(!P.used)msg('Falta aceite: espera un momento')}else{swing();S.oil-=it.oil;shots.push({x:P.x+4,y:P.y+9,vx:Math.cos(a)*5.4,vy:Math.sin(a)*5.4,g:0,d:it.dmg,k:'centella',me:1,t:90,pi:2});sfx('magic')}}}
 else if(it.place||it.wall){if(P.cd<=0){const r=target(it),n=s.n;if(r){place(r[0],r[1],it);if(inp.mode=='touch'&&s.n<n){P.cd=Math.max(P.cd,13);inp.mag=0;inp.lock=null}}else if(inp.st&&!P.used)msg('Ahí no cabe: prueba otra dirección')}}
 else if(!P.used){
  if(it.heal){if(S.hp>=S.mhp)msg('Ya tienes toda la vida');else if(P.cd<=0){heal(it.heal);useOne();P.cd=40;sfx('pick')}}
  else if(it.sap){if(S.mhp>=240)msg('Tu llama no puede crecer más');else{S.mhp+=20;heal(20);useOne();sfx('quest');puff(P.x+4,P.y+8,['#ff6a82','#ffc552'],24,2.4);msg('Tu vida máxima sube a '+S.mhp)}}
  else if(it.boss)callBoss(it.boss);
  else if(it.armor||it.acc)msg('Equípalo desde la mochila');else if(it.d)msg(it.d)}
 P.used=1;
}
function melee(it){const p=1-P.sw/P.swN;if(p<.1||p>.85)return;const r=it.tool=='espada'?27:18,b={x:P.f>0?P.x+2:P.x+7-r,y:P.y-8,w:r,h:34};for(const m of mobs)if(m.hb!=P.swid&&over(b,m)){m.hb=P.swid;hitMob(m,it.dmg,P.f*(it.kb||1.6))}
 for(const s of shots)if(!s.me&&s.k=='orbe'&&s.x>b.x&&s.x<b.x+r&&s.y>b.y&&s.y<b.y+34)s.t=0}

// ---------- criaturas ----------
function spawnMob(k,x,y){const d=MD[k],m={k,x,y,w:d.w,h:d.h,vx:0,vy:0,hp:d.hp,f:1,a:ri(0,99),g:0,fl:0,st:0,cd:ri(60,160)};mobs.push(m);return m}
function hitMob(m,d,k){const D0=MD[m.k],cr=Math.random()<.08;d=Math.max(1,Math.round(d*rnd(.88,1.12)*(cr?2:1)-(D0.def||0)*.6));m.hp-=d;m.fl=7;m.seen=1;if(!D0.boss){m.vx=k;m.vy=Math.min(m.vy,-1.8);m.kb=12}num(m.x+m.w/2,m.y,d,cr?'#ffc552':'#fff1d6');puff(m.x+m.w/2,m.y+m.h/2,['#fff1d6','#ff7a66'],4);sfx('hit');freeze=cr?4:2;if(m.hp<=0)kill(m)}
function kill(m){const d=MD[m.k];m.dead=1;puff(m.x+m.w/2,m.y+m.h/2,['#fff1d6','#ff7a66','#c98ad8','#ffc552'],d.boss?90:16,d.boss?5:2.4);for(const[k,a,b,p]of d.drop)if(Math.random()<p)drop(k,ri(a,b),m.x+m.w/2,m.y+m.h/2);const c=ri(...d.c);S.coins+=c;num(P.x,P.y-8,'+'+c,'#ffc552');sfx('coin');
 if(d.boss){boss=null;cam.sh=16;sfx('win');msg(d.n+' ha caído',260);if(m.k=='reina')S.k1=1;save()}}
function callBoss(k){if(boss)return msg('Ya hay una bestia despierta');const ty=P.y/T;if(k=='reina'&&(night()<.4||ty>76))return msg('Solo funciona de noche y al aire libre');if(k=='caldera'&&ty<136)return msg('Úsalo más abajo, entre el basalto');useOne();boss=spawnMob(k,P.x+(Math.random()<.5?-240:240),P.y-170);boss.cd=60;sfx('boss');cam.sh=10;msg('¡'+MD[k].n+' ha despertado!',220)}
const shoot=(m,k,a,v,d)=>shots.push({x:m.x+m.w/2,y:m.y+m.h/2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:k=='brasa'?.07:0,d,k,t:200,np:MD[m.k].boss&&m.k=='caldera'?18:0});
function los(m){let x=m.x+m.w/2,y=m.y+4,dx=P.x+4-x,dy=P.y+8-y,n=Math.ceil(Math.hypot(dx,dy)/6);if(n>45)return false;for(let i=0;i<n;i++){x+=dx/n;y+=dy/n;if(isSolid(x/T|0,y/T|0))return false}return true}
function mob(m){const d=MD[m.k],dx=P.x+4-m.x-m.w/2,dy=P.y+10-m.y-m.h/2,ds=Math.hypot(dx,dy);m.a++;if(m.fl)m.fl--;if(m.kb)m.kb--;if(m.cd>0)m.cd--;
 if(m.a%20==0&&!d.boss){const v=ds<230&&!P.dead&&los(m);if(v&&!m.seen)num(m.x+m.w/2,m.y-4,'!','#ffc552');if(v){m.seen=1;m.lost=0}else if(m.seen&&++m.lost>14)m.seen=0}
 const sd=Math.sign(dx)||1;
 if(d.ia=='walk'||d.ia=='roll'){
  if(!m.kb){let v=d.v;if(m.seen)m.f=Math.abs(dx)>6?sd:m.f;else if(m.a%160==0)m.f=Math.random()<.5?-1:1;
   if(d.ia=='roll'){if(m.st>0){m.st--;v=2.5;m.f=m.rf}else if(m.seen&&m.cd<=0&&Math.abs(dy)<20&&Math.abs(dx)<130){m.cd=150;m.st=60;m.rf=sd;sfx('swing')}}
   m.vx=m.f*v*(m.seen?1.25:.6);if(m.hx&&m.g){m.vy=-5;m.hj=(m.hj||0)+1;if(!m.seen&&m.hj>2){m.f*=-1;m.hj=0}}else if(m.g&&m.seen&&m.k=='seta'&&m.a%70==0)m.vy=-3.8}
  if(d.shot&&m.seen&&m.cd<=0&&ds<200){m.cd=130;const a=Math.atan2(dy-ds*.12,dx);shoot(m,'brasa',a,3.4,d.dmg*.8);sfx('shoot')}
  const lw=(liqAt(m.x+m.w/2,m.y+m.h/2)&15)>3;m.vy=Math.min(m.vy+(lw?-.12:.32),7);if(lw)m.vy=Math.max(m.vy,-1.6);move(m)}
 else if(d.ia=='fly'){if(!m.kb){const t=m.seen||d.night?1:.2;m.vx+=clamp(dx,-1,1)*.045*t;m.vy+=clamp(dy-26+Math.sin(m.a/14)*30,-1,1)*.06;if(m.cd<=0&&ds<90){m.cd=120;m.vx=dx/ds*3.2;m.vy=dy/ds*3.2}const v=Math.hypot(m.vx,m.vy);if(v>d.v&&m.cd<95){m.vx*=.94;m.vy*=.94}}m.f=Math.sign(m.vx)||1;const ox=m.vx,oy=m.vy;m.g=0;move(m);if(m.hx)m.vx=-ox*.7;if(m.vy==0&&oy)m.vy=-oy*.6-.2}
 else if(d.ia=='float'){if(!m.kb){const s=m.seen?1:0;m.vx=lerp(m.vx,s*(ds>95?sd:-sd)*d.v,.04);m.vy=lerp(m.vy,(s?clamp((dy-20)/30,-1,1)*d.v:0)+Math.sin(m.a/22)*.35,.06)}m.f=sd;m.g=0;move(m);if(m.seen&&m.cd<=0&&ds<190){m.cd=140;shoot(m,'orbe',Math.atan2(dy,dx),1.9,d.dmg);sfx('magic')}}
 else if(d.ia=='reina'){const r=m.hp<d.hp*.5;m.st++;const c=m.st%(r?330:400);
  if(c<200){const tx=P.x-22+Math.sin(m.a/46)*95,ty=P.y-105;m.vx=lerp(m.vx,clamp((tx-m.x)/22,-3.4,3.4),.07);m.vy=lerp(m.vy,clamp((ty-m.y)/22,-3,3),.07);if(c%(r?34:50)==20)for(let i=-1;i<2;i++)shoot(m,'ceniza',Math.atan2(dy,dx)+i*.26,2.7,17);if(c==120&&mobs.length<9)for(let i=0;i<(r?3:2);i++)spawnMob('polilla',m.x+i*16,m.y+20)}
  else{const q=(c-200)%(r?43:66);if(q<20){m.vx*=.88;m.vy*=.88;if(q==1)m.fl=12}else if(q==20){const v=r?6.2:5.2;m.vx=dx/ds*v;m.vy=dy/ds*v;sfx('swing')}else{m.vx*=.985;m.vy*=.985}}
  m.x+=m.vx;m.y+=m.vy;m.f=1}
 else if(d.ia=='caldera'){const r=m.hp<d.hp*.5;m.st++;const c=m.st%(r?300:380);
  if(c<150){m.vx=lerp(m.vx,clamp(dx/40,-1.8,1.8),.05);m.vy=lerp(m.vy,clamp((dy-55)/30,-1.8,1.8),.05);m.op=c%50>30;if(c%50==40)for(let i=0;i<(r?6:4);i++)shoot(m,'brasa',Math.atan2(dy-40,dx)+rnd(-.4,.4),rnd(3,4.6),26)}
  else{const q=(c-150)%(r?75:115);m.op=0;if(q<(r?32:48)){m.vx=lerp(m.vx,clamp(dx/12,-5,5),.14);m.vy=lerp(m.vy,clamp((P.y-125-m.y)/14,-5,5),.14);m.ty=P.y+21-m.h}else if(m.y<m.ty){m.vx*=.7;m.vy=Math.min(m.vy+.9,8);if(m.vy<0)m.vy=0;m.sl=1}else{m.vx=m.vy=0;if(m.sl){m.sl=0;cam.sh=12;sfx('boss');puff(m.x+21,m.y+42,['#ff8a3a','#46303a'],30,3.4);const n=r?12:8;for(let i=0;i<n;i++)shoot(m,'fuego',i/n*6.283,2.4,24)}}}
  if(r&&m.a%420==0&&mobs.length<6)spawnMob('sala',m.x+10,m.y);m.x+=m.vx;m.y+=m.vy;m.f=1}
 if((liqAt(m.x+m.w/2,m.y+m.h-2)&16)&&!d.boss&&m.k!='sala'&&m.a%30==0)hitMob(m,20,0);
 if(!P.dead&&over(m,P))hurt(d.dmg,sd);
 if(!d.boss&&(ds>800||d.night&&night()<.1&&m.a%60==0&&Math.random()<.2)){m.dead=1;if(ds<400)puff(m.x+6,m.y+6,'#8b83a0',8)}
}
function spawner(){if(S.tick%45||P.dead)return;const ty=P.y/T,surf=ty<72,n=night(),cap=boss?0:surf?(n>.5?6:3):ty>130?8:6;if(mobs.length>=cap||S.play<1500&&surf&&n<.5&&Math.random()<.7)return;
 const vx=VW/T/2;for(let k=0;k<14;k++){const x=Math.floor(P.x/T+(Math.random()<.5?-1:1)*rnd(vx+2,vx+16)),y=Math.floor(ty+rnd(-16,16));if(!inb(x,y)||x<4||x>W-5)continue;const i=y*W+x;if(tile[i]&&tile[i]!=PLANT||at(x,y-1)&&at(x,y-1)!=PLANT||isSolid(x+1,y)||isSolid(x+1,y-1)||liq[i])continue;
  const out=y<78&&!wall[i];if(wall[i]>=4&&wall[i]<6)continue;let lit=0;for(let b=y-8;b<=y+8&&!lit;b++)for(let a=x-11;a<=x+11;a++)if(at(a,b)==TORCH){lit=1;break}if(lit)continue;
  let t;if(out){if(n>.5)t=Math.random()<.5?'polilla':'paja';else t=biome(x)=='salt'?'cangrejo':'seta'}else if(y>136)t=Math.random()<.65?'sala':'medusa';else if(y>90)t=['escarabajo','medusa','escarabajo','polilla'][ri(0,3)];else t=['escarabajo','seta'][ri(0,1)];
  const d=MD[t];if(d.ia!='fly'&&d.ia!='float'&&!isSolid(x,y+1))continue;const m={x:x*T,y:(y+1)*T-d.h,w:d.w,h:d.h};if(hits(m,m.x,m.y))continue;spawnMob(t,m.x,m.y);return}}

// ---------- proyectiles, objetos, crecimiento ----------
function shotStep(s){s.t--;s.vy+=s.g;s.x+=s.vx;s.y+=s.vy;if(s.np>0)s.np--;if(s.k!='flecha'&&s.t%3==0)parts.push({x:s.x,y:s.y,vx:0,vy:0,c:SHC[s.k][0],t:12,s:2});
 if(isSolid(s.x/T|0,s.y/T|0)&&!s.np&&!(boss&&!s.me&&boss.k=='reina')){s.t=0;puff(s.x,s.y,SHC[s.k],5);if(s.k=='flecha'&&Math.random()<.35)drop('flecha',1,s.x-s.vx,s.y-s.vy);return}
 if(s.me){for(const m of mobs)if(!m.dead&&s.hm!=m&&s.x>m.x-3&&s.x<m.x+m.w+3&&s.y>m.y-3&&s.y<m.y+m.h+3){s.hm=m;hitMob(m,s.d,Math.sign(s.vx)*2);if(!s.pi||!--s.pi)s.t=0;break}}
 else if(!P.dead&&s.x>P.x-2&&s.x<P.x+P.w+2&&s.y>P.y&&s.y<P.y+P.h){hurt(s.d,Math.sign(s.vx));s.t=0;puff(s.x,s.y,SHC[s.k],8)}}
const SHC={flecha:['#e39c74'],centella:['#e08aff','#fbdcff'],orbe:['#7fe0e8','#dffcff'],brasa:['#ff7a3a','#ffc552'],fuego:['#ff5a3a','#ffc552'],ceniza:['#b0a7bd','#ff7a66']};
function dropStep(e){e.t++;e.item=1;if(e.d>0)e.d--;const dx=P.x+1-e.x,dy=P.y+8-e.y,d=Math.hypot(dx,dy);if(!P.dead&&e.d<=0&&d<46){const v=2+(46-d)/14;e.x+=dx/d*v||0;e.y+=dy/d*v||0;if(d<11){const l=addTo(S.inv,e.k,e.n);if(l<e.n){sfx('pick');pickMsg(e.k,e.n-l);S.dirty=1}e.n=l;if(!l)e.dead=1;else e.d=90}return}
 e.vx*=.95;e.vy=Math.min(e.vy+.2,5);if((liqAt(e.x+4,e.y+4)&15)>3)e.vy=Math.max(-.8,e.vy-.4);move(e);if(e.t>60*300)e.dead=1}
const picks={};function pickMsg(k,n){const p=picks[k]=picks[k]||{n:0,t:0};p.n+=n;p.t=S.tick;num(P.x+4,P.y-6,'+'+p.n+' '+IT[k].n,'#a5f0dc');for(let i=nums.length-2;i>=0;i--)if(nums[i].pk==k)nums.splice(i,1);nums[nums.length-1].pk=k;for(const q in picks)if(S.tick-picks[q].t>50&&q!=k)delete picks[q]}
function grow(){for(let k=0;k<5;k++){const x=(P.x/T|0)+ri(-50,50),y=(P.y/T|0)+ri(-30,30);if(!inb(x,y)||x<2||x>W-3)continue;const t=at(x,y);
 if(t==SOIL&&!at(x,y-1)&&y<80&&[-1,1].some(i=>[-1,0,1].some(j=>at(x+i,y+j)==GRASS)))setT(x,y,GRASS);
 else if(t==GRASS&&isSolid(x,y-1)&&Math.random()<.2)setT(x,y,SOIL);
 else if(t==GRASS&&!at(x,y-1)&&!liq[(y-1)*W+x]&&Math.random()<.02)setT(x,y-1,Math.random()<.15?BUSH:PLANT);
 else if(t==SEED&&Math.random()<.25)growTree(x,y,ri(5,9))}}
function npcStep(){if(!S.bell)return npc=null;const[x,y]=S.bell;if(!npc){if(Math.abs(x*T-P.x)<700)npc={x:x*T-20,y:y*T-9,w:12,h:18,vx:0,vy:0,a:0,f:1,g:0,player:1};return}
 npc.a++;const h=x*T;if(npc.a%130==0)npc.vx=Math.random()<.5?0:(npc.x<h-30?1:npc.x>h+30?-1:Math.random()<.5?-1:1)*.4;if(npc.vx)npc.f=Math.sign(npc.vx);if(Math.abs(P.x-npc.x)<40){npc.vx=0;npc.f=P.x>npc.x?1:-1}npc.vy=Math.min(npc.vy+.3,6);const v=npc.vx;move(npc);if(npc.hx)npc.vx=-v;if(Math.abs(npc.x-h)>160||npc.y>y*T+80)npc=null}

// ---------- un paso ----------
function step(){
 if(freeze>0){freeze--;return}
 S.tick++;S.play++;S.t=(S.t+1/DAY)%1;player();spawner();for(const m of[...mobs])if(!m.dead)mob(m);mobs=mobs.filter(m=>!m.dead);if(boss&&boss.dead)boss=null;
 if(boss&&boss.k=='reina'&&night()<.1){mobs=mobs.filter(m=>m!=boss);boss=null;msg('La Reina Polilla huye de la luz del día')}
 for(const s of shots)shotStep(s);shots=shots.filter(s=>s.t>0);for(const e of drops)dropStep(e);drops=drops.filter(e=>!e.dead);
 for(const p of parts){p.t--;p.x+=p.vx;p.y+=p.vy;p.vy+=.08}parts=parts.filter(p=>p.t>0);for(const n of nums){n.l--;n.y-=.4}nums=nums.filter(n=>n.l>0);
 npcStep();if(S.tick%20==0)grow();if(S.tick%4==0){const x=P.x/T|0,y=P.y/T|0;flow(x-42,y-28,x+42,y+28)}
 if(S.won)S.wt=(S.wt||0)+1;if(cam.sh>0)cam.sh*=.88;if(msgT>0&&--msgT==0)$('msg').style.opacity=0;if(S.tick%30==0)quests();
 if(S.tick%3600==0){S.pos=[P.x,P.y];if(!P.dead&&!save())msg('No se ha podido guardar en este navegador')}
 inp.jp=0;inp.hook=0;
}
