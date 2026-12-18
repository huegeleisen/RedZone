// Red Zone: Agenten (Echo, Dune), neues HUD, Pings, Loot nur in der Naehe
(()=>{
const $=id=>document.getElementById(id);
const AGENTS=window.AGENTS={
  echo:{name:'Echo',color:'#35d6ff',role:'Aufkl\u00e4rer',desc:'Zieht ein Ger\u00e4t und scannt die Gegend. Zeigt alle Gegner 5 Sekunden lang durch W\u00e4nde.',
    icon:'<circle cx="24" cy="24" r="4"/><path d="M14 14a14 14 0 0 0 0 20M34 14a14 14 0 0 1 0 20M8 8a22 22 0 0 0 0 32M40 8a22 22 0 0 1 0 32"/>'},
  dune:{name:'Dune',color:'#e0bf7e',role:'St\u00f6rer',desc:'Wirft eine Sandblend-Granate. Wer sie sieht, ist 3 Sekunden geblendet.',
    icon:'<circle cx="24" cy="28" r="10"/><path d="M20 18h8M24 18v-6l5-3M10 42c6-4 10-4 14 0s10 4 14 0"/>'}
};
let agent=localStorage.getItem('rzagent');if(!AGENTS[agent])agent='echo';
window.getAgent=()=>agent;
window.setAgent=id=>{if(!AGENTS[id])return;agent=id;localStorage.setItem('rzagent',id);paintAb()};

// ---------- CSS + HUD ----------
const css=document.createElement('style');
css.textContent=`
#me{display:none!important}
#hud .h2 div{position:static;pointer-events:none}#hud #ab2 .ic{position:relative}
.h2{position:fixed;bottom:26px;font-family:system-ui,'Segoe UI',sans-serif;color:#fff;pointer-events:none;z-index:4;text-shadow:0 2px 6px #000}
#hp2{left:26px;width:300px;padding:12px 16px 14px;background:linear-gradient(90deg,#05080dd9,#05080da0);border-left:6px solid #37e07a;border-radius:6px 14px 14px 6px}
#hp2 .l{font-size:13px;font-weight:800;letter-spacing:.2em;color:#9fb0c7}
#hp2 .n{font-size:64px;font-weight:900;line-height:1;display:flex;align-items:baseline;gap:10px}
#hp2 .n i{font-style:normal;font-size:30px;color:#37e07a}
#hp2 .bar{height:14px;background:#ffffff20;border-radius:7px;overflow:hidden;margin-top:6px}
#hp2 .bar b{display:block;height:100%;width:100%;background:#37e07a;border-radius:7px;transition:width .15s,background .2s}
#hp2.low{border-left-color:#ff3b4d;animation:pulse .6s infinite alternate}
#hp2.low .n i{color:#ff3b4d}
@keyframes pulse{to{box-shadow:0 0 28px #ff3b4daa}}
#am2{right:26px;min-width:240px;padding:12px 18px 14px;background:linear-gradient(270deg,#05080dd9,#05080da0);border-right:6px solid #ffc53d;border-radius:14px 6px 6px 14px;text-align:right}
#am2 .l{font-size:13px;font-weight:800;letter-spacing:.2em;color:#9fb0c7}
#am2 .n{font-size:76px;font-weight:900;line-height:1;display:flex;justify-content:flex-end;align-items:baseline;gap:10px}
#am2 .n small{font-size:30px;color:#c5d0e0;font-weight:700}
#am2 .t{display:flex;gap:2px;justify-content:flex-end;margin-top:8px}
#am2 .t b{width:5px;height:16px;background:#ffffff22;border-radius:1px}
#am2 .t b.on{background:#ffc53d}
#am2.low{border-right-color:#ff3b4d}#am2.low .n{color:#ff6070}#am2.low .t b.on{background:#ff3b4d}
#am2 .r{font-size:16px;font-weight:800;letter-spacing:.14em;color:#ffc53d;height:20px;margin-top:6px}
#am2.rel .n{opacity:.35}
#am2.mel .t{display:none}
#ab2{left:50%;transform:translateX(-50%);bottom:30px;display:flex;align-items:center;gap:14px;padding:10px 20px 10px 12px;background:#05080dcc;border-radius:50px;border:2px solid var(--ac,#35d6ff)}
#ab2 .ic{position:relative;width:62px;height:62px;border-radius:50%;background:#0b1018;display:flex;align-items:center;justify-content:center}
#ab2 .ic::before{content:'';position:absolute;inset:0;border-radius:50%;background:conic-gradient(#0000 var(--p,0deg),var(--ac,#35d6ff) 0);padding:3px;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
#ab2 svg{width:36px;height:36px;stroke:var(--ac);fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
#ab2 .t1{font-size:15px;font-weight:800;letter-spacing:.1em;text-transform:uppercase}
#ab2 .t2{font-size:13px;color:#9fb0c7;margin-top:2px}
#ab2 .k{display:inline-block;min-width:22px;padding:1px 7px;margin-right:6px;border:1px solid #ffffff55;border-bottom-width:3px;border-radius:5px;font-weight:800;color:#fff;text-align:center}
#ab2.rdy .t2{color:var(--ac);font-weight:700}
#blind{position:fixed;inset:0;z-index:9;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 50%,#ecd7a6 0,#dcc088 55%,#c9a463 100%)}
#pingl{position:fixed;left:50%;top:30%;transform:translateX(-50%);font:700 16px system-ui;color:#ffe14a;text-shadow:0 2px 6px #000;opacity:0;pointer-events:none;z-index:6}
`;
document.head.appendChild(css);
const hud=$('hud');
const mk=(id,cls,html)=>{const d=document.createElement('div');d.id=id;d.className='h2 '+(cls||'');d.innerHTML=html;hud.appendChild(d);return d};
const hp2=mk('hp2','','<div class="l">LEBEN</div><div class="n"><span>100</span><i>+</i></div><div class="bar"><b></b></div>');
const am2=mk('am2','','<div class="l">MUNITION</div><div class="n"><span>30</span><small>/ 90</small></div><div class="t"></div><div class="r"></div>');
const ab2=mk('ab2','rdy','<div class="ic"><svg viewBox="0 0 48 48"></svg></div><div><div class="t1"></div><div class="t2"></div></div>');
const blind=document.createElement('div');blind.id='blind';document.body.appendChild(blind);
const hpN=hp2.querySelector('.n span'),hpB=hp2.querySelector('.bar b'),amN=am2.querySelector('.n span'),amR=am2.querySelector('.n small'),amT=am2.querySelector('.t'),amMsg=am2.querySelector('.r');
for(let i=0;i<30;i++)amT.appendChild(document.createElement('b'));
const ticks=[...amT.children];
function paintAb(){const a=AGENTS[agent];ab2.style.setProperty('--ac',a.color);ab2.querySelector('svg').innerHTML=a.icon;ab2.querySelector('.t1').textContent=a.name}
paintAb();

// ---------- Pings ----------
const PINGS=window.PINGS=[];
const icv=document.createElement('canvas');icv.width=icv.height=128;{const g=icv.getContext('2d');g.translate(64,64);g.rotate(Math.PI/4);g.fillStyle='#ffe14a';g.strokeStyle='#201800';g.lineWidth=7;g.fillRect(-34,-34,68,68);g.strokeRect(-34,-34,68,68);g.rotate(-Math.PI/4);g.fillStyle='#201800';g.fillRect(-5,-22,10,30);g.fillRect(-5,15,10,10)}
const pingTex=new THREE.CanvasTexture(icv);
window.addPing=(x,z,y,fromView)=>{
  while(PINGS.length>=3){const o=PINGS.shift();scene.remove(o.sp)}
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:pingTex,depthTest:false,transparent:true,toneMapped:false,fog:false}));
  const gy=fromView?y:y+1.6;sp.position.set(x,gy,z);sp.renderOrder=20;scene.add(sp);
  PINGS.push({x,z,y:gy,t:performance.now(),sp});if(window.sfx)sfx.ping()};
