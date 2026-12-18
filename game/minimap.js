// Red Zone: Minimap (rotiert mit dir) und grosse Karte (Taste M)
(()=>{
const css=document.createElement('style');
css.textContent=`
#mini{position:fixed;top:16px;right:16px;width:216px;height:216px;border-radius:50%;border:3px solid #ffffffd9;box-shadow:0 3px 16px #000b,inset 0 0 0 2px #0006;overflow:hidden;pointer-events:none;background:#1b2a3a}
#mini canvas{display:block;width:100%;height:100%}
#bigmap{position:fixed;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;background:#0b1424cc;gap:8px;z-index:20}
#bigmap canvas{border:3px solid #ffffffd9;box-shadow:0 6px 34px #000c;background:#1b2a3a}
#bigmap span{color:#c5d0e0;font-weight:600;text-shadow:0 1px 3px #000}
body.menuopen #mini,body.menuopen #bigmap{display:none!important}`;
document.head.appendChild(css);
const mini=document.createElement('div');mini.id='mini';const mc=document.createElement('canvas');mc.width=mc.height=432;mini.appendChild(mc);document.body.appendChild(mini);
const big=document.createElement('div');big.id='bigmap';const bc=document.createElement('canvas');const cap=document.createElement('span');cap.textContent='Mausrad-Klick = Ping setzen \u00b7 M = Karte schliessen';big.append(bc,cap);document.body.appendChild(big);
const mg=mc.getContext('2d'),bg=bc.getContext('2d');

const SC=5;let OFF=104,stat=null;
function buildStatic(){
  OFF=WORLD.half+6;const size=Math.round(2*OFF*SC),c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');
  const X=x=>(x+OFF)*SC,Z=z=>(z+OFF)*SC,H=WORLD.half;
  const rect=(x0,x1,z0,z1,col)=>{g.fillStyle=col;g.fillRect(X(x0),Z(z0),(x1-x0)*SC,(z1-z0)*SC)};
  g.fillStyle='#252c3a';g.fillRect(0,0,size,size);
  rect(-H,H,-H,H,'#a89a82');
  rect(...WORLD.plaza.slice(0,2),...WORLD.plaza.slice(2),'#c9bb9f');
  const pk=WORLD.park;rect(pk[0],pk[1],pk[2],pk[3],'#6f9a54');
  const yd=WORLD.yard;rect(yd[0],yd[1],yd[2],yd[3],'#6f9a54');
  rect(60,72,14,26,'#3f8ea3');
  rect(-H,H,WORLD.canalZ-WORLD.canalHW-.5,WORLD.canalZ+WORLD.canalHW+.5,'#8f9499');
  rect(-H,H,WORLD.canalZ-WORLD.canalHW,WORLD.canalZ+WORLD.canalHW,'#3f8ea3');
  for(const b of WORLD.bridges)rect(b-2.6,b+2.6,WORLD.canalZ-WORLD.canalHW-.5,WORLD.canalZ+WORLD.canalHW+.5,'#d6cfc0');
  for(const b of WORLD.bld)rect(b.x0,b.x1,b.z0,b.z1,b.k==='tower'?'#a8906a':b.k==='church'?'#e8dcc4':b.k==='warehouse'?'#d6c9ad':'#ece3cf');
  g.fillStyle='#2e3441';
  for(const b of boxes){const h=b.max.y-b.min.y;if(h>1.5&&b.min.y<1.2&&Math.min(b.max.x-b.min.x,b.max.z-b.min.z)<8&&b.max.x-b.min.x>.08&&b.max.z-b.min.z>.08)g.fillRect(X(b.min.x),Z(b.min.z),(b.max.x-b.min.x)*SC,(b.max.z-b.min.z)*SC)}
  for(const b of WORLD.bld)if(b.k==='tower'){g.fillStyle='#8a7550';g.fillRect(X(b.x0),Z(b.z0),(b.x1-b.x0)*SC,(b.z1-b.z0)*SC)}
  g.fillStyle='#4f7c3a';for(const t of WORLD.trees){g.beginPath();g.arc(X(t[0]),Z(t[1]),2.1*SC,0,7);g.fill()}
  g.fillStyle='#4aa3c7';g.beginPath();g.arc(X(0),Z(0),3.4*SC,0,7);g.fill();g.fillStyle='#cfc8ba';g.beginPath();g.arc(X(0),Z(0),1*SC,0,7);g.fill();
  g.fillStyle='#ffd070';for(const l of WORLD.lamps||[]){g.beginPath();g.arc(X(l[0]),Z(l[1]),.7*SC,0,7);g.fill()}
  return c}

const now=()=>performance.now();
function overlays(g,k,W,pxm){ // Zone, Beute, Pings; Koordinaten wie in der statischen Karte, k = Pixel pro Kartenpixel
  g.beginPath();g.rect(-4000,-4000,12000,12000);g.arc(W(0,0)[0],W(0,0)[1],zone*SC,0,7,true);g.fillStyle='rgba(140,50,220,.22)';g.fill('evenodd');
  g.beginPath();g.arc(W(0,0)[0],W(0,0)[1],zone*SC,0,7);g.lineWidth=3/k;g.strokeStyle='#b46bff';g.stroke();
  for(const l of loot){const q=W(l.m.position.x,l.m.position.z);
    if(!pxm.maxd||Math.hypot(l.m.position.x-p.x,l.m.position.z-p.z)>18)continue;
    if(Math.abs(l.y-p.y)>2.5&&pxm.maxd)continue;
    g.fillStyle=l.hp?'#2ee66b':'#ffc53d';g.strokeStyle='#10202e';g.lineWidth=1.2/k;
    g.beginPath();if(l.hp){const s=3.2/k;g.rect(q[0]-s,q[1]-s,2*s,2*s)}else g.arc(q[0],q[1],3.2/k,0,7);g.fill();g.stroke()}
  const t=now();
  for(const pg of window.PINGS||[]){const q=W(pg.x,pg.z),a=(t-pg.t)/1000,pu=1+.25*Math.sin(a*8);
    g.save();g.translate(q[0],q[1]);g.rotate(Math.PI/4);g.fillStyle='#ffe14a';g.strokeStyle='#10202e';g.lineWidth=1.6/k;const s=4.4*pu/k;g.fillRect(-s,-s,2*s,2*s);g.strokeRect(-s,-s,2*s,2*s);g.restore();
    g.strokeStyle=`rgba(255,225,74,${Math.max(0,1-(a%1.5)/1.5)})`;g.lineWidth=2/k;g.beginPath();g.arc(q[0],q[1],(6+(a%1.5)*16)/k,0,7);g.stroke()}
  for(const b of bots){const bp=b.g.position,d=Math.hypot(bp.x-p.x,bp.z-p.z),q=W(bp.x,bp.z),a=(t-(b.ping||-1e9))/1000;
    if((a<3&&d<110)||(b.rev||0)>t){const al=(b.rev||0)>t?1:1-a/3;g.fillStyle=`rgba(255,60,70,${.35+.65*al})`;g.beginPath();g.arc(q[0],q[1],5/k,0,7);g.fill();
      g.strokeStyle=`rgba(255,80,90,${al})`;g.lineWidth=2/k;g.beginPath();g.arc(q[0],q[1],(7+a*14)/k,0,7);g.stroke()}
    else if(d<13&&Math.abs(bp.y-p.y)<2.5){g.fillStyle='rgba(255,170,60,.85)';g.beginPath();g.arc(q[0],q[1],3.6/k,0,7);g.fill()}}}

function arrow(g,x,y,rot,s){g.save();g.translate(x,y);g.rotate(rot);g.beginPath();g.moveTo(0,-s*1.25);g.lineTo(s*.85,s*.9);g.lineTo(0,s*.4);g.lineTo(-s*.85,s*.9);g.closePath();
  g.fillStyle='#ffffff';g.strokeStyle='#0b1424';g.lineWidth=Math.max(1.5,s*.22);g.stroke();g.fill();g.restore()}

function drawMini(){
  const S=mc.width,Rr=S/2,view=46,k=(Rr/view)/SC,W=(x,z)=>[(x+OFF)*SC,(z+OFF)*SC];
  mg.clearRect(0,0,S,S);mg.save();mg.translate(Rr,Rr);mg.rotate(cam.rotation.y);mg.scale(k,k);
  const c=W(p.x,p.z);mg.translate(-c[0],-c[1]);mg.imageSmoothingEnabled=true;mg.drawImage(stat,0,0);
  overlays(mg,k,W,{maxd:view*1.1});mg.restore();
  mg.beginPath();mg.moveTo(Rr,Rr);mg.arc(Rr,Rr,Rr*.5,-Math.PI/2-.62,-Math.PI/2+.62);mg.closePath();mg.fillStyle='rgba(255,255,255,.2)';mg.fill();
  arrow(mg,Rr,Rr,0,11);
  const a=cam.rotation.y,nx=Rr+(Rr-22)*Math.sin(a),ny=Rr-(Rr-22)*Math.cos(a);
  mg.fillStyle='#0b1424cc';mg.beginPath();mg.arc(nx,ny,14,0,7);mg.fill();mg.fillStyle='#fff';mg.font='700 18px system-ui';mg.textAlign='center';mg.textBaseline='middle';mg.fillText('N',nx,ny+1);
  const out=Math.hypot(p.x,p.z)>zone;mini.style.borderColor=out?'#ff5a6e':'#ffffffd9';
  if(p.y>2.5){mg.fillStyle='#0b1424cc';mg.fillRect(Rr-52,S-44,104,26);mg.fillStyle='#ffc53d';mg.font='700 17px system-ui';mg.fillText('Obergeschoss',Rr,S-30)}}

let bigOn=false;
window.toggleMap=()=>{bigOn=!bigOn;window.mapOpen=bigOn;big.style.display=bigOn?'flex':'none';
  if(bigOn){drawBig();try{document.exitPointerLock()}catch(e){}}
  else{try{const r=ren.domElement.requestPointerLock();r&&r.catch&&r.catch(()=>{})}catch(e){}}};
bc.style.cursor='crosshair';
bc.addEventListener('mousedown',e=>{if(!bigOn)return;e.preventDefault();
  if(e.button===1){const r=bc.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*2*OFF-OFF,z=(e.clientY-r.top)/r.height*2*OFF-OFF;if(window.addPing)addPing(x,z,p.y,e.button===1?1:0)}});
bc.addEventListener('auxclick',e=>e.preventDefault());
const LABELS=[['Kanal',-78,WORLD.canalZ-4],['Markt',0,-25],['Kirche',-55,20],['Park',67,-2],['Lagerhalle',-33,45],['Kirchhof',-77,46],['Turm',-65.8,29]];
function drawBig(){
  const sz=Math.floor(Math.min(innerWidth*.92,innerHeight*.84));if(bc.width!==sz){bc.width=bc.height=sz}
  const k=sz/(2*OFF*SC),W=(x,z)=>[(x+OFF)*SC,(z+OFF)*SC];
  bg.clearRect(0,0,sz,sz);bg.save();bg.scale(k,k);bg.drawImage(stat,0,0);overlays(bg,k,W,{});bg.restore();
  bg.font='700 15px system-ui';bg.textAlign='center';bg.fillStyle='#0b1424';
  for(const[n,x,z]of LABELS){const q=W(x,z);bg.lineWidth=4;bg.strokeStyle='#ffffffe6';bg.strokeText(n,q[0]*k,q[1]*k);bg.fillText(n,q[0]*k,q[1]*k)}
  const q=W(p.x,p.z);arrow(bg,q[0]*k,q[1]*k,cam.rotation.y,10)}

let lastT=0;
(function tick(t){requestAnimationFrame(tick);
  if(typeof WORLD==='undefined'||!WORLD.ready||typeof p==='undefined'||!p)return;
  if(!stat)stat=buildStatic();
  if(!run){bigOn=false;window.mapOpen=false;big.style.display='none'}
  if(over||!run)return;
  if(t-lastT<33)return;lastT=t;
  drawMini();if(bigOn)drawBig()})(0);
})();
