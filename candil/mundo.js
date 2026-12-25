// CANDIL · mundo: generación, acceso a casillas, guardado, líquidos.
'use strict';
let tile,wall,liq,seen,S=null; // liq: 0-8 agua; +16 = lava
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const inb=(x,y)=>x>=0&&y>=0&&x<W&&y<H;
const at=(x,y)=>inb(x,y)?tile[y*W+x]:y<0?AIR:BASALT;
const isSolid=(x,y)=>x<0||x>=W||y>=H||(y>=0&&!!TD[tile[y*W+x]].solid);
const chunks=new Map();
function dirty(x,y){for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const c=chunks.get(((y+j)>>4)*64+((x+i)>>4));if(c)c.d=1}}
function setT(x,y,id){if(!inb(x,y))return;tile[y*W+x]=id;if(TD[id].solid)liq[y*W+x]=0;dirty(x,y)}
const biome=x=>x<S.b0?(S.flip?'spore':'salt'):x>S.b1?(S.flip?'salt':'spore'):'meadow';

function genWorld(seed){
 let a=seed>>>0;const R=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},I=(p,q)=>p+Math.floor(R()*(q-p+1));
 const sm=t=>t*t*(3-2*t);
 const N=(x,y,s)=>{const X=Math.floor(x),Y=Math.floor(y),u=sm(x-X),v=sm(y-Y),h=(i,j)=>hash(X+i,Y+j,seed%9973+s);return lerp(lerp(h(0,0),h(1,0),u),lerp(h(0,1),h(1,1),u),v)*2-1};
 const F=(x,y,s)=>N(x,y,s)*.65+N(x*2.1,y*2.1,s+1)*.35;
 tile=new Uint8Array(W*H);wall=new Uint8Array(W*H);liq=new Uint8Array(W*H);seen=new Uint8Array(W*H);
 const cx=W>>1,h=[];S.b0=I(110,140);S.b1=I(355,385);S.flip=R()<.5;S.chests={};S.bell=null;
 for(let x=0;x<W;x++){const k=ss(10,34,Math.abs(x-cx));h[x]=Math.round(56+(F(x/42,0,1)*13+N(x/11,5,2)*2.5)*k)}
 const lake=cx+(R()<.5?-1:1)*I(48,62);
 for(let i=-11;i<=11;i++){const d=Math.round(7*(1-i*i/121));h[lake+i]=Math.max(h[lake+i],h[lake-12]+d)}
 for(let x=0;x<W;x++){const b=biome(x),sd=8+N(x/9,9,3)*4;
  for(let y=h[x];y<H;y++){const d=y-h[x],i=y*W+x;let t=STONE,w=2;
   if(y>141+N(x/12,2,4)*5){t=BASALT;w=3}else if(d<(b=='salt'?sd+7:sd)){t=b=='salt'?SALT:b=='spore'?MYC:d?SOIL:GRASS;w=b=='salt'?6:b=='spore'?7:1}
   else if(F(x/9,y/9,20)>.42){t=b=='spore'?MYC:SOIL;w=b=='spore'?7:1}
   if(d>4&&y<H-3&&!(Math.abs(x-cx)<14&&d<14)&&Math.abs(x-lake)>14|d>16){const dp=y/H,n=F(x/21,y/12,30),m=F(x/15,y/11,40);if(d>4&&y<H-3&&!(Math.abs(x-cx)<14&&d<14)&&(Math.abs(n)<.045+dp*.05||m>.42-dp*.12))t=AIR}
   tile[i]=t;if(d>0)wall[i]=w}}
 const air=(x,y)=>inb(x,y)&&!tile[y*W+x],sol=(x,y)=>inb(x,y)&&TD[tile[y*W+x]].solid;
 // bocas de cueva
 for(let k=0;k<9;k++){let x=I(15,W-15);if(Math.abs(x-cx)<26||Math.abs(x-lake)<20)continue;let y=h[x]-1,dx=R()<.5?-1:1;for(let s=0;s<34;s++){for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(inb(x+i,y+j)&&x+i>2&&x+i<W-3)tile[(y+j)*W+x+i]=AIR;y+=R()<.7?1:0;x+=R()<.75?dx:0;if(R()<.08)dx=-dx}}
 // vetas
 const vein=(id,n,y0,y1,sz)=>{for(let k=0;k<n;k++){let x=I(2,W-3),y=I(y0,y1);if(y<h[x]+5)continue;for(let s=I(sz,sz*2);s--;){const t=at(x,y);if(t==STONE||t==SOIL||t==BASALT||t==MYC)tile[y*W+x]=id;x=clamp(x+I(-1,1),1,W-2);y=clamp(y+I(-1,1),1,H-3)}}};
 vein(FERR,430,62,140,5);vein(AZUR,260,88,158,5);vein(SOLA,190,140,176,4);
 // lava y charcas
 for(let y=165;y<H-2;y++)for(let x=1;x<W-1;x++)if(air(x,y))liq[y*W+x]=24;
 for(let x=lake-13;x<=lake+13;x++)for(let y=h[lake-12]+1;y<h[x];y++)if(air(x,y))liq[y*W+x]=8;
 for(let k=0;k<160;k++){const x=I(5,W-6);let y=I(75,158);if(!air(x,y))continue;while(air(x,y+1)&&y<160)y++;if(y>=160)continue;const top=y-I(0,2),q=[[x,y]],v=new Set([y*W+x]);let ok=1;while(q.length){const[p,r]=q.pop();if(v.size>130||r>=163){ok=0;break}for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=p+i,Y=r+j;if(Y>=top&&air(X,Y)&&!v.has(Y*W+X)){v.add(Y*W+X);q.push([X,Y])}}}if(ok)for(const i of v)liq[i]=8}
 // ruinas con baúl
 for(let k=0,m=0;k<300&&m<17;k++){const w=I(8,13),ht=I(5,6),x=I(8,W-24),y=I(72,156);if(liq[y*W+x])continue;let far=1;for(const c in S.chests)if(Math.abs(c%W-x)<18&&Math.abs((c/W|0)-y)<12)far=0;if(!far)continue;m++;
  for(let j=0;j<=ht;j++)for(let i=0;i<=w;i++){const e=!j||j==ht||!i||i==w,q=(y+j)*W+x+i;liq[q]=0;wall[q]=5;tile[q]=e&&R()>.1?BRICK:AIR;if((!i||i==w)&&j>ht-4&&j<ht)tile[q]=CURT}
  for(let i=0;i<=w;i++)tile[(y+ht)*W+x+i]=BRICK;
  const c=x+I(3,w-3),q=(y+ht-1)*W+c;tile[q]=CHEST;tile[(y+2)*W+x+(w>>1)]=TORCH;
  const L=[['farolito',I(6,15)],['flecha',I(15,40)],['jugo',I(1,2)]];if(y<105)L.push(['ferrita',I(4,9)]);else L.push(['azurio',I(3,8)]);if(y>135)L.push(['solarita',I(2,5)]);
  const sp=['botas','lente','anillo','arco1','espada1'][m%5];if(m%5<3||R()<.6)L.push([sp,1]);S.chests[q]=Array.from({length:30},(_,i)=>L[i]?{k:L[i][0],n:L[i][1]}:null)}
 // cosas en el suelo de las cuevas
 let saps=0;for(let k=0;k<9000;k++){const x=I(3,W-4),y=I(68,163),i=y*W+x;if(!air(x,y)||!sol(x,y+1)||liq[i]||wall[i]==5)continue;if(saps<26&&k%5==0){tile[i]=SAP;saps++}else if(y>84&&R()<.55)tile[i]=LUMI}
 // Gran Faro (sirve de primera casa)
 const g=h[cx],x0=cx-4;for(let y=g-17;y<=g;y++)for(let i=0;i<9;i++){const e=!i||i==8,q=y*W+x0+i;wall[q]=y>g-17?5:0;let t=AIR;if(y==g||y==g-16)t=BRICK;else if(e&&y>g-17)t=y>g-4?CURT:y%5==0?GLASS:BRICK;else if((y==g-5||y==g-10||y==g-13)&&!e)t=PLAT;tile[q]=t}
 for(let i=-1;i<10;i++)tile[(g-16)*W+x0+i]=BRICK;tile[(g-16)*W+x0+2]=tile[(g-16)*W+x0+1]=PLAT;tile[(g-17)*W+cx]=BRAZ;tile[(g-3)*W+cx]=TORCH;
 S.braz=[cx,g-17];S.spawn=[cx-8,g-2];
 // vegetación
 for(let x=4,last=0;x<W-4;x++){let y=0;while(y<H&&!tile[y*W+x])y++;const t=at(x,y);if(t!=GRASS&&t!=MYC&&t!=SALT||liq[(y-1)*W+x]||Math.abs(x-cx)<6)continue;
  if(x-last>4&&Math.abs(x-cx)>10&&R()<(t==SALT?.1:.34)){growTree(x,y-1,I(5,t==SALT?6:10));last=x}
  else if(R()<(t==SALT?.12:.5))tile[(y-1)*W+x]=t==GRASS&&R()<.12?BUSH:PLANT}
}
function growTree(x,y,n){for(let i=0;i<n;i++)if(at(x,y-i)&&at(x,y-i)!=SEED)return 0;for(let i=0;i<n;i++)setT(x,y-i,i==n-1?LOGT:LOG);return 1}

