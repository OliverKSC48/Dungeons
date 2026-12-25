// CANDIL · datos: casillas, objetos, recetas, enemigos y dibujos.
// Arte: pixel art, casilla de 12 px, luz desde arriba, contorno ciruela.
// Mundo: tierra ciruela, hierba turquesa, árboles sombrilla coral, pizarra azul.
'use strict';
const T=12,W=500,H=180,OUT='#24123a';
const AIR=0,SOIL=1,GRASS=2,STONE=3,SALT=4,MYC=5,BASALT=6,FERR=7,AZUR=8,SOLA=9,PLANK=10,BRICK=11,GLASS=12,PLAT=13,LOG=14,LOGT=15,TORCH=16,BENCH=17,FURN=18,FORGE=19,CHEST=20,CURT=21,BED=22,BELL=23,LUMI=24,SAP=25,PLANT=26,BUSH=27,SEED=28,BRAZ=29;

// hard: segundos aprox. con el pico inicial · pow: potencia mínima · obj: se dibuja como objeto · foot: necesita suelo
const TD=[
 {n:'Aire'},
 {n:'Mantillo',solid:1,hard:.35,drop:'mantillo',ramp:['#3f2444','#593352','#6d4260','#85566c'],map:'#6d4260'},
 {n:'Hierba',solid:1,hard:.35,drop:'mantillo',ramp:['#3f2444','#593352','#6d4260','#85566c'],map:'#3fbfae'},
 {n:'Pizarra',solid:1,hard:.8,drop:'pizarra',ramp:['#2f3a5c','#435176','#566690','#7485ab'],map:'#566690',tex:'rock'},
 {n:'Sal',solid:1,hard:.35,drop:'sal',ramp:['#b592a8','#dabfc4','#f0dcd4','#fff4e6'],map:'#f0dcd4'},
 {n:'Tierra de esporas',solid:1,hard:.4,drop:'mantillo',ramp:['#2b2a5e','#3b3a7c','#4d4c96','#6664b0'],map:'#a565c9'},
 {n:'Basalto',solid:1,hard:2,pow:2,drop:'basalto',ramp:['#1e1526','#33222f','#46303a','#5f4147'],map:'#46303a',tex:'rock'},
 {n:'Ferrita',solid:1,hard:1.2,pow:1,drop:'mferrita',ore:['#8f3a2c','#d96a42','#ffb07a'],map:'#d96a42'},
 {n:'Azurio',solid:1,hard:1.8,pow:2,drop:'mazurio',ore:['#1a5fa8','#2fa8e0','#a5f0ff'],map:'#2fa8e0'},
 {n:'Solarita',solid:1,hard:2.6,pow:3,drop:'msolarita',ore:['#b06a10','#ffc03a','#fff3a8'],map:'#ffc03a',light:[.3,.22,.08],base:6},
 {n:'Tablón',solid:1,hard:.4,drop:'tablon',ramp:['#7a3b36','#a9584a','#c97a5c','#e39c74'],map:'#c97a5c',tex:'plank'},
 {n:'Ladrillo',solid:1,hard:1,drop:'ladrillo',ramp:['#5a5470','#8b83a0','#b0a7bd','#d3cad6'],map:'#b0a7bd',tex:'brick'},
 {n:'Vidrio',solid:1,hard:.2,drop:'vidrio',map:'#a5e8ee',tex:'glass',clear:1},
 {n:'Andamio',plat:1,hard:.15,drop:'andamio',map:'#a9584a',tex:'plat'},
 {n:'Tronco',hard:.4,drop:'madera',map:'#8a4a48',tex:'log'},
 {n:'Tronco',hard:.4,drop:'madera',map:'#ff7a66',tex:'log'},
 {n:'Farolito',hard:.05,drop:'farolito',map:'#ffc552',light:[1.05,.8,.45],obj:1},
 {n:'Banco',hard:.3,drop:'banco',map:'#c97a5c',obj:1,foot:1,st:'banco'},
 {n:'Horno',hard:.5,drop:'horno',map:'#ff8a3a',light:[.75,.4,.15],obj:1,foot:1,st:'horno'},
 {n:'Forja',hard:.5,drop:'forja',map:'#b0a7bd',obj:1,foot:1,st:'forja'},
 {n:'Baúl',hard:.4,drop:'baul',map:'#ffc552',obj:1,foot:1,act:'Abrir baúl'},
 {n:'Cortina',hard:.3,drop:'cortina',map:'#4fd0bd',tex:'curt',wallE:1},
 {n:'Hamaca',hard:.3,drop:'hamaca',map:'#ff7a66',obj:1,foot:1,act:'Descansar'},
 {n:'Campana',hard:.4,drop:'campana',map:'#ffc552',obj:1,foot:1,act:'Comerciar'},
 {n:'Luminita',hard:.6,pow:2,drop:'luminita',map:'#e08aff',light:[.6,.32,.85],obj:1,foot:1},
 {n:'Savia viva',hard:.6,drop:'savia',map:'#ff5a7a',light:[.75,.25,.35],obj:1,foot:1},
 {n:'Hierbas',hard:.02,map:0,obj:1,foot:1},
 {n:'Bayera',hard:.05,drop:'baya',map:0,obj:1,foot:1},
 {n:'Brote',hard:.05,drop:'semilla',map:0,obj:1,foot:1},
 {n:'Brasero del Gran Faro',hard:1,pow:99,map:'#ffc552',obj:1,act:'Examinar brasero'}
];
const WD=[null,SOIL,STONE,BASALT,PLANK,BRICK,SALT,MYC]; // pared -> casilla de la que toma los colores
const WDROP=[0,0,0,0,'ptablon','pladrillo',0,0];