const _v=new THREE.Vector3(),_d=new THREE.Vector3();
function pingLook(){
  cam.getWorldDirection(_d);ray.set(cam.position,_d);const h=ray.intersectObjects(walls)[0];
  const pt=h?h.point:cam.position.clone().addScaledVector(_d,70);addPing(pt.x,pt.z,pt.y+.4,true)}
addEventListener('mousedown',e=>{if(e.button===1){e.preventDefault();if(typeof run!=='undefined'&&run&&!window.mapOpen)pingLook()}},true);

// ---------- Echo ----------
const dev=new THREE.Group();dev.scale.setScalar(.8);dev.visible=false;gunScene.add(dev);
const sc=document.createElement('canvas');sc.width=128;sc.height=192;const sg=sc.getContext('2d'),stex=new THREE.CanvasTexture(sc);
{const bm=new THREE.MeshStandardMaterial({color:0x1b1f27,roughness:.4,metalness:.7}),add=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);dev.add(o);return o};
 add(new THREE.BoxGeometry(.16,.27,.032),bm,0,0,0);
 add(new THREE.PlaneGeometry(.135,.2),new THREE.MeshBasicMaterial({map:stex,toneMapped:false}),0,.012,.0175);
 add(new THREE.CylinderGeometry(.006,.006,.12,6),bm,.06,.19,0);
 add(new THREE.SphereGeometry(.011,8,8),new THREE.MeshBasicMaterial({color:0x35d6ff,toneMapped:false}),.06,.255,0);
 const sl=add(new THREE.CylinderGeometry(.05,.065,.5,12),new THREE.MeshStandardMaterial({color:0x4a5a40,roughness:.9}),.03,-.35,.1);sl.rotation.x=.45;
 add(new THREE.SphereGeometry(.052,12,10),new THREE.MeshStandardMaterial({color:0x222426,roughness:.8}),.06,-.14,.05)}
