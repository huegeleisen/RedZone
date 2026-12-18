// Red Zone: Stadt, Kollision. Wird vor dem Hauptskript geladen, Funktionen laufen erst beim Aufruf.
const WORLD={ready:false,half:98,bld:[],houses:[],trees:[],lootSpots:[],canalZ:1e5,canalHW:0,bridges:[],
  park:[44,90,-22,22],yard:[-90,-68,-20,22],plaza:[-22,22,-22,22],labels:[],seaZ:76,piers:[]};
let worldMeshes=[],grid=null;
const GC=8,GN=30,GOFF=120;
const cellOf=v=>{const c=Math.floor((v+GOFF)/GC);return c<0?0:c>=GN?GN-1:c};
function regBox(b){const i0=cellOf(b.min.x),i1=cellOf(b.max.x),j0=cellOf(b.min.z),j1=cellOf(b.max.z);
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)grid[j*GN+i].push(b)}
function blocked(x,z,y=0,r=.4){
  const H=WORLD.half-2;if(x<-H||x>H||z<-H||z>H)return true;
  if(z>WORLD.seaZ&&y<1){let on=false;for(const q of WORLD.piers)if(x>q[0]-.3&&x<q[1]+.3){on=true;break}if(!on)return true}
  const y0=y+.55,y1=y+1.8,i0=cellOf(x-r),i1=cellOf(x+r),j0=cellOf(z-r),j1=cellOf(z+r);
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const c=grid[j*GN+i];
    for(let k=0;k<c.length;k++){const b=c[k];
      if(x+r>b.min.x&&x-r<b.max.x&&z+r>b.min.z&&z-r<b.max.z&&y1>b.min.y&&y0<b.max.y)return true}}
  return false}
function groundAt(x,z,y,r=.3){
  let g=0;const lim=y+.56,i0=cellOf(x-r),i1=cellOf(x+r),j0=cellOf(z-r),j1=cellOf(z+r);
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const c=grid[j*GN+i];
    for(let k=0;k<c.length;k++){const b=c[k];
      if(b.max.y<=lim&&b.max.y>g&&x+r>b.min.x&&x-r<b.max.x&&z+r>b.min.z&&z-r<b.max.z)g=b.max.y}}
  return g}
function ceilAt(x,z,top,r=.3){
  let m=Infinity;const i0=cellOf(x-r),i1=cellOf(x+r),j0=cellOf(z-r),j1=cellOf(z+r);
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const c=grid[j*GN+i];
    for(let k=0;k<c.length;k++){const b=c[k];
      if(b.min.y>=top-.05&&b.min.y<m&&x+r>b.min.x&&x-r<b.max.x&&z+r>b.min.z&&z-r<b.max.z)m=b.min.y}}
  return m}
const inCanal=(x,z)=>Math.abs(z-WORLD.canalZ)<WORLD.canalHW+1.2;

// ---- Baukasten ----
const sol=(x0,x1,y0,y1,z0,z1,c)=>{
  if(x1-x0<.02||y1-y0<.02||z1-z0<.02)return null;
  const m=box(x1-x0,y1-y0,z1-z0,c,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);walls.push(m);
  const b={min:{x:x0,y:y0,z:z0},max:{x:x1,y:y1,z:z1}};boxes.push(b);regBox(b);return m};
const dec=(x0,x1,y0,y1,z0,z1,c,emi)=>{
  if(x1-x0<.01||y1-y0<.01||z1-z0<.01)return null;
  return box(x1-x0,y1-y0,z1-z0,c,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,scene,emi)};
const leafMats={};
const leafMat=c=>leafMats[c]||(leafMats[c]=new THREE.MeshStandardMaterial({color:c,roughness:1,flatShading:true}));