const IT={
 mantillo:{n:'Mantillo',place:SOIL},pizarra:{n:'Pizarra',place:STONE},sal:{n:'Sal',place:SALT},basalto:{n:'Basalto',place:BASALT},
 tablon:{n:'Tablón',place:PLANK},ladrillo:{n:'Ladrillo',place:BRICK},vidrio:{n:'Vidrio',place:GLASS},
 andamio:{n:'Andamio',place:PLAT,d:'Se atraviesa saltando. Pulsa abajo para bajar.'},
 ptablon:{n:'Pared de tablón',wall:4},pladrillo:{n:'Pared de ladrillo',wall:5},
 farolito:{n:'Farolito',place:TORCH,d:'Alumbra e impide que aparezcan criaturas cerca.'},
 banco:{n:'Banco de trabajo',place:BENCH,d:'Colócalo para fabricar más cosas.'},horno:{n:'Horno',place:FURN,d:'Funde mineral en lingotes.'},
 forja:{n:'Forja',place:FORGE,d:'Para herramientas y armas de metal.'},baul:{n:'Baúl',place:CHEST,d:'Guarda 30 pilas de objetos.'},
 cortina:{n:'Cortina',place:CURT,d:'Tú la atraviesas; las criaturas no.'},hamaca:{n:'Hamaca',place:BED,d:'Fija dónde reapareces y salta la noche.'},
 campana:{n:'Campana',place:BELL,d:'Atrae a Topacio, el topo mercader.'},semilla:{n:'Semilla de sombrilla',place:SEED,d:'Plántala en hierba y crecerá un árbol.'},
 madera:{n:'Madera'},resina:{n:'Resina'},fibra:{n:'Fibra'},espora:{n:'Espora'},polvo:{n:'Polvo de polilla'},quitina:{n:'Quitina'},escama:{n:'Escama de ascua'},
 mferrita:{n:'Mineral de ferrita'},mazurio:{n:'Mineral de azurio'},msolarita:{n:'Mineral de solarita'},
 ferrita:{n:'Lingote de ferrita'},azurio:{n:'Lingote de azurio'},solarita:{n:'Lingote de solarita'},luminita:{n:'Luminita'},
 seda:{n:'Seda real',d:'De la Reina Polilla.'},ascua:{n:'Ascua Eterna',d:'Llévala al brasero, en lo alto del Gran Faro.'},
 baya:{n:'Baya',heal:15,d:'Cura 15.'},jugo:{n:'Jugo de bayas',heal:70,d:'Cura 70.'},savia:{n:'Savia viva',sap:1,d:'Aumenta tu vida máxima en 20.'},
 cebo:{n:'Cebo de luz',boss:'reina',d:'Úsalo de noche en la superficie: llama a la Reina Polilla.'},
 carbon:{n:'Carbón rugiente',boss:'caldera',d:'Úsalo en la zona de basalto: despierta a Caldera.'},
 flecha:{n:'Flecha'},
 mazo:{n:'Mazo',tool:'mazo',spd:1,d:'Quita paredes del fondo.'},
 arco1:{n:'Arco de rama',tool:'arco',dmg:11,use:30,tier:0},arco2:{n:'Arco de azurio',tool:'arco',dmg:23,use:24,tier:2},
 vara:{n:'Vara de luminita',tool:'vara',dmg:30,use:20,oil:9,d:'Dispara centellas. Gasta aceite.'},
 gancho:{n:'Gancho de raíz',acc:1,d:'Accesorio. Q, botón de gancho o LT para engancharte.'},
 alas:{n:'Alas de seda',acc:1,d:'Accesorio. Doble salto y planeo.'},botas:{n:'Botas salinas',acc:1,d:'Accesorio. Corres un 25 % más.'},
 anillo:{n:'Anillo de savia',acc:1,d:'Accesorio. Recuperas vida más rápido.'},lente:{n:'Lente pulida',acc:1,d:'Accesorio. Tu farol alumbra más lejos.'}
};
const TIER=[{k:'0',n:'astillado',a:'de madera',c:['#7a3b36','#b9694f','#e39c74']},{k:'1',n:'de ferrita',m:'ferrita',c:['#8f3a2c','#e0774c','#ffc094']},{k:'2',n:'de azurio',m:'azurio',c:['#1a5fa8','#39b0e6','#b5f4ff']},{k:'3',n:'de solarita',m:'solarita',c:['#b06a10','#ffc03a','#fff6b8']}];
TIER.forEach((t,i)=>{
 IT['pico'+i]={n:'Pico '+t.n,tool:'pico',pow:i+1,spd:[1,1.7,2.6,4][i],dmg:4+i*3,use:18,tier:i,d:'Potencia '+(i+1)+'.'};
 IT['espada'+i]={n:'Espada '+(i?t.n:'de madera'),tool:'espada',dmg:[9,16,25,40][i],use:[22,20,18,16][i],tier:i,kb:3};
 IT['coraza'+i]={n:'Coraza '+(i?t.n:'de corteza'),armor:[3,7,12,18][i],tier:i};
});
for(const k in IT){const i=IT[k];i.k=k;i.max=i.tool||i.armor||i.acc?1:999}