let eAge=-1,eScanned=false;const rings=[],marks=[];let revealEnd=0;
function drawScreen(now){
  const g=sg;g.fillStyle='#021712';g.fillRect(0,0,128,192);
  g.strokeStyle='#0e6b52';g.lineWidth=1;const cx=64,cy=100;
  for(const r of[18,36,54]){g.beginPath();g.arc(cx,cy,r,0,7);g.stroke()}
  g.beginPath();g.moveTo(cx-60,cy);g.lineTo(cx+60,cy);g.moveTo(cx,cy-60);g.lineTo(cx,cy+60);g.stroke();
  const a=now/260%(Math.PI*2);const gr=g.createConicGradient?g.createConicGradient(a-Math.PI/2,cx,cy):null;
  if(gr){gr.addColorStop(0,'rgba(53,214,255,0)');gr.addColorStop(.12,'rgba(53,214,255,.0)');gr.addColorStop(.97,'rgba(53,214,255,.0)');gr.addColorStop(1,'rgba(53,214,255,.55)');g.fillStyle=gr;g.beginPath();g.arc(cx,cy,56,0,7);g.fill()}
  g.strokeStyle='#35d6ff';g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.sin(a)*56,cy-Math.cos(a)*56);g.stroke();
  if(eScanned)for(const b of bots){const dx=b.g.position.x-p.x,dz=b.g.position.z-p.z,c=Math.cos(cam.rotation.y),s=Math.sin(cam.rotation.y);
    const rx=dx*c-dz*s,rz=dx*s+dz*c,k=54/70;if(Math.hypot(rx,rz)*k<56){g.fillStyle='#ff4455';g.beginPath();g.arc(cx+rx*k,cy+rz*k,3.2,0,7);g.fill()}}
  g.fillStyle='#fff';g.beginPath();g.moveTo(cx,cy-5);g.lineTo(cx+4,cy+4);g.lineTo(cx-4,cy+4);g.fill();
  g.fillStyle='#35d6ff';g.font='bold 13px monospace';g.fillText('ECHO-SCAN',22,16);g.fillStyle='#0e6b52';g.fillText(eScanned?'ZIELE ERFASST':'SUCHE ...',16,184);
  stex.needsUpdate=true}