// ---------- guardado (RLE en texto; 3 ranuras) ----------
const rle=a=>{let s='';for(let i=0;i<a.length;){const v=a[i];let n=1;while(i+n<a.length&&a[i+n]==v&&n<5000)n++;s+=String.fromCharCode(v+48,n+48);i+=n}return s};
const unrle=(s,n)=>{const a=new Uint8Array(n);for(let i=0,p=0;i<s.length;i+=2){const v=s.charCodeAt(i)-48,c=s.charCodeAt(i+1)-48;a.fill(v,p,p+c);p+=c}return a};
const KEY=i=>'candil-v1-'+i;
function save(){if(!S)return false;try{localStorage.setItem(KEY(S.slot),JSON.stringify({v:1,S,m:[tile,wall,liq,seen].map(rle)}));return true}catch(e){return false}}
function peek(i){try{const s=localStorage.getItem(KEY(i));return s?JSON.parse(s):null}catch(e){return null}}
function loadW(i){const d=peek(i);if(!d)return false;S=d.S;S.slot=i;[tile,wall,liq,seen]=d.m.map(s=>unrle(s,W*H));return true}

// ---------- líquidos: autómata en la zona visible ----------
function flow(x0,y0,x1,y1){
 const put=(i,v,k)=>{liq[i]=v?v|k:0};
 for(let y=Math.min(y1,H-2);y>=y0;y--)for(let q=0,n=x1-x0;q<=n;q++){const x=(S.tick>>3)%2?x0+q:x1-q;if(x<1||x>=W-1||y<0)continue;const i=y*W+x;if(!liq[i])continue;const k=liq[i]&16;let v=liq[i]&15;if(k&&S.tick%24)continue;
  const can=j=>!TD[tile[j]].solid;let mixed=0;
  for(const j of[i+W,i+1,i-1])if(liq[j]&&(liq[j]&16)!=k){const l=k?i:j;setT(l%W,l/W|0,BASALT);liq[l]=0;if(l==i)mixed=1;sfx('hiss')}
  if(mixed)continue;
  if(can(i+W)){const b=liq[i+W]&15,m=Math.min(v,8-b);if(m>0){put(i+W,b+m,k);v-=m;put(i,v,k);if(!v)continue}}
  if(can(i+W)&&(liq[i+W]&15)<8)continue;
  for(const d of q%2?[1,-1]:[-1,1]){const j=i+d;if(!can(j)||v<1)continue;const b=liq[j]&15;if(v>b+1){const m=(v-b)>>1;put(j,b+m,k);v-=m;put(i,v,k)}else if(v==1&&!b&&can(j+W)&&(liq[j+W]&15)<8){put(j,1,k);put(i,0,k);v=0}}
 }
}