const RC=[ // [resultado,cantidad,{coste},estación]
 ['farolito',4,{madera:1,resina:1}],['farolito',3,{madera:1,espora:1}],['tablon',2,{madera:1}],['andamio',3,{madera:1}],['banco',1,{madera:10}],['flecha',10,{madera:1,pizarra:1}],
 ['pico0',1,{madera:8},'banco'],['espada0',1,{madera:8},'banco'],['mazo',1,{madera:8},'banco'],['arco1',1,{madera:10,fibra:3},'banco'],['coraza0',1,{madera:20},'banco'],['baul',1,{madera:12},'banco'],['cortina',2,{madera:4,fibra:1},'banco'],['ptablon',4,{tablon:1},'banco'],['horno',1,{pizarra:20,madera:4},'banco'],['hamaca',1,{madera:10,fibra:6},'banco'],['forja',1,{ferrita:6,pizarra:10},'banco'],['cebo',1,{polvo:5,luminita:3,farolito:1},'banco'],
 ['ferrita',1,{mferrita:3},'horno'],['azurio',1,{mazurio:3},'horno'],['solarita',1,{msolarita:3},'horno'],['ladrillo',2,{pizarra:2},'horno'],['vidrio',2,{sal:2},'horno'],['jugo',1,{baya:4},'horno'],['pladrillo',4,{ladrillo:1},'banco'],
 ...[1,2,3].flatMap(i=>{const m=TIER[i].m;return[['pico'+i,1,{[m]:8,madera:4},'forja'],['espada'+i,1,{[m]:7,madera:3},'forja'],['coraza'+i,1,{[m]:12,quitina:i*2},'forja']]}),
 ['campana',1,{ferrita:4,madera:3},'forja'],['gancho',1,{ferrita:5,fibra:8},'forja'],['arco2',1,{azurio:8,fibra:6},'forja'],['vara',1,{luminita:12,azurio:5},'forja'],['lente',1,{vidrio:6,azurio:3},'forja'],['carbon',1,{solarita:5,escama:4,seda:1},'forja']
];
const SHOP=[['farolito',5,12],['flecha',20,15],['jugo',1,25],['semilla',2,10],['botas',1,220],['anillo',1,300],['cebo',1,150]];
const PRICE={mferrita:3,mazurio:7,msolarita:14,ferrita:10,azurio:24,solarita:46,luminita:8,espora:2,polvo:4,quitina:4,escama:9,resina:1,madera:1};

// ia: walk, fly, float · hp, daño, defensa
const MD={
 seta:{n:'Trotaseta',hp:24,dmg:9,w:14,h:14,ia:'walk',v:.6,drop:[['espora',1,2,1]],c:[1,4]},
 cangrejo:{n:'Cangrejo de sal',hp:34,dmg:12,def:2,w:17,h:11,ia:'walk',v:.85,drop:[['quitina',1,2,.8]],c:[2,5]},
 paja:{n:'Espantasueños',hp:46,dmg:15,def:1,w:12,h:23,ia:'walk',v:.75,night:1,drop:[['fibra',1,3,1]],c:[3,8]},
 polilla:{n:'Polilla de ceniza',hp:22,dmg:10,w:14,h:10,ia:'fly',v:1.4,night:1,drop:[['polvo',1,2,1]],c:[2,6]},
 escarabajo:{n:'Rodacuarzo',hp:44,dmg:15,def:4,w:16,h:12,ia:'roll',v:.6,drop:[['quitina',1,2,1]],c:[4,9]},
 medusa:{n:'Farol ahogado',hp:55,dmg:16,def:2,w:14,h:18,ia:'float',v:.55,shot:'orbe',drop:[['luminita',1,2,.5]],c:[6,12]},
 sala:{n:'Salamandra de ascua',hp:110,dmg:26,def:7,w:22,h:12,ia:'walk',v:.8,shot:'fuego',drop:[['escama',1,2,.9]],c:[10,20]},
 reina:{n:'Reina Polilla',boss:1,hp:900,dmg:22,def:3,w:44,h:28,ia:'reina',drop:[['seda',3,3,1],['alas',1,1,1],['jugo',3,4,1]],c:[90,130]},
 caldera:{n:'Caldera, el horno que anda',boss:1,hp:2600,dmg:34,def:9,w:42,h:42,ia:'caldera',drop:[['ascua',1,1,1],['solarita',8,12,1]],c:[300,400]}
};

// ---------- herramientas de dibujo ----------
const cnv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const hash=(x,y,s=0)=>{let h=(x*374761393+y*668265263+s*1274126177)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
function mk(w,h,fn,line=OUT){ // sprite con contorno automático, espejo y versión blanca (golpe)
 const a=cnv(w+2,h+2),x=a.getContext('2d');
 const R=(c,X,Y,w=1,h=1)=>{x.fillStyle=c;x.fillRect(X+1,Y+1,w,h)};
 const E=(c,cx,cy,rx,ry)=>{x.fillStyle=c;for(let j=Math.ceil(-ry);j<=ry;j++){const s=Math.round(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry+.01))));if(s>0)x.fillRect(Math.round(cx-s)+1,Math.round(cy+j)+1,2*s,1)}};
 fn(R,E,x);
 if(line){const d=x.getImageData(0,0,w+2,h+2).data,on=(i,j)=>i>=0&&j>=0&&i<w+2&&j<h+2&&d[(j*(w+2)+i)*4+3]>99;x.fillStyle=line;
  for(let j=0;j<h+2;j++)for(let i=0;i<w+2;i++)if(!on(i,j)&&(on(i-1,j)||on(i+1,j)||on(i,j-1)||on(i,j+1)))x.fillRect(i,j,1,1)}
 const flip=s=>{const c=cnv(s.width,s.height),g=c.getContext('2d');g.scale(-1,1);g.drawImage(s,-s.width,0);return c};
 const wh=cnv(w+2,h+2),g=wh.getContext('2d');g.drawImage(a,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,w+2,h+2);
 return{r:a,l:flip(a),w:wh,wl:flip(wh)};
}
const str=(rows,pal)=>mk(Math.max(...rows.map(r=>r.length)),rows.length,R=>rows.forEach((r,y)=>[...r].forEach((c,x)=>pal[c]&&R(pal[c],x,y))));