function doScan(){
  eScanned=true;revealEnd=performance.now()+5000;if(window.sfx)sfx.scan();
  const m=new THREE.Mesh(new THREE.RingGeometry(.92,1,64),new THREE.MeshBasicMaterial({color:0x35d6ff,transparent:true,opacity:.9,depthTest:false,side:THREE.DoubleSide,toneMapped:false,fog:false}));
  m.rotation.x=-Math.PI/2;m.position.set(p.x,p.y+.15,p.z);m.renderOrder=30;scene.add(m);rings.push({m,t:0});
  const dome=new THREE.Mesh(new THREE.SphereGeometry(1,32,16),new THREE.MeshBasicMaterial({color:0x35d6ff,transparent:true,opacity:.08,depthTest:false,side:THREE.BackSide,blending:THREE.AdditiveBlending,toneMapped:false,fog:false}));
  dome.position.set(p.x,p.y+1,p.z);dome.renderOrder=29;scene.add(dome);rings.push({m:dome,t:0,dome:1})}
function markFor(b){
  const g=new THREE.Group(),mt=new THREE.MeshBasicMaterial({color:0xff3b4d,transparent:true,opacity:.6,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:false});
  const body=new THREE.Mesh(new THREE.CylinderGeometry(.3,.28,1.35,10),mt);body.position.y=.9;body.renderOrder=28;g.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),mt);head.position.y=1.72;head.renderOrder=28;g.add(head);
  scene.add(g);return g}
function echoStep(dt,now){
  if(eAge>=0){
    eAge+=dt;const T=eAge;let y=-.5;
    if(T<.35)y=-.5+.29*(1-Math.pow(1-T/.35,2));else if(T<1.25)y=-.21+Math.sin(T*9)*.004;else y=-.21-.29*Math.min(1,(T-1.25)/.35);
    dev.position.set(-.1,y,-.5);dev.rotation.set(-.3,.28,.0);drawScreen(now);
    if(T>=.55&&!eScanned)doScan();
    if(T>=1.6){eAge=-1;dev.visible=false;gun.visible=true;eScanned=eScanned&&now<revealEnd}}
  for(let i=rings.length-1;i>=0;i--){const r=rings[i];r.t+=dt;const k=r.t/1.1,s=1+k*(r.dome?70:75);r.m.scale.set(s,s,s);r.m.material.opacity=Math.max(0,(r.dome?.12:.9)*(1-k));
    if(k>=1){scene.remove(r.m);rings.splice(i,1)}}
  // Markierungen
  const live=now<revealEnd;
  for(let i=marks.length-1;i>=0;i--){const m=marks[i];if(!live||!bots.includes(m.b)){scene.remove(m.g);marks.splice(i,1)}else{m.g.position.copy(m.b.g.position);m.g.children.forEach(c=>c.material.opacity=.45+.2*Math.sin(now/120))}}
  if(live){for(const b of bots){b.rev=revealEnd;if(!marks.some(m=>m.b===b)){const g=markFor(b);g.position.copy(b.g.position);marks.push({b,g})}}}
}

