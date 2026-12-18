// Red Zone: Stadt, Kollision. Wird vor dem Hauptskript geladen, Funktionen laufen erst beim Aufruf.
const WORLD={ready:false,half:98,bld:[],houses:[],trees:[],lootSpots:[],canalZ:-44,canalHW:2.1,bridges:[-44,0,44],
  park:[44,90,0,44],yard:[-88,-66,22,44],plaza:[-22,22,-22,22],labels:[]};
let worldMeshes=[],grid=null;
const GC=8,GN=30,GOFF=120;
const cellOf=v=>{const c=Math.floor((v+GOFF)/GC);return c<0?0:c>=GN?GN-1:c};
function regBox(b){const i0=cellOf(b.min.x),i1=cellOf(b.max.x),j0=cellOf(b.min.z),j1=cellOf(b.max.z);
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)grid[j*GN+i].push(b)}
function blocked(x,z,y=0,r=.4){
  const H=WORLD.half-2;if(x<-H||x>H||z<-H||z>H)return true;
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

  // Boden mit Kanal
  sol(-H-4,H+4,-1.8,0,-H-4,cz0-hw,0xa89880);
  sol(-H-4,H+4,-1.8,0,cz0+hw,H+4,0xa89880);
  dec(-H-4,H+4,-1.9,-1.6,cz0-hw,cz0+hw,0x6f7a78);
  // Stadtmauer
  const wc=0xc9b898;
  sol(-H-1,H+1,0,5.5,-H-1,-H,wc);sol(-H-1,H+1,0,5.5,H,H+1,wc);
  sol(-H-1,-H,0,5.5,-H,H,wc);sol(H,H+1,0,5.5,-H,H,wc);
  for(let x=-H;x<=H;x+=4){dec(x,x+2,5.5,6.1,-H-1,-H-.3,wc);dec(x,x+2,5.5,6.1,H+.3,H+1,wc)}
  for(let z=-H;z<=H;z+=4){dec(-H-1,-H-.3,5.5,6.1,z,z+2,wc);dec(H+.3,H+1,5.5,6.1,z,z+2,wc)}
  // Kanalmauern, Bruecken
  const par=0xb9b2a4,br=WORLD.bridges;
  const segs=[];let cur=-H;for(const b of br){segs.push([cur,b-2.6]);cur=b+2.6}segs.push([cur,H]);
  for(const[a,b]of segs){
    sol(a,b,0,1.25,cz0-hw-.5,cz0-hw,par);sol(a,b,0,1.25,cz0+hw,cz0+hw+.5,par);
    dec(a,b,1.25,1.4,cz0-hw-.65,cz0-hw+.1,0xd6cfc0);dec(a,b,1.25,1.4,cz0+hw-.1,cz0+hw+.65,0xd6cfc0)}
  for(const b of br){
    dec(b-2.5,b+2.5,-.5,0,cz0-hw,cz0+hw,0xb9b2a4);
    for(const s of[-1,1]){sol(b+s*2.5-.15,b+s*2.5+.15,0,1.25,cz0-hw-.5,cz0+hw+.5,par);dec(b+s*2.5-.25,b+s*2.5+.25,1.25,1.4,cz0-hw-.5,cz0+hw+.5,0xd6cfc0)}
    for(const s of[-1,1])dec(b-2.4,b+2.4,-1.6,-.5,cz0+s*(hw-.35),cz0+s*(hw-.35)+.35*s,0x9a9488)}
  // Boote
  for(const[bx,rt]of[[-70,0],[-20,0],[28,0],[72,0]]){
    dec(bx-1.7,bx+1.7,-.95,-.45,cz0-.5,cz0+.5,0x5a3a26);dec(bx-.6,bx+.6,-.45,.3,cz0-.4,cz0+.4,0xd8c9a8)}

  // Plaza mit Brunnen
  const[px0,px1,pz0,pz1]=WORLD.plaza;
  dec(px0,px1,0,.04,pz0,pz1,0xc2b49a);
  sol(-3.5,3.5,0,1,-3.5,3.5,0xb9b2a4);sol(-.6,.6,0,3.6,-.6,.6,0xcfc8ba);
  dec(-3,3,1,1.12,-3,3,0x4aa3c7);dec(-1.4,1.4,3.6,3.9,-1.4,1.4,0xcfc8ba);dec(-.3,.3,3.9,4.5,-.3,.3,0x4aa3c7);
  const stall=(x,z,ry,c1)=>{ // ry: 0 = Verkaufsseite nach +z
    const ax=ry?1:0;const a=ax?[x-.5,x+.5,z-1.3,z+1.3]:[x-1.3,x+1.3,z-.5,z+.5];
    sol(a[0],a[1],0,1,a[2],a[3],0x8a6238);
    for(const sx of[-1,1])for(const sz of[-1,1]){const px=ax?x+sx*.9:x+sx*1.25,pz=ax?z+sz*1.25:z+sz*.9;dec(px-.07,px+.07,0,2.6,pz-.07,pz+.07,0x5a3a26)}
    for(let i=-3;i<3;i++){const cc=(i&1)?0xf1e7d0:c1;
      if(ax)dec(x-1.05,x+1.05,2.55-.0,2.65,z+i*.45,z+i*.45+.45,cc);else dec(x+i*.45,x+i*.45+.45,2.55,2.65,z-1.05,z+1.05,cc)}
    const gx=ax?x:x-.6,gz=ax?z-.6:z;
    dec(gx-.25,gx+.25,1,1.3,gz-.25,gz+.25,pick([0xd9a441,0xb9382f,0x5f8f48]));
    dec(gx+.5*(ax?0:1)-.2,gx+.5*(ax?0:1)+.2,1,1.25,gz+.5*(ax?1:0)-.2,gz+.5*(ax?1:0)+.2,pick([0xd9a441,0xb9382f,0x5f8f48]));
    sol((ax?x:x+1.6)-.4,(ax?x:x+1.6)+.4,0,.8,(ax?z+1.6:z)-.4,(ax?z+1.6:z)+.4,0x75512f)};
  for(const[x,z,r,c]of[[-14,-15,0,0xb9382f],[-4.5,-15,0,0x2f5d4a],[4.5,-15,0,0xd9a441],[14,-15,0,0xb9382f],[-16,6,1,0x2f5d4a],[16,-6,1,0xd9a441]])stall(x,z,r,c);
  const bench=(x,z,ax)=>{ax?(sol(x-.25,x+.25,.4,.55,z-.9,z+.9,0x8a6238),dec(x+.2,x+.3,.55,1.0,z-.9,z+.9,0x75512f),dec(x-.2,x-.1,0,.4,z-.8,z-.65,0x1c2029),dec(x-.2,x-.1,0,.4,z+.65,z+.8,0x1c2029))
    :(sol(x-.9,x+.9,.4,.55,z-.25,z+.25,0x8a6238),dec(x-.9,x+.9,.55,1.0,z+.2,z+.3,0x75512f),dec(x-.8,x-.65,0,.4,z-.2,z-.1,0x1c2029),dec(x+.65,x+.8,0,.4,z-.2,z-.1,0x1c2029))};
  for(const[x,z,a]of[[-8,-6,0],[8,-6,0],[-8,8,0],[8,8,0],[-6,-12,0],[6,-12,0]])bench(x,z,a);
  const tree=(x,z,s=1)=>{
    sol(x-.25*s,x+.25*s,0,3.2*s,z-.25*s,z+.25*s,0x75512f);
    for(const[ox,oy,oz,r,c]of[[0,4,0,2,0x3f6b32],[.9,3.4,.4,1.5,0x4d7a3a],[-.8,3.6,-.5,1.6,0x2f5a2c]]){
      const m=new THREE.Mesh(new THREE.IcosahedronGeometry(r*s,1),leafMat(c));m.position.set(x+ox*s,oy*s,z+oz*s);scene.add(m)}
    WORLD.trees.push([x,z])};
  for(const[x,z]of[[-18,-18],[18,-18],[-18,18],[18,18]]){sol(x-1,x+1,0,.5,z-1,z+1,0xb9b2a4);tree(x,z,.9)}

  // Park
  const[ka0,ka1,kz0,kz1]=WORLD.park;
  dec(ka0,ka1,0,.05,kz0,kz1,0x5f8f48);
  dec(60,72,.05,.09,14,26,0x3a8fa0);
  sol(59.6,72.4,0,.45,13.6,14,0xb9b2a4);sol(59.6,72.4,0,.45,26,26.4,0xb9b2a4);sol(59.6,60,0,.45,14,26,0xb9b2a4);sol(72,72.4,0,.45,14,26,0xb9b2a4);
  for(let i=0;i<16;i++){const x=ka0+3+rr()*(ka1-ka0-6),z=kz0+3+rr()*(kz1-kz0-6);if(x>57&&x<75&&z>11&&z<29)continue;tree(x,z,.8+rr()*.5)}
  for(const[x,z,w,d]of[[50,6,6,.9],[84,38,6,.9],[50,38,.9,6],[84,6,.9,6]])sol(x-w/2,x+w/2,0,1.2,z-d/2,z+d/2,0x35602c);
  bench(66,10,0);bench(66,30,0);bench(54,20,1);bench(80,20,1);
  // Kirchhof
  const[ya0,ya1,yz0,yz1]=WORLD.yard;
  dec(ya0,ya1,0,.05,yz0,yz1,0x5f8f48);
  for(let i=0;i<9;i++){const x=ya0+3+(i%3)*6.5,z=yz0+4+((i/3)|0)*6;sol(x-.4,x+.4,0,1.3,z-.12,z+.12,0xb9b2a4)}
  tree(-86,25,1);tree(-68,41,1);tree(-86,41,.9);
  sol(ya0-.1,ya0+.1,0,1.1,yz0,yz1,0x35602c);sol(ya0,ya1,0,1.1,yz0-.1,yz0+.1,0x35602c);sol(ya0,ya1,0,1.1,yz1-.1,yz1+.1,0x35602c);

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

  // Raster aus Grundstuecken
  const special=new Set(['3,3','4,3','3,4','4,4','1,5','0,5','2,6','6,4','7,4','6,5','7,5']);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    if(special.has(i+','+j))continue;
    const x=i*22-77,z=j*22-77,canalRow=(j===1||j===2);
    if((i+j*3)%4===0&&!canalRow){
      const rot=rr()<.5?0:2,c1=pick(bchoice),c2=pick(bchoice);
      building({cx:x-4.3,cz:z,W:8.2,D:14,rot,floors:1,fh:4.4,col:c1,roof:'flat',kind:'shop',ww:2.2,win:[.6,2.5],doorW:1.6,doorX:0,back:true,noAwning:false});
      building({cx:x+4.3,cz:z,W:8.2,D:13.5,rot,floors:1,fh:4.4,col:c2,roof:'flat',kind:'shop',ww:2.2,win:[.6,2.5],doorW:1.6,doorX:0,back:true});
      continue}
    const W=12.6+rr()*4.2,D=canalRow?12.2:12.3+rr()*3.6;
    const two=rr()<.72,rot=canalRow?(j===1?2:0):(rr()*4|0);
    building({cx:x+(rr()-.5)*2.4,cz:z+(canalRow?0:(rr()-.5)*2),W,D,rot,floors:two?2:1,fh:two?3.7:4.2,col:pick(bchoice),
      roof:(two&&rr()<.6)||rr()<.35?'gable':'flat',balcony:two&&rr()<.5,back:rr()<.45,rh:2+rr()*1.2})}
  // Kirche (1,5) mit Turm im Kirchhof
  {const cx=-55,cz=33;
    const c=building({cx,cz,W:13,D:19,rot:0,floors:1,fh:9.5,col:0xe8dcc4,roof:'gable',rh:4.2,kind:'church',church:true,doorW:2.6,doorH:3.6,doorX:0,ww:1.3,win:[2.6,6.6],open:true,noAwning:true,back:false});
    const T2=c.T;
    for(let k=0;k<5;k++)for(const s of[-1,1]){const p1=T2(s*2.8,5-k*2.2);sol(p1[0]-1.4,p1[0]+1.4,0,.9,p1[1]-.28,p1[1]+.28,0x75512f);dec(p1[0]-1.4,p1[0]+1.4,.9,1.5,p1[1]-.35,p1[1]-.25,0x75512f)}
    {const a=T2(0,-8.2);sol(a[0]-1.7,a[0]+1.7,0,1.1,a[1]-.6,a[1]+.6,0xcfc8ba);dec(a[0]-1.4,a[0]+1.4,1.1,1.2,a[1]-.4,a[1]+.4,0xb9382f);dec(a[0]-.1,a[0]+.1,1.2,1.7,a[1]-.1,a[1]+.1,0xfff0c8,0xffd070)}
    // Turm neben der Kirche
    const tx=-65.8,tz=36;sol(tx-3,tx+3,0,22,tz-3,tz+3,0xcbb894);dec(tx-3.4,tx+3.4,18.5,19,tz-3.4,tz+3.4,0xead9b5);dec(tx-3.5,tx+3.5,22,22.6,tz-3.5,tz+3.5,0xa8482f);dec(tx-2.5,tx+2.5,22.6,23.2,tz-2.5,tz+2.5,0x943d28);dec(tx-1.5,tx+1.5,23.2,23.8,tz-1.5,tz+1.5,0x943d28);dec(tx-.2,tx+.2,23.8,26,tz-.2,tz+.2,0x1c2029);
    dec(tx-1,tx+1,19.1,21.4,tz+2.95,tz+3.2,0x1c2029);dec(tx-1,tx+1,19.1,21.4,tz-3.2,tz-2.95,0x1c2029);
    WORLD.bld.push({x0:tx-3,x1:tx+3,z0:tz-3,z1:tz+3,c:0xcbb894,k:'tower'})}
  // Lagerhalle (2,6)
  {const c=building({cx:-33,cz:55,W:18,D:16,rot:0,floors:1,fh:6.8,col:0xb5a58a,roof:'gable',rh:2.8,kind:'warehouse',stock:true,doorW:3.2,doorH:3.2,doorX:0,ww:2.2,win:[3.4,5.2],back:true,open:true,noAwning:true});
    for(let k=0;k<8;k++){const p1=c.T((rr()-.5)*12,(rr()-.5)*10);const h=.9+((rr()*3)|0)*.9;if(blockedBox(p1[0],p1[1],1.3))continue;sol(p1[0]-.65,p1[0]+.65,0,h,p1[1]-.65,p1[1]+.65,0x8a6238)}}
  function blockedBox(x,z,r){return blocked(x,z,0,r)}

  // Strassenmoebel
  const lampPost=(x,z)=>{dec(x-.1,x+.1,0,3.6,z-.1,z+.1,0x1c2029);dec(x-.3,x+.3,3.6,4.0,z-.3,z+.3,0xfff0c8,0xffd9a0);dec(x-.4,x+.4,4.0,4.15,z-.4,z+.4,0x1c2029);WORLD.lamps=(WORLD.lamps||[]);WORLD.lamps.push([x,z])};
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const x=i*22,z=j*22+(j===-2?0:0);if(Math.abs(i)<=1&&Math.abs(j)<=1)continue;
    const cand=[[x+2.2,z+2.2],[x-2.2,z-2.2]];for(const c2 of cand)if(!blocked(c2[0],c2[1],0,.8)&&!inCanal(c2[0],c2[1])&&rr()<.6){lampPost(c2[0],c2[1]);break}}
  for(let k=0;k<26;k++){const x=(rr()*2-1)*88,z=(rr()*2-1)*88;if(inCanal(x,z)||blocked(x,z,0,1.6))continue;
    if(x>ka0-3&&x<ka1+3&&z>kz0-3&&z<kz1+3)continue;if(Math.abs(x)<23&&Math.abs(z)<23)continue;
    if(rr()<.45)tree(x,z,.8+rr()*.3);else{const h=.9+((rr()*2)|0)*.9;sol(x-.55,x+.55,0,h,z-.55,z+.55,rr()<.5?0x8a6238:0x5a3a26);if(rr()<.5)sol(x+.6,x+1.6,0,.9,z-.45,z+.45,0x8a6238)}}

  bake();
  // Wasser (nach dem Zusammenfassen)
  const wm=new THREE.Mesh(new THREE.PlaneGeometry(2*H+8,2*hw),new THREE.MeshStandardMaterial({color:0x2f7f8f,roughness:.06,metalness:.15}));
  wm.rotation.x=-Math.PI/2;wm.position.set(0,-.85,cz0);wm.receiveShadow=true;scene.add(wm);
  worldMeshes=[...scene.children];scene=keep;WORLD.ready=true;
}