function buildWorld(){
  if(WORLD.ready)return;
  const keep=scene;scene=new THREE.Scene();
  walls=[];boxes=[];grid=Array.from({length:GN*GN},()=>[]);
  let seed=7;const rr=()=>(seed=seed*16807%2147483647)/2147483647;
  const pick=a=>a[rr()*a.length|0],H=WORLD.half,cz0=WORLD.canalZ,hw=WORLD.canalHW;

  // ===== Porto Rosso: Hafenstadt =====
  const SZ=76;                                            // Kaikante (Meer ab z>76)
  const stone=0x9d9588,stoneD=0x7f786b,stoneL=0xd3cab5,sand=0xb7a888,cob=0x8f877a,wood=0x8a6238,woodD=0x5a3a26,grass=0x5f8f48;
  WORLD.seaZ=SZ;WORLD.piers=[[-83,-77,SZ,96],[75,81,SZ,96]];WORLD.terr=[];
  // Boden: Altstadt (Sand), Kai (Stein), Meer
  sol(-H-4,H+4,-1.8,0,-H-4,56,sand);
  sol(-H-4,H+4,-1.8,0,56,SZ,stone);
  sol(-H-4,H+4,-3.2,-1.9,SZ,H+4,0x24505e);
  // Strassen (Pflaster)
  for(const z of[-22,0,22])dec(-H,H,0,.025,z-3.4,z+3.4,cob);
  for(const x of[-66,-44,44,66])dec(x-3.4,x+3.4,0,.025,-44,56,cob);
  dec(-H,H,0,.025,-47.5,-44,cob);dec(-H,H,0,.025,52,56,cob);
  // Stadtmauer (Nord, West, Ost)
  const wc=0xc9b898;
  sol(-H-1,H+1,0,5.5,-H-1,-H,wc);
  sol(-H-1,-H,0,5.5,-H,SZ,wc);sol(H,H+1,0,5.5,-H,SZ,wc);
  for(let x=-H;x<=H;x+=4)dec(x,x+2,5.5,6.1,-H-1,-H-.3,wc);
  for(let z=-H;z<SZ;z+=4){dec(-H-1,-H-.3,5.5,6.1,z,z+2,wc);dec(H+.3,H+1,5.5,6.1,z,z+2,wc)}
  // ---- Bausteine ----
  const sc=(x0,x1,y0,y1,z0,z1,c)=>sol(Math.min(x0,x1),Math.max(x0,x1),y0,y1,Math.min(z0,z1),Math.max(z0,z1),c);
  // Treppe: Start-Vorderkante (x,z), Richtung d (0:+x 1:-x 2:+z 3:-z), Breite w, Hoehe rise, Basis y0
  function steps(x,z,d,w,rise,y0,c=stoneL){const n=Math.ceil(rise/.44),h=rise/n,D=.78;
    for(let i=0;i<n;i++){const a=i*D,b=(i+1)*D,yy=y0+(i+1)*h;
      if(d===0)sc(x+a,x+b,y0,yy,z-w/2,z+w/2,c);else if(d===1)sc(x-b,x-a,y0,yy,z-w/2,z+w/2,c);
      else if(d===2)sc(x-w/2,x+w/2,y0,yy,z+a,z+b,c);else sc(x-w/2,x+w/2,y0,yy,z-b,z-a,c)}
    return n*D}
  // Mauer mit Oeffnungen; axis 'x': laeuft entlang x (Dicke in z), holes=[[a0,a1,h0,h1],...]
  function wall(axis,a0,a1,c0,c1,y0,y1,c,holes=[]){
    const P=(a,b,h0,h1)=>{if(b-a<.02||h1-h0<.02)return;axis==='x'?sc(a,b,y0+h0,y0+h1,c0,c1,c):sc(c0,c1,y0+h0,y0+h1,a,b,c)};
    holes=[...holes].sort((p,q)=>p[0]-q[0]);let cur=a0;
    for(const h of holes){P(cur,h[0],0,y1-y0);P(h[0],h[1],0,h[2]);P(h[0],h[1],h[3],y1-y0);cur=h[1]}P(cur,a1,0,y1-y0)}
  function merlons(axis,a0,a1,c0,c1,y,c){for(let a=a0;a<a1-.6;a+=1.8){axis==='x'?sc(a,a+.9,y,y+.9,c0,c1,c):sc(c0,c1,y,y+.9,a,a+.9,c)}}
  const terrace=(x0,x1,z0,z1,top,c,tc)=>{sc(x0,x1,-1.8,top,z0,z1,c);dec(x0,x1,top,top+.04,z0,z1,tc||grass);WORLD.terr.push([x0,x1,z0,z1,top])};
  function crate(x,z,y,s=1,c=wood){return sc(x-s/2,x+s/2,y,y+s,z-s/2,z+s/2,c)}
  function barrel(x,z,y=0){return sc(x-.32,x+.32,y,y+.9,z-.32,z+.32,0x6b4a2c)}
  function ctn(x,z,y,alongX,c,ribs=true){const L=6.1,W=2.45,Hh=2.6;const x0=alongX?x-L/2:x-W/2,x1=alongX?x+L/2:x+W/2,z0=alongX?z-W/2:z-L/2,z1=alongX?z+W/2:z+L/2;
    sc(x0,x1,y,y+Hh,z0,z1,c);
    if(ribs)for(let i=0;i<7;i++){const t=-L/2+.4+i*(L-.8)/6;
      if(alongX){dec(x+t-.07,x+t+.07,y+.12,y+Hh-.12,z0-.04,z0,shade(c,.78));dec(x+t-.07,x+t+.07,y+.12,y+Hh-.12,z1,z1+.04,shade(c,.78))}
      else{dec(x0-.04,x0,y+.12,y+Hh-.12,z+t-.07,z+t+.07,shade(c,.78));dec(x1,x1+.04,y+.12,y+Hh-.12,z+t-.07,z+t+.07,shade(c,.78))}}
    return[x0,x1,z0,z1]}
  const lampPost=(x,z)=>{dec(x-.1,x+.1,0,3.6,z-.1,z+.1,0x1c2029);dec(x-.3,x+.3,3.6,4.0,z-.3,z+.3,0xfff0c8,0xffd9a0);dec(x-.4,x+.4,4.0,4.15,z-.4,z+.4,0x1c2029);WORLD.lamps=(WORLD.lamps||[]);WORLD.lamps.push([x,z])};
  const tree=(x,z,s=1)=>{
    sol(x-.25*s,x+.25*s,0,3.2*s,z-.25*s,z+.25*s,0x75512f);
    for(const[ox,oy,oz,r,c]of[[0,4,0,2,0x3f6b32],[.9,3.4,.4,1.5,0x4d7a3a],[-.8,3.6,-.5,1.6,0x2f5a2c]]){
      const m=new THREE.Mesh(new THREE.IcosahedronGeometry(r*s,1),leafMat(c));m.position.set(x+ox*s,oy*s,z+oz*s);scene.add(m)}
    WORLD.trees.push([x,z])};
  const cypress=(x,z,s=1,y=0)=>{sol(x-.2*s,x+.2*s,y,y+1*s,z-.2*s,z+.2*s,0x4a3320);const m=new THREE.Mesh(new THREE.ConeGeometry(.9*s,6*s,8),leafMat(0x2c5a34));m.position.set(x,y+3.6*s,z);scene.add(m);WORLD.trees.push([x,z])};
  const lootAt=(x,z,y)=>WORLD.lootSpots.push({x,z,y});
  // ===== Platzierung =====
  const shade=(c,f)=>{const r=(c>>16&255)*f|0,g=(c>>8&255)*f|0,b=(c&255)*f|0;return(r<<16)|(g<<8)|b};
  function stairTo(ex,ez,d,w,rise,y0,c=stoneL){const n=Math.ceil(rise/.44),L=n*.78;
    const sx=d===0?ex-L:d===1?ex+L:ex,sz=d===2?ez-L:d===3?ez+L:ez;steps(sx,sz,d,w,rise,y0,c);return L}
  const hedge=(x0,x1,z0,z1,y=0)=>sc(x0,x1,y,y+1.25,z0,z1,0x35602c);
  // ---------- Platz mit Brunnen ----------
  dec(-22,22,0,.04,-22,22,0xc9bda5);
  for(let i=-2;i<=2;i++){dec(-22,22,.04,.05,i*8-.15,i*8+.15,0xb3a78d);dec(i*8-.15,i*8+.15,.04,.05,-22,22,0xb3a78d)}
  sol(-3.5,3.5,0,1,-3.5,3.5,0xb9b2a4);sol(-.6,.6,0,3.6,-.6,.6,0xcfc8ba);
  dec(-3,3,1,1.12,-3,3,0x4aa3c7);dec(-1.4,1.4,3.6,3.9,-1.4,1.4,0xcfc8ba);dec(-.3,.3,3.9,4.5,-.3,.3,0x4aa3c7);
  dec(-4.2,4.2,0,.12,-4.2,4.2,0xd3cab5);
  // Uhrturm
  sol(-3,3,0,15,-21.6,-15.6,0xd9c9a8);dec(-3.3,3.3,0,1,-21.9,-15.3,0xb9a98a);dec(-3.2,3.2,14.4,15.4,-21.8,-15.4,0xb9a98a);
  // Zifferblaetter (4 Seiten) mit Zeigern
  for(const[ax,az,fx]of[[0,-15.52,1],[0,-21.68,1],[-3.02,-18.6,0],[3.02,-18.6,0]]){
    const hx=fx?1.7:.05,hz=fx?.05:1.7;
    dec(ax-hx,ax+hx,10.2,13.6,az-hz,az+hz,0xf4f0e0);
    dec(ax-(fx?.07:.1),ax+(fx?.07:.1),11.9,13.2,az-(fx?.1:.07),az+(fx?.1:.07),0x222222);
    dec(ax-(fx?.7:.1),ax+(fx?.7:.1),11.85,11.98,az-(fx?.1:.7),az+(fx?.1:.7),0x222222)}
  dec(-2.4,2.4,15.4,18.4,-21,-16.2,0x8a7a5a);for(const s of[-1,1]){dec(-.7,.7,15.8,18,-16.19,-16.1,0x1c1a18);dec(-.7,.7,15.8,18,-21.1,-21,0x1c1a18)}
  {const m=new THREE.Mesh(new THREE.ConeGeometry(4.4,4.2,4),leafMat(0xa8482f));m.rotation.y=Math.PI/4;m.position.set(0,20.5,-18.6);scene.add(m)}
  dec(-.1,.1,22.6,24.6,-18.7,-18.5,0x3a3f46);
  WORLD.bld.push({x0:-3,x1:3,z0:-21.6,z1:-15.6,c:0xd9c9a8,k:'tower'});
  // Arkaden
  for(const s of[-1,1]){const xa=s*20.1;
    for(let z=-16;z<=16;z+=4)sol(xa-.3,xa+.3,0,3.4,z-.3,z+.3,0xe6dcc4);
    sol(s*18.2-.1,s*22.2+.1,3.4,3.9,-16.6,16.6,0xcfc4aa);dec(s*18-.1,s*22.4,3.9,4.1,-16.8,16.8,0xa8482f);
    dec(s*22.1-.1,s*22.1+.1,0,3.4,-16.6,16.6,0xe6dcc4,0);}
  // Marktstaende (ordentlich in zwei Reihen)
  function stall(x,z,s,c1){const fz=a=>z+s*a;
    for(const sx of[-1,1])for(const a of[-.55,.55])dec(x+sx*1.2-.06,x+sx*1.2+.06,0,2.5,fz(a)-.06,fz(a)+.06,0x5a3a26);
    sc(x-1.3,x+1.3,.9,1.0,fz(.35),fz(.95),0x8a6238);sc(x-1.3,x+1.3,0,.9,fz(.4),fz(.9),shade(c1,.7));
    for(let i=-3;i<3;i++)dec(x+i*.45,x+i*.45+.45,2.5-Math.abs(0),2.58,fz(-.7),fz(1.25),(i&1)?0xf1e7d0:c1);
    for(let i=0;i<4;i++)dec(x-1+i*.6-.18,x-1+i*.6+.18,1.0,1.2,fz(.5)-.18,fz(.5)+.18,[0xd9a441,0xb9382f,0x5f8f48,0xe08a2f][i]);
    crate(x+1.7,fz(-.2),0,.7);barrel(x-1.7,fz(-.1))}
  [[-14,-9,1,0xb9382f],[-5,-9,1,0x2f5d4a],[5,-9,1,0xd9a441],[14,-9,1,0xb9382f],[-14,10,-1,0x2f5d4a],[-5,10,-1,0xd9a441],[5,10,-1,0xb9382f],[14,10,-1,0x2f5d4a]].forEach(a=>stall(...a));
  const bench=(x,z,ax)=>{ax?(sol(x-.25,x+.25,.4,.55,z-.9,z+.9,0x8a6238),dec(x+.2,x+.3,.55,1.0,z-.9,z+.9,0x75512f),dec(x-.2,x-.1,0,.4,z-.8,z-.65,0x1c2029),dec(x-.2,x-.1,0,.4,z+.65,z+.8,0x1c2029))
    :(sol(x-.9,x+.9,.4,.55,z-.25,z+.25,0x8a6238),dec(x-.9,x+.9,.55,1.0,z+.2,z+.3,0x75512f),dec(x-.8,x-.65,0,.4,z-.2,z-.1,0x1c2029),dec(x+.65,x+.8,0,.4,z-.2,z-.1,0x1c2029))};
  bench(-8,0,1);bench(8,0,1);
  for(const[x,z]of[[-17,-17],[17,-17],[-17,17],[17,17]]){sol(x-1,x+1,0,.6,z-1,z+1,0xb9b2a4);tree(x,z,.8)}
  // ---------- Gebaeude-Raster ----------
  // Gebaeude
  const bchoice=[0xe3c28f,0xd99a62,0xc9735a,0xead9b5,0xd8b25c,0xe0b88a];
  function building(o){
    const rot=o.rot|0,odd=rot&1,w=odd?o.D:o.W,d=odd?o.W:o.D,t=.4,n=o.floors||1,fh=o.fh||3.7,H0=n*fh,col=o.col;
    const T=(lx,lz)=>rot===0?[o.cx+lx,o.cz+lz]:rot===1?[o.cx+lz,o.cz-lx]:rot===2?[o.cx-lx,o.cz-lz]:[o.cx-lz,o.cz+lx];
    const ext=(a0,a1,b0,b1)=>{const p=T(a0,b0),q=T(a1,b1);return[Math.min(p[0],q[0]),Math.max(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[1],q[1])]};
    const S=(a0,a1,y0,y1,b0,b1,c)=>{const e=ext(a0,a1,b0,b1);return sol(e[0],e[1],y0,y1,e[2],e[3],c)};
    const Dn=(a0,a1,y0,y1,b0,b1,c,emi)=>{const e=ext(a0,a1,b0,b1);return dec(e[0],e[1],y0,y1,e[2],e[3],c,emi)};
    const fe=ext(-w/2,w/2,-d/2,d/2);WORLD.bld.push({x0:fe[0],x1:fe[1],z0:fe[2],z1:fe[3],c:col,k:o.kind||'h'});
    const ww=o.ww||1.4,wy=o.win||[.95,2.35],dw=o.doorW||1.5,doorH=o.doorH||2.4;
    const doorX=o.doorX!=null?o.doorX:(rr()-.5)*w*.35;
    const winHoles=()=>{const h=[];for(let f=0;f<n;f++)h.push([f*fh+wy[0],f*fh+wy[1]]);return h};
    const doorHoles=()=>{const h=[[0,doorH]];for(let f=1;f<n;f++)h.push(o.balcony?[fh,fh+2.3]:[f*fh+wy[0],f*fh+wy[1]]);return h};
    const front=[{c:doorX,w:dw,holes:doorHoles(),door:true}];
    const lim=w/2-ww/2-.35;for(const c of(o.kind==='shop'?[-(w/2-ww/2-.5),w/2-ww/2-.5]:[-.34*w,.34*w,0])){if(Math.abs(c)>lim||Math.abs(c-doorX)<dw/2+ww/2+.4)continue;front.push({c,w:ww,holes:winHoles()})}
    const back=[];const bd=o.back?(doorX>0?-w*.28:w*.28):null;
    if(bd!==null)back.push({c:bd,w:dw,holes:doorHoles(),door:true});
    for(const fx of[-.3,.3]){const c=fx*w;if(Math.abs(c)>lim||(bd!==null&&Math.abs(c-bd)<dw/2+ww/2+.4))continue;back.push({c,w:ww,holes:winHoles()})}
    const sideCols=()=>{const a=[];for(const fz of(d>13.5?[-.3,0,.3]:[-.24,.24])){const c=fz*d;if(Math.abs(c)>d/2-1.6)continue;a.push({c,w:ww,holes:winHoles()})}return a};
    const left=sideCols(),right=sideCols();
    const run=(axis,f0,f1,lo,hi,cols)=>{
      const P=(a,b,y0,y1)=>{if(b-a<.02||y1-y0<.02)return;axis==='x'?S(a,b,y0,y1,f0,f1,col):S(f0,f1,y0,y1,a,b,col)};
      cols.sort((p,q)=>p.c-q.c);let cur=lo;
      for(const c of cols){const a=c.c-c.w/2,b=c.c+c.w/2;P(cur,a,0,H0);let y=0;for(const h of c.holes){P(a,b,y,h[0]);y=h[1]}P(a,b,y,H0);cur=b}
      P(cur,hi,0,H0)};
    run('x',d/2-t,d/2,-w/2,w/2,front);run('x',-d/2,-d/2+t,-w/2,w/2,back);
    run('z',-w/2,-w/2+t,-d/2+t,d/2-t,left);run('z',w/2-t,w/2,-d/2+t,d/2-t,right);
    // Fensterschmuck
    const decW=(face,c,wd,y0,y1)=>{
      const alongX=face==='F'||face==='B',pl=face==='F'?d/2:face==='B'?-d/2:face==='L'?-w/2:w/2,sg=(face==='F'||face==='R')?1:-1;
      const o2=(a,b,ya,yb,f0,f1,c1)=>{const p0=pl+sg*f0,p1=pl+sg*f1,lo=Math.min(p0,p1),hi=Math.max(p0,p1);alongX?Dn(a,b,ya,yb,lo,hi,c1):Dn(lo,hi,ya,yb,a,b,c1)};
      o2(c-wd/2-.15,c+wd/2+.15,y0-.1,y0,0,.22,0xead9b5);o2(c-wd/2-.1,c+wd/2+.1,y1,y1+.14,0,.16,0xead9b5);
      o2(c-wd/2-.5,c-wd/2-.06,y0,y1,0,.09,0x4f6b45);o2(c+wd/2+.06,c+wd/2+.5,y0,y1,0,.09,0x4f6b45)};
    for(const[face,cols]of[['F',front],['B',back],['L',left],['R',right]])for(const c of cols)for(const h of c.holes){if(c.door&&(h[0]===0||o.balcony))continue;decW(face,c.c,c.w,h[0],h[1])}
    // Tuer: Rahmen, Stufe, Vordach, Lampe, Topf
    Dn(doorX-dw/2-.18,doorX-dw/2,0,doorH+.15,d/2,d/2+.12,0x5a3a26);Dn(doorX+dw/2,doorX+dw/2+.18,0,doorH+.15,d/2,d/2+.12,0x5a3a26);
    Dn(doorX-dw/2-.18,doorX+dw/2+.18,doorH,doorH+.15,d/2,d/2+.12,0x5a3a26);
    Dn(doorX-dw/2-.4,doorX+dw/2+.4,0,.14,d/2,d/2+.55,0xb9b2a4);
    if(!o.noAwning)Dn(doorX-dw/2-.7,doorX+dw/2+.7,doorH+.35,doorH+.45,d/2,d/2+1.0,pick([0x9c2f2f,0x2f5d4a,0xd9a441]));
    Dn(doorX+dw/2+.5,doorX+dw/2+.6,2.2,2.6,d/2,d/2+.12,0x1c2029);Dn(doorX+dw/2+.4,doorX+dw/2+.7,1.9,2.2,d/2,d/2+.3,0xfff0c8,0xffb45a);
    {const pp=T(doorX-dw/2-.6,d/2+.35);dec(pp[0]-.25,pp[0]+.25,0,.5,pp[1]-.25,pp[1]+.25,0xa8482f);
      const bush=new THREE.Mesh(new THREE.IcosahedronGeometry(.45,1),leafMat(0x3f6b32));bush.position.set(pp[0],.85,pp[1]);scene.add(bush)}
    // Kranzgesims
    const ce=.2,cy0=H0-.5,cy1=H0-.2;
    Dn(-w/2-ce,w/2+ce,cy0,cy1,d/2,d/2+ce,0xead9b5);Dn(-w/2-ce,w/2+ce,cy0,cy1,-d/2-ce,-d/2,0xead9b5);
    Dn(-w/2-ce,-w/2,cy0,cy1,-d/2,d/2,0xead9b5);Dn(w/2,w/2+ce,cy0,cy1,-d/2,d/2,0xead9b5);
    // Boeden, Decken, Treppe
    const wood=0x75512f,plast=0xead9b5;
    Dn(-w/2+t,w/2-t,0,.04,-d/2+t,d/2-t,0x8a6238);
    S(-w/2,w/2,H0-.3,H0,-d/2,d/2,plast);
    let stair=null;
    const slab=(a0,a1,b0,b1)=>{if(a1-a0>.02&&b1-b0>.02)S(a0,a1,fh-.3,fh,b0,b1,wood)};
    if(n>=2){
      const sx0=-w/2+t+.02,sx1=sx0+1.4,zS=d/2-t-1.7,r=fh/8,tr=.62;
      for(let i=0;i<8;i++)S(sx0,sx1,0,(i+1)*r,zS-(i+1)*tr,zS-i*tr,wood);
      const hz0=zS-7*tr,hz1=zS+.02;
      slab(-w/2+t,sx0,-d/2+t,d/2-t);slab(sx1,w/2-t,-d/2+t,d/2-t);slab(sx0,sx1,hz1,d/2-t);slab(sx0,sx1,-d/2+t,hz0);
      Dn(sx1,sx1+.1,fh,fh+1,hz0,hz1,0x1c2029);
      stair={x:(sx0+sx1)/2,z:zS+1.2,x0:sx0,x1:sx1,hz0,hz1};
    }
    // Trennwand mit Durchgang
    const rooms=[];const zp=-d/6;
    const partition=(y0,y1)=>{
      const pd=(rr()-.5)*w*.5+(stair?w*.1:0);
      S(-w/2+t,pd-.75,y0,y1,zp-.15,zp+.15,col);S(pd+.75,w/2-t,y0,y1,zp-.15,zp+.15,col);S(pd-.75,pd+.75,y0+2.3,y1,zp-.15,zp+.15,col);return pd};
    let pds=[];
    if(!o.open&&d>=11.5){pds.push(partition(0,fh-.3));if(n>=2)pds.push(partition(fh,H0-.3))}
    // Balkon
    if(o.balcony&&n>=2){
      const bx0=Math.max(-w/2+.6,doorX-2.2),bx1=Math.min(w/2-.6,doorX+2.2);
      S(bx0,bx1,fh-.3,fh,d/2,d/2+1.3,wood);S(bx0,bx1,fh+.92,fh+1.02,d/2+1.2,d/2+1.3,0x2a2f3a);S(bx0,bx0+.07,fh+.92,fh+1.02,d/2,d/2+1.3,0x2a2f3a);S(bx1-.07,bx1,fh+.92,fh+1.02,d/2,d/2+1.3,0x2a2f3a);
      S(bx0,bx1,fh+.45,fh+.5,d/2+1.22,d/2+1.28,0x2a2f3a);
      for(let bx=bx0+.1;bx<bx1;bx+=.4)Dn(bx,bx+.05,fh,fh+.92,d/2+1.22,d/2+1.28,0x2a2f3a);
      Dn(bx0,bx0+.07,fh,fh+.92,d/2+1.22,d/2+1.28,0x2a2f3a);Dn(bx1-.07,bx1,fh,fh+.92,d/2+1.22,d/2+1.28,0x2a2f3a)}
    // Moebel + Loot
    const used=[];const clear=(x0,x1,z0,z1)=>used.push([x0,x1,z0,z1]);
    clear(doorX-1.4,doorX+1.4,zp,d/2);if(bd!==null)clear(bd-1.4,bd+1.4,-d/2,zp);
    if(stair)clear(stair.x0-.2,stair.x1+1.2,stair.hz0-.3,d/2-t);
    for(const pd of pds)clear(pd-1.1,pd+1.1,zp-1.4,zp+1.4);
    const free=(x0,x1,z0,z1,m=.3)=>!used.some(u=>x1+m>u[0]&&x0-m<u[1]&&z1+m>u[2]&&z0-m<u[3]);
    const furn=(room,sx,sz,h,c,wall,y0=0)=>{
      for(let k=0;k<14;k++){let x,z;
        const rx0=room[0]+sx/2+.05,rx1=room[1]-sx/2-.05,rz0=room[2]+sz/2+.05,rz1=room[3]-sz/2-.05;if(rx1<rx0||rz1<rz0)return false;
        x=rx0+rr()*(rx1-rx0);z=rz0+rr()*(rz1-rz0);
        if(wall){const s=rr()*4|0;if(s===0)z=rz0;else if(s===1)z=rz1;else if(s===2)x=rx0;else x=rx1}
        if(!free(x-sx/2,x+sx/2,z-sz/2,z+sz/2))continue;
        S(x-sx/2,x+sx/2,y0,y0+h,z-sz/2,z+sz/2,c);used.push([x-sx/2,x+sx/2,z-sz/2,z+sz/2]);return[x,z]}
      return false};
    const spotIn=(room,y)=>{for(let k=0;k<20;k++){const x=room[0]+1+rr()*(room[1]-room[0]-2),z=room[2]+1+rr()*(room[3]-room[2]-2);
      if(free(x-.4,x+.4,z-.4,z+.4,.2)){const p2=T(x,z);WORLD.lootSpots.push({x:p2[0],z:p2[1],y});return}}};
    const lampAt=(x,z,y)=>Dn(x-.25,x+.25,y-.14,y,z-.25,z+.25,0xfff0c8,0xffd9a0);
    const roomsF=[[-w/2+t,w/2-t,zp+.15,d/2-t],[-w/2+t,w/2-t,-d/2+t,zp-.15]];
    if(o.open||d<11.5){roomsF.length=0;roomsF.push([-w/2+t,w/2-t,-d/2+t,d/2-t])}
    const kinds=o.stock?['crate','crate','shelf','barrel']:o.church?[]:['sofa','table','shelf','counter','crate'];
    const upper=['bed','bed','shelf','table'];
    const maker={
      sofa:r=>furn(r,2,.95,.8,0x7a3b3b,true),table:r=>{const q=furn(r,1.6,.9,.85,0x8a6238,false);if(q)dec(q[0]-.2,q[0]+.2,.85,1.0,q[1]-.15,q[1]+.15,pick([0xd9a441,0xb9382f,0xd8c9a8]))},
      shelf:r=>furn(r,1.8,.45,2.1,0x75512f,true),counter:r=>furn(r,2.4,.7,.95,0xb9b2a4,true),crate:r=>furn(r,.9,.9,.9,0x8a6238,rr()<.5),
      barrel:r=>furn(r,.8,.8,.95,0x5a3a26,true),bed:r=>{const q=furn(r,2.1,1.2,.55,0x5b7da8,true);if(q)dec(q[0]-1.05,q[0]+1.05,.55,1.0,q[1]-.6,q[1]-.5,0x75512f)}};
    for(const rm of roomsF){
      const cnt=o.church?0:o.stock?5:2+(rr()*2|0);for(let i=0;i<cnt;i++)maker[pick(kinds.length?kinds:['crate'])](rm);
      lampAt((rm[0]+rm[1])/2+(stair&&rm===roomsF[0]?1:0),(rm[2]+rm[3])/2,fh-.3);spotIn(rm,0);if(rr()<.5)spotIn(rm,0)}
    if(n>=2){
      const up=[[-w/2+t,w/2-t,zp+.15,d/2-t],[-w/2+t,w/2-t,-d/2+t,zp-.15]];
      if(pds.length===0){up.length=0;up.push([-w/2+t,w/2-t,-d/2+t,d/2-t])}
      for(const rm of up){const room=[rm[0],rm[1],rm[2],rm[3]];
        for(let i=0;i<3;i++)maker[pick(upper)](room);
        lampAt((rm[0]+rm[1])/2+2,(rm[2]+rm[3])/2,H0-.3);spotIn(rm,fh)}
    }
    // Dach
    const pa=pick([0xa8482f,0x943d28,0xb5532f]);
    if(o.roof==='gable'){
      const rh=o.rh||2.4,dd=d+1.2,sh=new THREE.Shape();sh.moveTo(-w/2-.7,0);sh.lineTo(w/2+.7,0);sh.lineTo(0,rh);sh.lineTo(-w/2-.7,0);
      const geo=new THREE.ExtrudeGeometry(sh,{depth:dd,bevelEnabled:false});geo.translate(0,0,-dd/2);
      const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.25,uv.getY(i)*.25);
      const m=new THREE.Mesh(geo,matFor(pa));m.position.set(o.cx,H0,o.cz);m.rotation.y=rot*Math.PI/2;m.castShadow=m.receiveShadow=true;scene.add(m);
      const c2=T(w*.2,d*.15);dec(c2[0]-.4,c2[0]+.4,H0,H0+rh+1.1,c2[1]-.4,c2[1]+.4,0xc9735a);dec(c2[0]-.5,c2[0]+.5,H0+rh+1.1,H0+rh+1.3,c2[1]-.5,c2[1]+.5,0x943d28)
    }else{
      const pw=.35,ph=.6;
      Dn(-w/2,w/2,H0,H0+ph,d/2-pw,d/2,0xcbb894);Dn(-w/2,w/2,H0,H0+ph,-d/2,-d/2+pw,0xcbb894);Dn(-w/2,-w/2+pw,H0,H0+ph,-d/2+pw,d/2-pw,0xcbb894);Dn(w/2-pw,w/2,H0,H0+ph,-d/2+pw,d/2-pw,0xcbb894);
      Dn(w*.15,w*.15+1.3,H0,H0+.9,-d*.2,-d*.2+.9,0xb9b2a4);Dn(-w*.3,-w*.3+.8,H0,H0+1.8,d*.1,d*.1+.8,0xc9735a);Dn(-w*.3-.1,-w*.3+.9,H0+1.8,H0+1.95,d*.1-.1,d*.1+.9,0x943d28)}
    // Haus-Eintrag fuer Tests/Karte
    const op=T(doorX,d/2+2.2),ip=T(doorX,d/2-2),dirv=T(0,-1),o0=T(0,0);
    WORLD.houses.push({cx:o.cx,cz:o.cz,rot,w,d,n,door:op,inside:ip,dir:[dirv[0]-o0[0],dirv[1]-o0[1]],
      stairs:stair?{at:T(stair.x,stair.z),dir:[dirv[0]-o0[0],dirv[1]-o0[1]]}:null,kind:o.kind||'h'});
    return{T,S,Dn,w,d,fh,H0}
  }

  // ---------- Altstadt: Haeuser ----------
  const cols1=[-77,-55,-33,33,55,77],rowsZ=[-33,-11,11,33];
  const taken=(x,z)=>(x<=-44&&x>=-90&&z>=-22&&z<=22)||(x>=44&&x<=90&&z>=-22&&z<=22);
  const lots=[];for(const z of rowsZ)for(const x of cols1)lots.push([x,z]);for(const z of[-33,33])for(const x of[-11,11])lots.push([x,z]);
  let li=0;
  for(const[x,z]of lots){li++;if(taken(x,z))continue;
    const rowI=rowsZ.indexOf(z),rotBase=z===-33?0:z===-11?2:z===11?0:2;
    const plazaSide=Math.abs(x)===33&&Math.abs(z)===11;
    const rot=plazaSide?(x<0?1:3):rotBase;
    if(!plazaSide&&(li*7+rowI)%5===0){
      const c1=pick(bchoice),c2=pick(bchoice);
      building({cx:x-4.3,cz:z,W:8.2,D:14,rot,floors:1,fh:4.4,col:c1,roof:'flat',kind:'shop',ww:2.2,win:[.6,2.5],doorW:1.6,doorX:0,back:true});
      building({cx:x+4.3,cz:z,W:8.2,D:13.5,rot,floors:1,fh:4.4,col:c2,roof:'flat',kind:'shop',ww:2.2,win:[.6,2.5],doorW:1.6,doorX:0,back:true});continue}
    const W=12.6+rr()*4.2,D=12.3+rr()*3.6,two=rr()<.72,three=two&&rr()<.22;
    const ww=plazaSide?D:W,dd=plazaSide?W:D;
    building({cx:x+(rr()-.5)*2.2,cz:z+(rr()-.5)*1.6,W:ww,D:dd,rot,floors:three?3:two?2:1,fh:two?3.7:4.2,col:pick(bchoice),
      roof:(two&&rr()<.6)||rr()<.35?'gable':'flat',balcony:two&&rr()<.55,back:rr()<.45,rh:2+rr()*1.2})}
  // ---------- Kirche + Kirchhof (West) ----------
  {const cx=-55,cz=0;
    const c=building({cx,cz,W:19,D:13,rot:1,floors:1,fh:9.5,col:0xe8dcc4,roof:'gable',rh:4.2,kind:'church',church:true,doorW:2.6,doorH:3.6,doorX:0,ww:1.3,win:[2.6,6.6],open:true,noAwning:true,back:false});
    const tx=-52,tz=-14;sol(tx-3,tx+3,0,22,tz-3,tz+3,0xcbb894);dec(tx-3.4,tx+3.4,18.5,19,tz-3.4,tz+3.4,0xead9b5);dec(tx-3.5,tx+3.5,22,22.6,tz-3.5,tz+3.5,0xa8482f);dec(tx-2.5,tx+2.5,22.6,23.2,tz-2.5,tz+2.5,0x943d28);dec(tx-1.5,tx+1.5,23.2,23.8,tz-1.5,tz+1.5,0x943d28);dec(tx-.2,tx+.2,23.8,26,tz-.2,tz+.2,0xd9a441);
    dec(tx-1,tx+1,19.1,21.4,tz+2.95,tz+3.2,0x1c2029);dec(tx-1,tx+1,19.1,21.4,tz-3.2,tz-2.95,0x1c2029);
    WORLD.bld.push({x0:tx-3,x1:tx+3,z0:tz-3,z1:tz+3,c:0xcbb894,k:'tower'});
    // Kirchhof
    dec(-90,-68,0,.04,-20,22,0x6f9a54);
    for(let i=0;i<12;i++){const gx=-86+(i%4)*5.2,gz=-14+((i/4)|0)*8.5;sol(gx-.4,gx+.4,0,1.3,gz-.12,gz+.12,0xb9b2a4);dec(gx-.5,gx+.5,0,.1,gz-.4,gz+.4,0x8f877a)}
    tree(-86,-17,1);tree(-86,17,1);tree(-70,18,.9);tree(-70,-18,.9);
    hedge(-90,-89.8,-20,22);hedge(-90,-68,-20,-19.8);hedge(-90,-68,21.8,22);hedge(-68.2,-68,-20,-6);hedge(-68.2,-68,6,22)}
  // ---------- Giardino (Ost) ----------
  {dec(44,90,0,.05,-22,22,0x5f8f48);
    dec(58,78,.05,.1,-6,6,0x3a8fa0);sol(57.6,78.4,0,.45,-6.4,-6,0xb9b2a4);sol(57.6,78.4,0,.45,6,6.4,0xb9b2a4);sol(57.6,58,0,.45,-6,6,0xb9b2a4);sol(78,78.4,0,.45,-6,6,0xb9b2a4);
    sol(67,69,0,1.2,-.6,.6,0xcfc8ba);sol(67.4,68.6,1.2,2.6,-.3,.3,0xd9d2c2);
    for(const[a,b,c,d]of[[48,60,-17,-16.2],[70,88,-17,-16.2],[48,64,16.2,17],[72,88,16.2,17],[50,50.8,-13,-5],[50,50.8,5,13],[86,86.8,-13,-4],[86,86.8,4,13],[52,56,-12,-11.2],[80,84,11.2,12]])hedge(a,b,c,d);
    for(let x=50;x<=88;x+=6){cypress(x,-20.5,1);cypress(x,20.5,1)}
    tree(62,-12,1);tree(74,12,1);tree(82,-10,.9);tree(54,10,.9);
    for(const[x,z]of[[84,-18],[84,-12]]){}
    // Pergola
    for(const sx of[-1,1])for(const sz of[-1,1])sol(68+sx*3.2-.15,68+sx*3.2+.15,0,2.8,-12+sz*2.2-.15,-12+sz*2.2+.15,0x6b4a2c);
    for(let i=0;i<7;i++)dec(64.4,71.6,2.8,2.95,-14.4+i*.75,-14.4+i*.75+.3,0x8a6238);
    bench(68,-12,0);bench(56,0,1);bench(80,0,1);bench(68,12,0)}
  // ---------- Festung (Nord) ----------
  const ST=0xb3a587;
  terrace(-72,72,-60,-44,1.6,ST,0x6f9a54);
  terrace(-54,54,-72,-60,3.2,ST,0x6f9a54);
  terrace(-34,34,-97,-72,4.8,ST,0xb8ab8e);
  stairTo(0,-44,3,10,1.6,0);stairTo(-50,-44,3,4,1.6,0);stairTo(50,-44,3,4,1.6,0);stairTo(-64,-44,3,4,1.6,0);stairTo(64,-44,3,4,1.6,0);
  stairTo(0,-60,3,8,1.6,1.6);stairTo(-40,-60,3,4,1.6,1.6);stairTo(40,-60,3,4,1.6,1.6);
  stairTo(0,-72,3,6,1.6,3.2);
  for(const sx of[-1,1])for(let k=0;k<4;k++){const x0=sx*(14+k*10),xa=Math.min(x0,x0+sx*5.5),xb=Math.max(x0,x0+sx*5.5);hedge(xa,xb,-57,-56.4,1.6);hedge(xa,xb,-49,-48.4,1.6)}
  for(const[x,z,y]of[[-62,-52,1.6],[62,-52,1.6],[-24,-66,3.2],[24,-66,3.2],[-44,-66,3.2],[44,-66,3.2],[-68,-48,1.6],[68,-48,1.6]])cypress(x,z,1.1,y);
  for(const[x,z]of[[-30,-52],[30,-52]])tree(x,z,.9),0;
  // Ruinen + Kanonen auf der unteren Terrasse
  for(const sx of[-1,1]){const rx=sx*28;
    wall('x',rx-4,rx+4,-54.4,-54,1.6,4.6,0xc2b496,[[rx-1.2,rx+1.2,0,2.4]]);wall('z',-54.4,-49.4,rx-4,rx-3.6,1.6,4.0,0xc2b496,[[-52.5,-51,.9,2.4]]);wall('z',-54.4,-49.4,rx+3.6,rx+4,1.6,3.4,0xc2b496);
    sc(rx-1,rx+1,1.6,2.0,-47.4,-46.6,0x6b4a2c);dec(rx-.15,rx+.15,2.0,2.4,-49,-46,0x2b2e33);lootAt(rx,-51.5,1.6)}
  // Burgmauer
  const wy=4.8,wh=3.5,WS=0xc2b496;
  wall('x',-34,34,-73.4,-72,wy,wy+wh,WS,[[-3,3,0,3.3]]);
  wall('x',-34,34,-97,-94.6,wy,wy+wh,WS);
  wall('z',-97,-73.4,-34,-31.6,wy,wy+wh,WS);wall('z',-97,-73.4,31.6,34,wy,wy+wh,WS);
  merlons('x',-34,34,-73.4,-72.8,wy+wh,0xb3a587);merlons('x',-34,34,-97,-96.4,wy+wh,0xb3a587);merlons('z',-97,-73,-34,-33.4,wy+wh,0xb3a587);merlons('z',-97,-73,33.4,34,wy+wh,0xb3a587);
  dec(-3.4,3.4,wy+3.3,wy+3.9,-73.4,-71.8,0xb3a587);
  for(const x0 of[-34,28]){const z0=-97;sol(x0,x0+6,wy,wy+8,z0,z0+6,0xcdbf9f);dec(x0-.3,x0+6.3,wy+8,wy+8.5,z0-.3,z0+6.3,0xb3a587);
    merlons('x',x0-.3,x0+6.3,z0-.3,z0+.2,wy+8.5,0xb3a587);merlons('x',x0-.3,x0+6.3,z0+5.8,z0+6.3,wy+8.5,0xb3a587);dec(x0+2.9,x0+3.1,wy+8.5,wy+11.5,z0+2.9,z0+3.1,0x3a3f46);dec(x0+3.1,x0+4.8,wy+10.6,wy+11.4,z0+2.95,z0+3.05,0xb9382f)}
  for(const s of[-1,1])steps(s<0?-30.3:30.3,-74.5,3,2.6,wh,wy,0xd3cab5);      // Treppen zum Wehrgang
  // Bergfried
  {const x0=-10,x1=10,z0=-94.6,z1=-83,y0=wy,hh=9,t=.8,CK=0xcdbf9f;
    const slit=(a,h0,h1)=>[a-.25,a+.25,h0,h1];
    wall('x',x0,x1,z1-t,z1,y0,y0+hh,CK,[[-1.6,1.6,0,3.3],slit(-7,1.6,3.0),slit(7,1.6,3.0),slit(-4.5,5.9,7.4),slit(4.5,5.9,7.4),slit(0,5.9,7.4)]);
    wall('x',x0,x1,z0,z0+t,y0,y0+hh,CK,[slit(-6,1.6,3.0),slit(0,1.6,3.0),slit(6,1.6,3.0),slit(-3,5.9,7.4),slit(3,5.9,7.4)]);
    wall('z',z0+t,z1-t,x0,x0+t,y0,y0+hh,CK,[slit(-88,1.6,3.0),slit(-91,5.9,7.4)]);
    wall('z',z0+t,z1-t,x1-t,x1,y0,y0+hh,CK,[slit(-88,1.6,3.0),slit(-91,5.9,7.4)]);
    const f2=y0+4.2,rf=y0+9,FL=0x7a5a38;
    sc(-9.2,-6.8,f2,f2+.4,-87.9,-83.8,FL);sc(-6.8,9.2,f2,f2+.4,-93.8,-83.8,FL);
    steps(-8,-84.0,3,2.4,4.6,y0,0xd3cab5);
    sc(-9.2,6.8,rf,rf+.4,-93.8,-83.8,FL);sc(6.8,9.2,rf,rf+.4,-93.8,-88.3,FL);
    steps(8,-93.0,2,2.4,4.8,y0+4.6,0xd3cab5);
    merlons('x',x0,x1,z1-.5,z1,rf+.4,0xb3a587);merlons('x',x0,x1,z0,z0+.5,rf+.4,0xb3a587);merlons('z',z0,z1,x0,x0+.5,rf+.4,0xb3a587);merlons('z',z0,z1,x1-.5,x1,rf+.4,0xb3a587);
    dec(-.1,.1,rf+.4,rf+4,-88.1,-87.9,0x3a3f46);dec(.1,1.7,rf+3,rf+3.8,-88.05,-87.95,0xb9382f);
    for(const[lx,lz,ly]of[[0,-89,y0],[-3,-86,y0],[4,-92,y0+4.6],[-4,-90,y0+4.6],[0,-85,y0+4.6],[-5,-92,y0+9.4],[3,-86,y0+9.4]])lootAt(lx,lz,ly);
    WORLD.bld.push({x0,x1,z0,z1,c:CK,k:'tower'});WORLD.keep={x:0,z:-88.5,y0}}
  // Burghof
  sol(-1,1,4.8,5.5,-79.5,-77.5,0xb9b2a4);dec(-.8,.8,5.5,5.62,-79.3,-77.7,0x3a8fa0);
  for(const[x,z]of[[-22,-78],[22,-78],[-24,-88],[24,-88],[-20,-76],[20,-76]]){crate(x,z,4.8,1.1);if((x|0)%2===0)crate(x+1.1,z,4.8,.9);barrel(x-1,z+1.2,4.8)}
  for(const[x,z]of[[-18,-82],[18,-82]]){sc(x-1.2,x+1.2,4.8,5.3,z-.5,z+.5,0x6b4a2c);dec(x-.2,x+.2,5.3,5.7,z-1.8,z+.4,0x2b2e33);lootAt(x,z+1.5,4.8)}
  for(const x of[-6,6])for(const z of[-76,-80])sol(x-.35,x+.35,4.8,7.5,z-.35,z+.35,0xcfc8ba);
  for(const x of[-5,5])dec(x-.05,x+.05,5.5,9,-73.3,-73.2,0xb9382f);
  // ---------- Hafen ----------
  // Pflaster-Markierungen auf dem Kai
  for(let x=-90;x<=90;x+=12)dec(x-.1,x+.1,0,.03,58,SZ,shade(stone,.85));
  dec(-H,H,0,.03,SZ-1.2,SZ,0xd3cab5);
  // Kaimauer-Poller
  for(let x=-92;x<=92;x+=8)if(!(x>-86&&x<-74)&&!(x>72&&x<84))sol(x-.25,x+.25,0,.5,SZ-.7,SZ-.2,0x2b2e33);
  // Wasser-Rand (Kaimauer sichtbar)
  dec(-H,H,-.75,0,SZ-.05,SZ,shade(stone,.6));
  // Container-Terminal
  const CC=[0xb23a2e,0x2f5d8a,0x3b7a4a,0xd2a22e,0xd9702b,0xe6e1d3,0x6a3a74,0x2a7a7a];
  {const colsX=[-90,-80.7,-71.4,-62.1,-52.8,-43.5],rowsZ=[59.5,62,67,69.5],H3=[[2,3,2,1],[1,2,3,1],[3,2,2,2],[2,1,2,1],[2,3,2,2],[1,2,1,1]];
    for(let i=0;i<colsX.length;i++)for(let j=0;j<4;j++){const n=H3[i][j];
      for(let k=0;k<n;k++){const c=CC[(i*3+j*5+k*2)%CC.length];ctn(colsX[i],rowsZ[j],k*2.6,true,c)}}
    for(let i=0;i<colsX.length;i++)if(H3[i][3]===1){stairTo(colsX[i],70.725,3,2.2,2.6,0);lootAt(colsX[i],69.5,2.6)}
    // Gabelstapler + Paletten
    sc(-36,-35,0,.18,60,63,woodD);crate(-37,66,0,1);crate(-37,68,0,1.1)}
  // Lagerhallen
  building({cx:-14,cz:66,W:20,D:14,rot:0,floors:1,fh:6.8,col:0xb5a58a,roof:'gable',rh:2.8,kind:'warehouse',stock:true,doorW:3.2,doorH:3.2,doorX:0,ww:2.2,win:[3.4,5.2],back:true,open:true,noAwning:true});
  building({cx:14,cz:66,W:20,D:14,rot:0,floors:1,fh:6.8,col:0xa8785a,roof:'gable',rh:2.8,kind:'warehouse',stock:true,doorW:3.2,doorH:3.2,doorX:0,ww:2.2,win:[3.4,5.2],back:true,open:true,noAwning:true});
  // Hafenkran (dekorativ + Beine als Deckung)
  function crane(cx){const y1=17;
    for(const sx of[-4.5,4.5])for(const z of[SZ-3.4,SZ-.9])sol(cx+sx-.5,cx+sx+.5,0,y1,z-.5,z+.5,0xc2402f);
    dec(cx-5.2,cx+5.2,y1,y1+1.2,SZ-4,SZ+.3,0xc2402f);dec(cx-.6,cx+.6,y1+.2,y1+1.2,SZ-24,SZ+24,0xd9d2c0);
    dec(cx-.4,cx+.4,y1-1,y1+.2,SZ+5,SZ+9,0x2b2e33);dec(cx-1.4,cx+1.4,y1-5,y1-1,SZ+16,SZ+19,0x2f5d8a);dec(cx-.05,cx+.05,y1-1,y1+.2,SZ+16,SZ+16.1,0x2b2e33);
    dec(cx-4.6,cx+4.6,8,8.5,SZ-4,SZ+.3,0x2b2e33);dec(cx-1.2,cx+1.2,y1+1.2,y1+3.6,SZ-6,SZ-3,0xe0b030,0x221800)}
  crane(-64);crane(-33);crane(36);
  // Schiffe
  function ship(x0,x1,z1,rampX,hullC,supC,seed){const hy=2.4,zq=SZ+.4;
    sc(x0,x1,-1.9,hy,zq,z1,hullC);dec(x0-.05,x1+.05,-1.0,-.4,zq-.05,z1+.05,0x8f2a22);dec(x0-.05,x1+.05,.3,.6,zq-.05,z1+.05,0xe6e1d3);
    for(let i=0;i<5;i++){const k=1-i*.2;dec(x1+i*.55,x1+i*.55+.55,-1.9,hy*(1-.1*i),zq+(z1-zq)*(.5-.5*(1-i*.17)),z1-(z1-zq)*(.5-.5*(1-i*.17)),hullC)}
    // Reling
    const gp=[rampX-1.5,rampX+1.5];
    wall('x',x0,gp[0],zq,zq+.3,hy,hy+.9,shade(hullC,1.2));wall('x',gp[1],x1,zq,zq+.3,hy,hy+.9,shade(hullC,1.2));wall('x',x0,x1,z1-.3,z1,hy,hy+.9,shade(hullC,1.2));
    wall('z',zq,z1,x0,x0+.3,hy,hy+.9,shade(hullC,1.2));
    // Aufbauten am Heck
    sc(x0+1,x0+10,hy,hy+4.2,zq+1.5,z1-1.5,supC);sc(x0+2,x0+8,hy+4.2,hy+7,zq+2.5,z1-2.5,supC);
    dec(x0+1.05,x0+9.95,hy+2.2,hy+3.2,zq+1.45,zq+1.5,0x1d2a38);dec(x0+2.05,x0+7.95,hy+5.2,hy+6.4,zq+2.45,zq+2.5,0x1d2a38);dec(x0+2.05,x0+7.95,hy+5.2,hy+6.4,z1-2.5,z1-2.45,0x1d2a38);
    dec(x0+8.4,x0+10,hy+6,hy+8.2,(zq+z1)/2-.8,(zq+z1)/2+.8,0xc2402f);dec(x0+3.9,x0+4.1,hy+7,hy+12,(zq+z1)/2-.1,(zq+z1)/2+.1,0x3a3f46);
    // Deckscontainer
    for(let k=0;k<4;k++)for(let r=0;r<2;r++){const cx=x0+16+k*6.3;if(cx+3.1>x1-3)continue;ctn(cx,zq+3.5+r*2.9+(z1-zq-9.3)/2*0,hy,true,CC[(k+r*3+seed)%CC.length])}
    // Rampe
    stairTo(rampX,zq,2,2.6,hy,0,0xb58a52);for(const s of[-1.4,1.4])dec(rampX+s-.04,rampX+s+.04,0,1.1,zq-4.6,zq,0x3a3f46);
    lootAt(x0+12,(zq+z1)/2,hy);lootAt(x0+3,(zq+z1)/2,hy)}
  ship(-52,-14,SZ+12.2,-33,0x2d3a4a,0xeeeeea,0);
  ship(14,58,SZ+13.2,36,0x23303d,0xe8e2d2,1);
  // Piers
  for(const[px0,px1]of[[-83,-77],[75,81]]){sol(px0,px1,-.6,0,SZ,96,0x7a5a38);for(let z=SZ+1;z<96;z+=1.6)dec(px0,px1,0,.03,z,z+.08,0x5a3a26);
    for(let z=SZ+2;z<96;z+=4)for(const x of[px0,px1])dec(x-.15,x+.15,-1.9,.9,z-.15,z+.15,0x4a3320);
    wall('z',SZ,96,px0-.1,px0+.1,0,1.0,0x6b4a2c);wall('z',SZ,96,px1-.1,px1+.1,0,1.0,0x6b4a2c);
    for(let z=SZ+3;z<95;z+=5){barrel((px0+px1)/2-1.2,z);crate((px0+px1)/2+1.2,z+1.5,0,.8)}}
  // Leuchtturm
  {const lx=88,lz=66;sol(lx-4,lx+4,0,1.6,lz-4,lz+4,0xb9b2a4);sol(lx-2.6,lx+2.6,1.6,7,lz-2.6,lz+2.6,0xf1ece0);sol(lx-2.3,lx+2.3,7,11.5,lz-2.3,lz+2.3,0xc2402f);sol(lx-2,lx+2,11.5,16,lz-2,lz+2,0xf1ece0);
    dec(lx-3.3,lx+3.3,16,16.4,lz-3.3,lz+3.3,0x3a3f46);dec(lx-1.7,lx+1.7,16.4,19,lz-1.7,lz+1.7,0xfff3b0,0xffe070);
    for(const s of[-1,1]){dec(lx+s*1.7-.05,lx+s*1.7+.05,16.4,19,lz-1.7,lz+1.7,0x3a3f46);dec(lx-1.7,lx+1.7,16.4,19,lz+s*1.7-.05,lz+s*1.7+.05,0x3a3f46)}
    const m=new THREE.Mesh(new THREE.ConeGeometry(2.6,2.2,8),leafMat(0xc2402f));m.position.set(lx,20.1,lz);scene.add(m);
    WORLD.bld.push({x0:lx-4,x1:lx+4,z0:lz-4,z1:lz+4,c:0xf1ece0,k:'tower'});}
  // Taverne + Fischmarkt + Haeuser am Kai
  building({cx:58,cz:64,W:14,D:12,rot:0,floors:2,fh:3.7,col:0xd99a62,roof:'gable',balcony:true,back:true,rh:2.4});
  building({cx:36,cz:49,W:15,D:11,rot:0,floors:2,fh:3.7,col:0xe3c28f,roof:'flat',back:true});
  building({cx:-14,cz:48,W:16,D:12,rot:0,floors:2,fh:3.7,col:0xc9735a,roof:'gable',balcony:true,back:false,rh:2.2});
  building({cx:-36,cz:47,W:14,D:12,rot:0,floors:1,fh:4.2,col:0xead9b5,roof:'flat',back:true});
  building({cx:82,cz:46,W:14,D:12,rot:0,floors:2,fh:3.7,col:0xd8b25c,roof:'gable',back:true,rh:2.4});
  for(const x of[74,80,86])stall(x,72,-1,[0x2f5d8a,0xb9382f,0x2f5d8a][(x-74)/6]);
  for(const[x,z]of[[70,73],[88,73],[72,59],[86,57]]){barrel(x,z);crate(x+1,z+.5,0,.9)}
  // Haefen-Details: Boote im Wasser
  for(const[bx,bz,r]of[[-58,84,0],[-25,95,0],[2,90,0],[66,90,0],[92,82,0]]){dec(bx-1.7,bx+1.7,-.95,-.45,bz-.55,bz+.55,0x5a3a26);dec(bx-.6,bx+.6,-.45,.3,bz-.45,bz+.45,0xd8c9a8)}
  // Laternen, Baeume, Deckung
  for(let i=-3;i<=3;i++)for(let j=-3;j<=2;j++){const x=i*22,z=j*22;if(Math.abs(i)<=1&&Math.abs(j)<=1)continue;
    const cand=[[x+2.2,z+2.2],[x-2.2,z-2.2]];for(const c2 of cand)if(!blocked(c2[0],c2[1],0,.8)&&rr()<.6){lampPost(c2[0],c2[1]);break}}
  for(let x=-88;x<=88;x+=16)if(!blocked(x,SZ-3,0,.8))lampPost(x,SZ-3);
  for(let k=0;k<30;k++){const x=(rr()*2-1)*88,z=-44+rr()*100;if(blocked(x,z,0,1.6))continue;
    if(x>44&&x<90&&z>-22&&z<22)continue;if(x<-44&&z>-22&&z<22)continue;if(Math.abs(x)<24&&Math.abs(z)<24)continue;if(z>56)continue;
    if(rr()<.5)tree(x,z,.8+rr()*.3);else{const h=.9+((rr()*2)|0)*.9;sol(x-.55,x+.55,0,h,z-.55,z+.55,rr()<.5?0x8a6238:0x5a3a26);if(rr()<.5)sol(x+.6,x+1.6,0,.9,z-.45,z+.45,0x8a6238)}}
  // Verstreute Deckung in den Gassen
  for(let k=0;k<26;k++){const x=(rr()*2-1)*88,z=-42+rr()*96;if(blocked(x,z,0,1.2))continue;if(Math.abs(x)<24&&Math.abs(z)<24)continue;if(z>56&&z<SZ)continue;
    const t=rr();if(t<.5)crate(x,z,0,1.1);else if(t<.8){barrel(x,z);barrel(x+.7,z+.3)}else{sol(x-1.2,x+1.2,0,1.0,z-.3,z+.3,0x8f877a)}}

  bake();
  // Meer
  const wm=new THREE.Mesh(new THREE.PlaneGeometry(2*H+40,70),new THREE.MeshStandardMaterial({color:0x2c8196,roughness:.08,metalness:.25,transparent:true,opacity:.94}));
  wm.rotation.x=-Math.PI/2;wm.position.set(0,-.75,SZ+35);wm.receiveShadow=true;scene.add(wm);
  worldMeshes=[...scene.children];scene=keep;WORLD.ready=true;
}