// ---------- Dune ----------
const sandTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(235,210,150,1)');gr.addColorStop(.6,'rgba(220,185,120,.6)');gr.addColorStop(1,'rgba(210,170,100,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const nades=[],clouds=[];let blindT=0;
const gmat=new THREE.MeshStandardMaterial({color:0xd8b878,roughness:.5,metalness:.5,emissive:0x3a2a10});
function throwNade(){
  cam.getWorldDirection(_d);const m=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.17,10),gmat);
  m.position.copy(cam.position).addScaledVector(_d,.6);m.position.y-=.12;scene.add(m);
  const v=_d.clone().multiplyScalar(17);v.y+=3.5;v.x+=(p.vx||0)*.5;v.z+=(p.vz||0)*.5;
  nades.push({m,v,t:0,b:0});if(window.sfx)sfx.throw();
  evs.push({q:++evq,t:performance.now(),x:+m.position.x.toFixed(2),y:+m.position.y.toFixed(2),z:+m.position.z.toFixed(2),vx:+v.x.toFixed(2),vy:+v.y.toFixed(2),vz:+v.z.toFixed(2)})}
// Online: Granaten-Ereignisse fuer andere Spieler
const evs=[],lastQ={};let evq=0;
window.netEv=()=>{const n=performance.now();while(evs.length&&n-evs[0].t>3500)evs.shift();return evs.length?evs.map(e=>({q:e.q,x:e.x,y:e.y,z:e.z,vx:e.vx,vy:e.vy,vz:e.vz})):0};
window.onNetEv=(id,list)=>{if(!Array.isArray(list))return;
  if(lastQ[id]===undefined){lastQ[id]=Math.max(0,...list.map(e=>e.q));return}
  for(const e of list){if(e.q<=lastQ[id])continue;lastQ[id]=e.q;
    const m=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.17,10),gmat);m.position.set(e.x,e.y,e.z);scene.add(m);
    nades.push({m,v:new THREE.Vector3(e.vx,e.vy,e.vz),t:0,b:0,remote:1});if(window.sfx)sfx.throw()}};
function sees(eye,fwd,target,cosFov){
  _v.copy(target).sub(eye);const d=_v.length();if(d>48)return false;_v.divideScalar(d||1);
  if(_v.dot(fwd)<cosFov)return false;
  ray.set(eye,_v);const h=ray.intersectObjects(walls)[0];return !(h&&h.distance<d-.6)}