// ---------- texturas de casillas (4 variantes) ----------
const TEX=[];
TD.forEach((t,id)=>{
 if(!t.solid&&!t.tex)return;TEX[id]=[];
 for(let v=0;v<4;v++){const c=cnv(T,T),x=c.getContext('2d'),R=(k,X,Y,w=1,h=1)=>{x.fillStyle=k;x.fillRect(X,Y,w,h)},r=(i)=>hash(i,v*31+id,7);
  const q=t.ramp||TD[t.base||STONE].ramp,rock=t.tex=='rock'||t.ore;
  if(t.solid&&t.tex!='glass'){R(q[2],0,0,T,T)}
  if(t.tex=='plank'){for(let y=0;y<12;y+=6){R(q[3],0,y,12);R(q[1],0,y+5,12);const s=(v*4+y)%12;R(q[1],s,y,1,6);R(q[1],(s+5)%12,y+2,3);R(q[3],(s+8)%12,y+3,2)}}
  else if(t.tex=='brick'){for(let y=0;y<12;y+=4){R(q[0],0,y+3,12);const s=y%8?3:9;R(q[0],s,y,1,4);R(q[3],0,y,s,1);R(q[3],s+1,y,11-s,1);if(r(y)>.6)R(q[1],(s+2)%9,y+1,3,2)}}
  else if(t.tex=='glass'){x.fillStyle='#a5e8ee44';x.fillRect(0,0,12,12);R('#dffcff',0,0,12);R('#dffcff',0,0,1,12);R('#6fb8c8',0,11,12);R('#6fb8c8',11,0,1,12);for(let i=0;i<4;i++)R('#ffffffaa',3+i,6-i)}
  else if(t.tex=='plat'){R('#e39c74',0,0,12);R('#b9694f',0,1,12,2);R('#7a3b36',0,3,12);R('#7a3b36',v*3,0,1,3);R('#7a3b36',2,4,1,2);R('#7a3b36',9,4,1,2)}
  else if(t.tex=='log'){R('#5c2f3e',2,0,8,12);R('#8a4a48',3,0,6,12);R('#ad6656',4,0,2,12);for(let i=0;i<4;i++)R('#5c2f3e',4+r(i)*5|0,r(i+9)*11|0,1,2)}
  else if(t.tex=='curt'){for(let i=0;i<12;i+=3){R('#2a8f8c',i,0,3,12);R('#4fd0bd',i,0,2,12);R('#a5f0dc',i,(i*5+v*3)%9,1,3)}}
  else{
   for(let i=0;i<(rock?3:9);i++){const a=r(i)*11|0,b=r(i+20)*11|0;
    if(rock){const w=3+r(i+40)*4|0;R(q[1],a,b,w,3);R(q[3],a,b,w-1,1);R(q[0],a+1,b+3,w-1,1)}
    else{R(q[i%3?1:3],a,b,1+(r(i+50)*2.2|0),1);if(i==1)R(q[0],a,b,2,2)}}
   if(t.ore)for(let i=0;i<4;i++){const a=(i%2)*5+1+(r(i+60)*3|0),b=(i>>1)*5+1+(r(i+70)*3|0);R(t.ore[0],a,b+1,4,2);R(t.ore[1],a,b,3,2);R(t.ore[2],a+1,b,1,1)}
  }
  TEX[id].push(c)}
});