function explode(n){
  const pos=n.m.position.clone();scene.remove(n.m);if(window.sfx)sfx.sand();
  for(let i=0;i<46;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:sandTex,transparent:true,depthWrite:false,opacity:.7,color:0xf0d9a0,toneMapped:false}));
    sp.position.copy(pos).add(new THREE.Vector3((Math.random()-.5)*.6,(Math.random()-.2)*.5,(Math.random()-.5)*.6));
    const a=Math.random()*7,u=Math.random(),sd=2+Math.random()*4;sp.scale.setScalar(1.5);scene.add(sp);
    clouds.push({sp,v:new THREE.Vector3(Math.cos(a)*sd*(1-u*.4),(Math.random()-.3)*2.2,Math.sin(a)*sd*(1-u*.4)),t:0,life:5+Math.random()*1.5,s0:2+Math.random()*2})}
  const f=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshBasicMaterial({color:0xfff0c8,transparent:true,opacity:.9,toneMapped:false,fog:false}));f.position.copy(pos);scene.add(f);clouds.push({flash:f,t:0,life:.35});
  // Wer sieht die Granate?
  cam.getWorldDirection(_d);const eye=cam.position.clone();
  if(sees(eye,_d,pos,.36)){blindT=3;if(window.sfx)sfx.blind()}
  for(const b of bots){const bp=b.g.position,eyeB=new THREE.Vector3(bp.x,bp.y+1.5,bp.z),ry=b.g.rotation.y,fw=new THREE.Vector3(Math.sin(ry),0,Math.cos(ry));
    if(sees(eyeB,fw,pos,.3)||bp.distanceTo(pos)<3.5){b.blind=3}}
}
function duneStep(dt){
  for(let i=nades.length-1;i>=0;i--){const n=nades[i],m=n.m;n.t+=dt;n.v.y-=19*dt;
    const nx=m.position.x+n.v.x*dt,nz=m.position.z+n.v.z*dt,ny=m.position.y+n.v.y*dt;
    if(blocked(nx,m.position.z,m.position.y-1.2,.1)){n.v.x*=-.4;if(window.sfx&&n.b++<4)sfx.bounce()}else m.position.x=nx;
    if(blocked(m.position.x,nz,m.position.y-1.2,.1)){n.v.z*=-.4;if(window.sfx&&n.b++<4)sfx.bounce()}else m.position.z=nz;
    const gy=groundAt(m.position.x,m.position.z,m.position.y,.1)+.09;
    if(ny<gy){m.position.y=gy;if(Math.abs(n.v.y)>2&&window.sfx&&n.b++<4)sfx.bounce();n.v.y=Math.abs(n.v.y)>1.5?-n.v.y*.35:0;n.v.x*=.65;n.v.z*=.65}
    else{const cl=ceilAt(m.position.x,m.position.z,m.position.y,.1);if(ny>cl-.1){n.v.y=-Math.abs(n.v.y)*.3}else m.position.y=ny}
    m.rotation.x+=dt*9;m.rotation.z+=dt*6;
    if(n.t>1.5){nades.splice(i,1);explode(n)}}
  for(let i=clouds.length-1;i>=0;i--){const c=clouds[i];c.t+=dt;
    if(c.flash){const k=c.t/c.life;c.flash.scale.setScalar(1+k*5);c.flash.material.opacity=Math.max(0,.9*(1-k));if(k>=1){scene.remove(c.flash);clouds.splice(i,1)}continue}
    c.sp.position.addScaledVector(c.v,dt);c.v.multiplyScalar(Math.max(0,1-dt*1.1));c.v.y+=dt*.15;
    const k=c.t/c.life;c.sp.scale.setScalar(c.s0+Math.min(1,c.t/1.2)*3.5);c.sp.material.opacity=.7*Math.min(1,c.t*6)*(1-Math.pow(k,2));
    if(k>=1){scene.remove(c.sp);clouds.splice(i,1)}}
  if(blindT>0){blindT-=dt;window.blindT=blindT;blind.style.opacity=blindT>1?1:Math.max(0,blindT)}else{blind.style.opacity=0;window.blindT=0}
  // geblendete Gegner: Staubwolke ueber dem Kopf, taumeln
  for(const b of bots){if(b.blind>0){b.dir=(b.dir||0)+dt*2.2;
    if(!b._bs){b._bs=new THREE.Sprite(new THREE.SpriteMaterial({map:sandTex,transparent:true,depthTest:false,opacity:.9,toneMapped:false,color:0xf0d9a0}));b._bs.scale.set(1.1,1.1,1);b._bs.position.y=2.1;b._bs.renderOrder=15;b.g.add(b._bs)}
    b._bs.visible=true;b._bs.material.opacity=.55+.35*Math.sin(performance.now()/90)}
    else if(b._bs)b._bs.visible=false}
}

// ---------- Faehigkeit ----------
let cdT=0;const CD=15;window.__ag={get cd(){return cdT},set cd(v){cdT=v},clouds,nades,get busy(){return eAge>=0}};
window.useAbility=()=>{
  if(cdT>0||(typeof run!=='undefined'&&!run)||window.mapOpen||eAge>=0)return;
  cdT=CD;
  if(agent==='echo'){eAge=0;eScanned=false;gun.visible=false;dev.visible=true;dev.position.set(0,-.5,-.44);if(window.sfx)sfx.device()}
  else throwNade()};
// Schiessen waehrend das Geraet draussen ist verhindern
{const _s=shoot;shoot=function(){if(eAge>=0)return;_s()}}