// ---------- objetos del mundo ----------
const OBJ={
 [TORCH]:mk(7,11,R=>{R('#b9694f',3,5,2,6);R('#e39c74',3,5,1,5);R('#c07a28',1,4,5);R('#ff8a3a',2,1,3,3);R('#ffe48a',3,0,1,3);R('#ffc552',1,2,5,2);R('#fff6c8',3,2,1,2)}),
 [BENCH]:mk(20,12,R=>{R('#e39c74',0,2,20,2);R('#b9694f',0,4,20,2);R('#7a3b36',2,6,3,6);R('#7a3b36',15,6,3,6);R('#a9584a',5,7,10,1);R('#d3cad6',4,0,5,2);R('#ff7a66',12,0,2,2);R('#8b83a0',14,1,3,1)}),
 [FURN]:mk(16,17,(R,E)=>{E('#8b83a0',8,9,8,8);R('#8b83a0',0,9,16,8);R('#b0a7bd',3,2,6,2);R('#b0a7bd',1,5,3,5);R('#5a5470',5,0,5,2);R('#24123a',4,9,8,7);R('#ff6a3a',5,12,6,4);R('#ffc552',6,13,4,3);R('#fff3a8',7,14,2,2);R('#5a5470',0,16,16)}),
 [FORGE]:mk(18,12,R=>{R('#566690',2,0,14,3);R('#a9b8d8',2,0,14,1);R('#435176',0,1,3,2);R('#435176',6,3,6,3);R('#2f3a5c',4,6,10,2);R('#7a3b36',3,8,12,4);R('#b9694f',3,8,12,1);R('#ff8a3a',12,0,3,1)}),
 [CHEST]:mk(16,12,(R,E)=>{R('#a9584a',0,2,16,10);R('#c97a5c',1,0,14,4);R('#e39c74',2,0,12,1);R('#7a3b36',0,5,16,1);R('#ffc552',2,0,2,12);R('#ffc552',12,0,2,12);R('#fff3a8',6,4,4,4);R('#24123a',7,6,2,1)}),
 [BED]:mk(28,13,R=>{R('#7a3b36',0,0,2,13);R('#7a3b36',26,0,2,13);R('#ff7a66',2,4,3,3);R('#ff7a66',23,4,3,3);R('#ff7a66',4,6,20,3);R('#d8505e',7,9,14,1);R('#ffd0a8',9,6,2,3);R('#ffd0a8',16,6,2,3);R('#fff1d6',4,4,5,2)}),
 [BELL]:mk(14,20,(R,E)=>{R('#7a3b36',0,0,2,20);R('#7a3b36',12,0,2,20);R('#b9694f',0,0,14,2);E('#ffc552',7,8,4,5);R('#ffc552',3,9,8,3);R('#fff3a8',5,5,2,5);R('#c07a28',2,12,10,1);R('#7a3b36',6,13,2,2)}),
 [LUMI]:mk(12,13,R=>{R('#8a3fc0',4,2,4,11);R('#e08aff',4,2,2,10);R('#fbdcff',5,0,2,5);R('#8a3fc0',0,7,3,6);R('#e08aff',0,6,2,6);R('#b060e0',9,5,3,8);R('#fbdcff',9,5,1,4)}),
 [SAP]:mk(14,15,(R,E)=>{R('#2a8f8c',6,10,2,5);R('#4fd0bd',2,12,4,2);R('#4fd0bd',8,12,4,2);E('#d83a62',7,6,6,6);E('#ff6a82',6,5,4,4);R('#ffd0c8',4,2,2,3);R('#ffc552',6,7,3,3)}),
 [SEED]:mk(7,9,R=>{R('#8a4a48',3,4,1,5);R('#ff7a66',1,2,5,2);R('#ffb08a',2,1,3,1)}),
 [BRAZ]:mk(26,15,R=>{R('#5a5470',9,8,8,7);R('#8b83a0',10,8,3,7);R('#c07a28',0,2,26,4);R('#ffc552',0,2,26,1);R('#8f5520',3,6,20,2);R('#24123a',3,1,20,1);R('#5a5470',6,14,14,1)}),
 [BUSH]:mk(16,11,(R,E)=>{E('#1f7f86',8,6,8,5);E('#3fbfae',6,5,5,3);R('#ff5a7a',3,5,2,2);R('#ff5a7a',9,3,2,2);R('#ff5a7a',12,7,2,2);R('#ffd0c8',3,5);R('#ffd0c8',9,3)})
};
const PLANTS=[0,1,2,3].map(v=>mk(12,9,R=>{for(let i=0;i<4;i++){const h=3+hash(i,v)*6|0,a=1+i*3;R(i%2?'#2a9a94':'#5fdcc6',a,9-h,1,h);R('#8ff0d8',a+(v%2?1:-1),9-h,1,2)}if(v>1){R('#fff1d6',5,0,3,3);R(v>2?'#ff7a66':'#ffc552',6,1)}},null));
const PLANTB={salt:mk(10,9,R=>{R('#d88a98',4,2,2,7);R('#f0b0a8',1,4,2,3);R('#f0b0a8',7,3,2,3);R('#d88a98',2,6,6,1)},null),spore:mk(10,8,(R,E)=>{R('#d8c8ff',3,4,1,4);R('#a565c9',1,2,5,2);R('#d8c8ff',7,5,1,3);R('#5fdcc6',6,4,3,1)},null)};
const CANOPY={
 meadow:[0,1].map(v=>mk(58,34,(R,E)=>{E('#a83a5c',29,16,28,11);E('#a83a5c',14,22,13,8);E('#a83a5c',45,21,13,8);E('#e65a5c',28,14,26,9);E('#e65a5c',13,19,11,6);E('#e65a5c',45,18,11,6);E('#ff8a6a',25,10,19,6);E('#ff8a6a',43,15,8,3);E('#ffb88a',21,8,10,3);
   for(let i=0;i<26;i++){const a=5+hash(i,v)*48|0,b=6+hash(i,v+5)*18|0;R(i%3?'#ff8a6a':'#c8465c',a,b,3,1)}for(let i=0;i<9;i++){const a=5+i*6;R('#a83a5c',a,24+hash(i,v+9)*3|0,3,4);}})),
 salt:[0,1].map(v=>mk(40,26,(R,E)=>{for(let i=-2;i<3;i++)for(let k=0;k<14;k++){const x=19+i*k*.6,y=25-k*(1.7-Math.abs(i)*.35);R('#c8788c',x|0,y|0,3,2);R('#f0a8a0',x|0,y|0,1,2)}for(let i=0;i<9;i++)E('#ffd8c8',3+hash(i,v,3)*34,3+hash(i,v,4)*12,2,2)})),
 spore:[0,1].map(v=>mk(52,28,(R,E)=>{E('#5a2f8c',26,15,26,12);x0(R);E('#a565c9',25,12,24,9);E('#c98ae6',20,8,13,4);for(let i=0;i<8;i++){const a=8+i*5,b=7+hash(i,v)*8|0;R('#5fdcc6',a,b,3,2);R('#d8fff4',a,b)}R('#3b2468',2,18,48,3);R('#7a4fb0',6,21,40,2);function x0(){}}))
};