// ---------- Hauptschleife ----------
let lastW=null,prev=performance.now(),lastMag=-1,lastRes=-1,lastHp=-1,lastRel=-1,lastOver=true,txt='',lastAb='';
(function tick(now){requestAnimationFrame(tick);const dt=Math.min(.1,(now-prev)/1000);prev=now;
  if(typeof p==='undefined'||!p)return;
  const playing=!over&&run;
  if(over&&!lastOver){}
  if(!over&&lastOver){cdT=0;blindT=0;eAge=-1;revealEnd=0;gun.visible=true;dev.visible=false;for(const m of marks)scene.remove(m.g);marks.length=0;for(const o of PINGS)scene.remove(o.sp);PINGS.length=0}
  lastOver=over;
  if(over){gun.visible=true;dev.visible=false}
  if(!over){
    if(run&&cdT>0)cdT=Math.max(0,cdT-dt);
    if(run){echoStep(dt,now);duneStep(dt)}
    // Loot nur in der Naehe sichtbar
    for(const l of loot){const d=Math.hypot(l.m.position.x-p.x,l.m.position.z-p.z);l.m.visible=d<15&&Math.abs(l.y-p.y)<3.2}
    // Pings: Groesse nach Entfernung, ausblenden
    for(let i=PINGS.length-1;i>=0;i--){const o=PINGS[i],a=(now-o.t)/1000;
      if(a>10){scene.remove(o.sp);PINGS.splice(i,1);continue}
      const d=Math.hypot(o.x-cam.position.x,o.y-cam.position.y,o.z-cam.position.z);o.sp.scale.setScalar(Math.min(4,Math.max(.5,d*.032)));o.sp.material.opacity=a>8.5?Math.max(0,(10-a)/1.5):1}
  }
  // HUD
  const ab=ab2,show=playing||(!over);
  hp2.style.display=am2.style.display=ab.style.display=show?'':'none';
  if(!show)return;
  const hp=Math.max(0,Math.ceil(p.hp));
  if(hp!==lastHp){lastHp=hp;hpN.textContent=hp;hpB.style.width=hp+'%';hpB.style.background=hp>60?'#37e07a':hp>30?'#ffc53d':'#ff3b4d';hp2.classList.toggle('low',hp<=30)}
  if(p.mag!==lastMag||p.res!==lastRes||(reload>0)!==(lastRel>0)||W!==lastW){lastMag=p.mag;lastRes=p.res;lastRel=reload;
    if(W!==lastW){lastW=W;am2.querySelector('.l').textContent=W.name.toUpperCase();ticks.forEach((t,i)=>t.style.display=i<W.mag?'':'none');am2.classList.toggle('mel',!!W.melee)}
    amN.textContent=W.melee?'\u2014':p.mag;amR.textContent=W.melee?'':'/ '+p.res;ticks.forEach((t,i)=>t.classList.toggle('on',i<p.mag));
    am2.classList.toggle('low',!W.melee&&p.mag<=Math.max(1,Math.ceil(W.mag*.27)));am2.classList.toggle('rel',reload>0);
    amMsg.textContent=W.melee?'':reload>0?'L\u00c4DT NACH \u2026':p.mag===0?(p.res?'NACHLADEN ['+(typeof label==='function'?label(binds.reload):'R')+']':'KEINE MUNITION'):p.mag<=Math.max(1,Math.ceil(W.mag*.27))?'WENIG MUNITION':''}
  const a=AGENTS[agent],key=typeof label==='function'?label(binds.ability):'Q';
  const s2=cdT>0?'Bereit in '+Math.ceil(cdT)+' s':'BEREIT';
  const sig=agent+key+s2;
  if(sig!==lastAb){lastAb=sig;ab.classList.toggle('rdy',cdT<=0);ab.querySelector('.t2').innerHTML='<span class="k">'+key+'</span>'+(cdT>0?s2:(agent==='echo'?'Scan bereit':'Granate bereit'));
    ab.querySelector('.ic').style.setProperty('--p',(cdT>0?(1-cdT/CD)*360:360)+'deg')}
  else if(cdT>0)ab.querySelector('.ic').style.setProperty('--p',(1-cdT/CD)*360+'deg');
})(0);
})();