// ---------- criaturas ----------
const eye=(R,x,y,c='#fff1d6')=>{R(c,x,y,2,3);R(OUT,x+1,y+1,1,2)};
const SPR={
 seta:[0,1].map(f=>mk(16,15,(R,E)=>{R('#ffe8c8',4,8,8,5);R('#e0b8a0',4,12,8,1);R('#7a3b36',4+f,13,3,2);R('#7a3b36',9-f,13,3,2);E('#d8503e',8,5,8,5);R('#d8503e',0,6,16,2);R('#ff8a5a',3,2,6,2);R('#fff1d6',3,4,2,2);R('#fff1d6',11,3,3,2);R('#fff1d6',7,1,2,1);R(OUT,7,9,1,2);R(OUT,10,9,1,2)})),
 cangrejo:[0,1].map(f=>mk(20,12,(R,E)=>{E('#f0a8a0',10,7,7,4);E('#ffd8c8',9,6,5,2);R('#c8788c',4,10,2,2-f);R('#c8788c',8,10,2,1+f);R('#c8788c',13,10,2,2-f);R('#f0a8a0',0,2+f,4,4);R('#24123a',1,2+f,1,2);R('#f0a8a0',16,3-f,4,4);R('#24123a',18,3-f,1,2);eye(R,7,0);eye(R,12,0)})),
 paja:[0,1].map(f=>mk(18,24,(R,E)=>{R('#4a4a7c',4,10,10,8);R('#6664b0',4,10,3,8);R('#e0b050',3+f,18,3,6);R('#e0b050',11-f,18,3,6);R('#e0b050',0,11-f,5,2);R('#e0b050',13,11+f,5,2);R('#d8b888',4,3,10,7);R('#f0d8a8',5,3,4,3);R('#4a2f5c',1,3,16,2);R('#4a2f5c',5,0,8,3);R('#ff7a66',5,2,8,1);R('#ff5a4a',7,6,2,2);R('#ff5a4a',11,6,2,2);R(OUT,7,9,6,1)})),
 polilla:[0,1].map(f=>mk(18,14,(R,E)=>{const y=f?8:3;E('#8b83a0',4,y,4,4);E('#8b83a0',14,y,4,4);E('#d3cad6',4,y,2,2);E('#d3cad6',14,y,2,2);R('#ff7a66',3,y,2,1);R('#ff7a66',13,y,2,1);R('#5a5470',7,3,4,10);R('#b0a7bd',7,3,4,3);R('#ffc552',7,4);R('#ffc552',10,4);R('#5a5470',6,0,1,3);R('#5a5470',11,0,1,3)})),
 escarabajo:[0,1].map(f=>mk(18,13,(R,E)=>{E('#3f7f9c',8,7,8,6);R('#7fd8e8',4,2,6,2);R('#c8fbff',5,2,2,1);R('#2f3a5c',8,1,1,10);R('#566690',13,6,5,5);R('#ffc552',15,7,2,2);R('#2f3a5c',3+f,11,2,2);R('#2f3a5c',8-f,11,2,2);R('#2f3a5c',12+f,11,2,2)})),
 medusa:[0,1].map(f=>mk(16,20,(R,E)=>{R('#5a8fa8',6,0,4,2);E('#3f7fa8',8,7,7,6);E('#7fe0e8',8,7,5,4);E('#dffcff',7,6,3,2);R(OUT,5,7,2,2);R(OUT,10,7,2,2);R('#3f7fa8',2,12,12,1);for(let i=0;i<4;i++)R('#7fc8e0',3+i*3+((i+f)%2),13,1,4+(i+f)%3)})),
 sala:[0,1].map(f=>mk(26,13,(R,E)=>{E('#a8303a',12,8,10,4);R('#ff7a3a',5,5,13,2);R('#ffc552',7,5,2,1);R('#ffc552',12,5,2,1);R('#a8303a',0,6+f,6,2);R('#ff7a3a',0,5+f,2,2);E('#d8453a',21,6,5,4);R('#ffe48a',21,4,2,2);R(OUT,22,4,1,2);R('#7a1f3a',6+f,11,2,2);R('#7a1f3a',16-f,11,2,2);R('#ffe48a',20,9,5,1)})),
 reina:[0,1].map(f=>mk(64,42,(R,E)=>{const y=f?22:15;for(const s of[-1,1]){E('#5f3f7c',32+s*18,y,14,13);E('#8f5fa8',32+s*18,y-1,11,10);E('#ffc552',32+s*19,y,6,6);E('#d8453a',32+s*19,y,4,4);E('#fff3a8',32+s*18,y-1,1.5,2);E('#5f3f7c',32+s*12,y+14,8,7);E('#c98ad8',32+s*12,y+14,5,4)}E('#3f2a50',32,25,6,14);for(let i=0;i<4;i++)R('#c98ad8',28,24+i*4,8,1);E('#f0d8e0',32,13,7,5);E('#5f3f7c',32,8,6,5);R('#ff5a4a',27,7,3,3);R('#ff5a4a',34,7,3,3);R('#ffe48a',28,7);R('#ffe48a',35,7);R('#ffc552',28,1,8,2);R('#ffc552',28,0);R('#ffc552',31,0,2);R('#ffc552',35,0)})),
 caldera:[0,1].map(f=>mk(48,48,(R,E)=>{R('#33222f',8,40+f*2,9,8-f*2);R('#33222f',31,42-f*2,9,6+f*2);E('#5a4a58',24,24,22,19);R('#5a4a58',4,24,40,16);E('#7a6672',18,17,12,8);R('#46303a',2,30,44,3);for(let i=0;i<6;i++)R('#ffc552',5+i*7,31,2,1);R('#46303a',12,0,8,9);R('#7a6672',12,0,8,2);R('#ff8a3a',14,0,4,1);R('#ffc552',11,15,8,5);R('#ffc552',29,15,8,5);R('#d8453a',15,16,3,4);R('#d8453a',30,16,3,4);R('#24123a',10,12,9,2);R('#24123a',29,12,9,2);R('#24123a',10,24,28,f?12:7);R('#ff6a3a',12,26,24,f?9:4);R('#ffe48a',14,29,20,f?6:1);for(let i=0;i<5;i++)R('#d3cad6',12+i*5,24,3,3)})),
 topo:[0,1].map(f=>mk(17,19,(R,E)=>{E('#6a4a68',8,11,7,7);E('#8f6a88',7,9,4,4);R('#4fd0bd',2,12,12,5);R('#ffc552',7,13,2,2);R('#ffb0a8',12,8,4,3);R(OUT,10,6,2,2);R(OUT,9,6,1,1);R('#c07a28',1,3,13,2);R('#ffc552',4,0,7,3);R('#ffb0a8',4,17,3,2);R('#ffb0a8',10,17-f,3,2)}))
};
const HEAD=str(['....bbbb....','...b....b...','..cccccccc..','.cCCCCCCCCc.','..byyyyyyb..','..yyYYYYyy..','..yYYoYYoy..','..yYYoYYoy..','..yyYYYYyy..','..cCCCCCCc..'],{b:'#8f5520',c:'#c07a28',C:'#ffc552',y:'#ffd87a',Y:'#fffbe0',o:'#3a2044'});
const HEADOFF=str(['....bbbb....','...b....b...','..cccccccc..','.cCCCCCCCCc.','..byyyyyyb..','..yyYYYYyy..','..yYYoYYoy..','..yYYoYYoy..','..yyYYYYyy..','..cCCCCCCc..'],{b:'#8f5520',c:'#c07a28',C:'#ffc552',y:'#5a7a98',Y:'#8fb0c0',o:'#1d2440'});
const PON=[['#1f7f86','#3fbfae','#8ff0d8'],['#7a3b36','#b9694f','#e39c74'],...TIER.slice(1).map(t=>t.c)].map(c=>mk(10,8,R=>{R(c[1],2,0,6,8);R(c[1],1,2,8,6);R(c[2],2,0,4,2);R(c[0],1,6,8,1);R(c[2],1,7,8,1);R('#ff7a66',2,0,6,1)}));

// ---------- iconos ----------
const ICON={};
const tool=(k,c)=>mk(14,14,R=>{
 const stick=(n,o=0)=>{for(let i=0;i<n;i++){R('#7a3b36',i+o,13-i-o,2,1);R('#b9694f',i+o,12-i-o,1,1)}};
 if(k=='pico'){stick(10);for(const[x,y,w,h]of[[3,1,5,2],[7,2,4,2],[10,3,2,4],[11,6,2,5]])R(c[1],x,y,w,h);R(c[2],3,1,5,1);R(c[2],8,2,3,1);R(c[0],11,9,2,2);R(c[0],3,2,2,1)}
 if(k=='espada'){for(let i=0;i<9;i++){R(c[1],4+i,8-i,2,2);R(c[2],4+i,8-i,1,1);R(c[0],5+i,9-i,1,1)}R('#ffc552',2,7,2,2);R('#ffc552',5,10,2,2);R('#c07a28',3,9,3,1);R('#7a3b36',1,10,3,2);R('#ff7a66',0,12,2,2)}
 if(k=='mazo'){stick(9);R('#b0a7bd',5,1,5,4);R('#b0a7bd',8,4,5,4);R('#d3cad6',5,1,5,1);R('#8b83a0',9,7,4,1)}
 if(k=='arco'){for(const[x,y]of[[3,1],[5,1],[7,2],[9,4],[10,6],[11,8],[11,10]]){R(c[1],x,y,2,2);R(c[2],x,y)}for(let i=0;i<9;i++)R('#fff1d6',3+i,3+i)}
 if(k=='vara'){stick(8);R('#8a3fc0',8,1,5,5);R('#e08aff',9,1,3,4);R('#fbdcff',10,0,2,3);R('#ffc552',7,5,3,2)}
});
function icon(k,s){const w=s.r.width,h=s.r.height,m=Math.max(16,w,h),c=cnv(m,m);c.getContext('2d').drawImage(s.r,(m-w)>>1,(m-h)>>1);ICON[k]={c,s}}
const ball=(a,b,c)=>mk(10,9,(R,E)=>{E(a,5,5,5,4);E(b,4,4,3,2);R(c,3,2,2,1)});
const ingot=c=>mk(13,8,R=>{R(c[1],2,1,9,3);R(c[2],2,1,9,1);R(c[0],0,4,13,4);R(c[1],1,4,11,2)});
for(const k in IT){const i=IT[k];let s;
 if(i.tool)s=tool(i.tool,(TIER[i.tier]||TIER[0]).c);
 else if(i.armor)s=mk(14,13,R=>{const c=TIER[i.tier].c;R(c[1],2,0,10,13);R(c[1],0,1,14,4);R(c[2],2,0,3,9);R(c[0],5,0,4,2);R(c[0],2,10,10,1);R(c[0],7,3,1,7)});
 else if(i.place&&OBJ[i.place])s=OBJ[i.place];
 else if(i.place)s=mk(12,12,(R,E,x)=>{x.drawImage(TEX[i.place][0],1,1)});
 else if(i.wall)s=mk(12,12,(R,E,x)=>{x.drawImage(TEX[WD[i.wall]][0],1,1);R('#24123a88',0,0,12,12)});
 else if(i.tier===undefined&&TIER.some(t=>t.m==k))s=ingot(TIER.find(t=>t.m==k).c);
 else if(k[0]=='m'&&TIER.some(t=>'m'+t.m==k)){const c=TIER.find(t=>'m'+t.m==k).c;s=mk(12,10,(R,E)=>{E('#566690',6,5,6,4);R(c[1],2,3,4,3);R(c[2],3,3,2,1);R(c[1],7,5,3,3);R(c[0],7,7,3,1)})}
 if(s)icon(k,s);
}
const D={
 madera:mk(13,9,(R,E)=>{R('#8a4a48',2,1,11,7);R('#ad6656',2,1,11,2);R('#5c2f3e',5,5,5,1);E('#ffd0a8',2,4,2,4);R('#c97a5c',1,4,2,2)}),
 resina:ball('#c06a18','#ffb03a','#fff3a8'),espora:ball('#a83a5c','#ff8a6a','#fff1d6'),polvo:mk(11,10,R=>{for(let i=0;i<11;i++)R(['#d3cad6','#8b83a0','#ffc552'][i%3],hash(i,1)*9|0,hash(i,2)*8|0,2,2)}),
 fibra:mk(12,11,R=>{for(let i=0;i<5;i++){R('#2a9a94',1+i*2,0+i%2,1,11-i%2);R('#8ff0d8',2+i*2,i%3,1,9)}R('#e39c74',0,5,12,2)}),
 quitina:mk(12,10,(R,E)=>{E('#3f7f9c',6,6,6,4);R('#7fd8e8',2,3,6,2);R('#2f3a5c',6,2,1,8)}),escama:mk(10,11,(R,E)=>{E('#a8303a',5,5,5,5);E('#ff7a3a',5,4,3,3);R('#ffe48a',4,2,2,2)}),
 luminita:OBJ[LUMI],savia:OBJ[SAP],seda:mk(13,12,(R,E)=>{E('#c98ad8',6,6,6,5);R('#fbdcff',2,4,8,1);R('#fbdcff',2,7,9,1);R('#8f5fa8',3,9,7,1)}),
 ascua:mk(12,14,(R,E)=>{E('#d8453a',6,9,6,5);R('#ff8a3a',3,3,5,8);R('#ffc552',4,1,2,9);R('#ffc552',7,5,2,6);R('#fffbe0',5,7,2,4)}),
 baya:mk(10,11,(R,E)=>{R('#3fbfae',4,0,4,2);E('#ff5a7a',3,7,3,3);E('#d83a62',7,6,3,3);R('#ffd0c8',2,5)}),jugo:mk(10,14,R=>{R('#e39c74',3,0,4,2);R('#a5e8ee',3,2,4,3);R('#a5e8ee',1,5,8,9);R('#ff5a7a',1,7,8,6);R('#ffb0b8',2,7,2,4)}),
 cebo:mk(12,14,(R,E)=>{R('#c07a28',3,0,6,2);E('#8f5fa8',6,8,6,5);E('#fff3a8',6,8,4,3);R('#d8453a',5,7,2,2)}),carbon:mk(13,12,(R,E)=>{E('#33222f',6,6,6,5);R('#ff6a3a',3,3,2,5);R('#ff6a3a',5,6,5,2);R('#ffe48a',5,6,2,1)}),
 flecha:mk(13,13,R=>{for(let i=2;i<10;i++)R('#e39c74',i,11-i,2,1);R('#d3cad6',9,1,3,3);R('#ff7a66',0,10,3,1);R('#ff7a66',2,10,1,3)}),
 gancho:mk(13,13,R=>{for(let i=0;i<7;i++)R('#b9694f',i,12-i,2,1);R('#ffb07a',7,2,2,5);R('#e0774c',5,1,2,3);R('#e0774c',9,6,3,2);R('#ffb07a',7,4,4,2)}),
 alas:mk(16,12,(R,E)=>{for(const s of[-1,1]){E('#c98ad8',8+s*4,4,4,4);E('#ffc552',8+s*4,4,2,2);E('#8f5fa8',8+s*3,9,3,2)}R('#3f2a50',7,2,2,9)}),
 botas:mk(14,11,R=>{for(const a of[0,7]){R('#f0dcd4',a+1,0,4,8);R('#fff4e6',a+1,0,1,8);R('#c8788c',a+1,8,6,3);R('#ff7a66',a+1,2,4,1)}}),
 anillo:mk(12,12,(R,E,x)=>{E('#ffc552',6,7,5,5);x.clearRect(4,6,6,5);R('#ff5a7a',4,0,4,4);R('#ffd0c8',4,0,2,1)}),lente:mk(12,12,(R,E)=>{E('#c07a28',6,6,6,6);E('#a5e8ee',6,6,4,4);R('#fff',4,3,2,2)})
};
for(const k in D)icon(k,D[k]);
for(const k in ICON)ICON[k].url=ICON[k].c.toDataURL();
