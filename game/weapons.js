// Red Zone: Waffen (AR, Sniper, Shotgun, Pistole, Messer)
(()=>{
const $=id=>document.getElementById(id);
const WEAPONS=window.WEAPONS={
  ar:{id:'ar',name:'AR-47',mag:30,res:90,cd:.11,auto:true,dmg:26,head:70,pel:1,hip:.02,ads:.003,rt:1.5,fovAds:50,sens:1,add:45,kick:1,snd:[2500,.18,.5]},
  sniper:{id:'sniper',name:'Scharfsch\u00fctze',mag:5,res:20,cd:1.2,auto:false,dmg:85,head:200,pel:1,hip:.12,ads:0,rt:2.6,fovAds:14.6,sens:.2,add:10,kick:2.4,scope:true,snd:[800,.7,1]},
  shotgun:{id:'shotgun',name:'Shotgun',mag:6,res:24,cd:.85,auto:false,dmg:13,head:22,pel:9,hip:.075,ads:.045,rt:2,fovAds:64,sens:.85,add:12,kick:2,snd:[1500,.38,.9]},
  pistol:{id:'pistol',name:'Pistole',mag:12,res:48,cd:.18,auto:false,dmg:19,head:48,pel:1,hip:.018,ads:.004,rt:1.2,fovAds:66,sens:.9,add:24,kick:.7,snd:[3200,.12,.35]},
  knife:{id:'knife',name:'Messer',melee:true,cd:.5,dmg:55,mag:0,res:0,rt:1,fovAds:75,sens:1,add:0,kick:0}
};
const getPrimary=()=>{const v=localStorage.getItem('rzprim');return WEAPONS[v]&&!WEAPONS[v].melee&&v!=='pistol'?v:'ar'};
window.getPrimary=getPrimary;
window.setPrimary=id=>{if(WEAPONS[id])localStorage.setItem('rzprim',id)};

// ---------- Modelle ----------
const M=(c,r=.5,m=.6)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const steel=M(0x2b2e33,.4,.8),dark=M(0x16181b,.5,.6),wood=M(0x7a5230,.7,.05),rubber=M(0x151515,.9,0),glove=M(0x222426,.85,0),sleeve=M(0x4a5240,.9,0),blade=M(0xd3d8df,.22,.95);
const V3=THREE.Vector3;
function part(g,geo,m,x,y,z,rx=0,ry=0,rz=0){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);g.add(o);return o}
const bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
const cz=(r,l,s=14)=>{const g=new THREE.CylinderGeometry(r,r,l,s);g.rotateX(Math.PI/2);return g}; // laenge entlang z
function limb(g,a,b,r,m){const A=new V3(...a),d=new V3(...b).sub(A),o=new THREE.Mesh(new THREE.CylinderGeometry(r*1.25,r,d.length(),12),m);o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new V3(0,1,0),d.clone().normalize());g.add(o);return o}
function hand(g,pos,sz=.8){const h=part(g,new THREE.SphereGeometry(.045*sz,12,10),glove,...pos);h.scale.set(1,.8,1.25);
  for(let i=0;i<3;i++)part(g,bx(.014,.014,.05),glove,pos[0]+(i-1)*.02,pos[1]+.03,pos[2]-.045);return h}
function arm(g,pos,side){const end=[pos[0]+side*.08,pos[1]-.12,pos[2]+.2];limb(g,pos,end,.036,glove);limb(g,end,[pos[0]+side*.25,pos[1]-.36,pos[2]+.62],.045,sleeve)}
function muzzleFlash(g,z,y=.1,s=.12){const f=new THREE.Mesh(new THREE.BoxGeometry(s,s,s*.7),new THREE.MeshBasicMaterial({color:0xffe066}));f.position.set(0,y,z);f.visible=false;g.add(f);return f}

function buildSniper(){const g=new THREE.Group();
  part(g,bx(.052,.075,.46),steel,0,.045,-.02);
  part(g,cz(.014,.64),dark,0,.05,-.57);part(g,cz(.021,.1),dark,0,.05,-.92);
  part(g,bx(.05,.06,.3),dark,0,.03,-.45);
  part(g,bx(.05,.12,.34),wood,0,-.005,.38,-.06);part(g,bx(.045,.05,.18),wood,0,.075,.34);part(g,bx(.052,.14,.03),rubber,0,-.01,.56);
  part(g,bx(.04,.1,.05),dark,0,-.055,.2,.3);part(g,bx(.04,.1,.07),steel,0,-.04,-.02);
  part(g,cz(.006,.08),steel,.06,.065,.07).rotation.set(0,0,Math.PI/2);part(g,new THREE.SphereGeometry(.014,8,8),steel,.1,.065,.07);
  part(g,cz(.026,.34,16),dark,0,.14,-.06);part(g,cz(.034,.07,16),dark,0,.14,-.27);part(g,cz(.031,.06,16),dark,0,.14,.14);
  part(g,new THREE.CircleGeometry(.03,16),new THREE.MeshBasicMaterial({color:0x0a2a55}),0,.14,-.306);
  part(g,cz(.012,.03),steel,0,.172,-.05).rotation.x=0;part(g,bx(.03,.04,.025),steel,0,.095,-.14);part(g,bx(.03,.04,.025),steel,0,.095,.02);
  for(const x of[-.02,.02])part(g,cz(.005,.2),steel,x,-.04,-.66,0,x*3,0);
  arm(g,[0,-.1,.2],1);hand(g,[0,-.1,.22]);arm(g,[0,-.03,-.42],-1);hand(g,[0,-.03,-.42]);
  g.userData.flash=muzzleFlash(g,-1,.05,.2);const s=.75;g.scale.setScalar(s);g.position.y=.14*(1-s);return g}
function buildShotgun(){const g=new THREE.Group();g.scale.setScalar(.85);g.position.set(0,.14*.15,-.22);
  part(g,cz(.02,.75),dark,0,.115,-.5);part(g,cz(.016,.6),steel,0,.07,-.45);
  part(g,bx(.056,.05,.22),wood,0,.065,-.42);part(g,bx(.058,.09,.32),steel,0,.095,0);
  part(g,bx(.004,.03,.07),dark,.03,.1,-.02);
  part(g,bx(.05,.1,.2),wood,0,.06,.2,-.12);part(g,bx(.052,.12,.025),rubber,0,.05,.31,-.12);
  part(g,bx(.03,.08,.04),dark,0,0,.12,.25);part(g,bx(.02,.004,.07),dark,0,.035,.08);
  part(g,new THREE.SphereGeometry(.007,8,8),M(0xffc040,.3,.2),0,.143,-.87);
  for(const x of[-.012,.012])part(g,bx(.006,.012,.01),dark,x,.15,.13);
  arm(g,[0,.0,.12],1);hand(g,[0,.01,.13]);arm(g,[0,.03,-.42],-1);hand(g,[0,.04,-.42]);
  g.userData.flash=muzzleFlash(g,-.98,.115,.17);return g}
function buildPistol(){const g=new THREE.Group();g.scale.setScalar(.8);g.position.set(0,.14*.2,-.24);
  part(g,bx(.038,.05,.19),steel,0,.105,-.1);part(g,bx(.034,.035,.2),dark,0,.068,-.09);
  part(g,cz(.009,.03),dark,0,.105,-.21);part(g,bx(.006,.012,.008),dark,0,.136,-.185);
  for(const x of[-.011,.011])part(g,bx(.008,.012,.01),dark,x,.136,-.012);
  part(g,bx(.035,.11,.05),rubber,0,.0,.0,.25);part(g,bx(.034,.012,.052),steel,0,-.058,.02);part(g,bx(.014,.004,.05),dark,0,.044,-.07);
  arm(g,[0,.02,.0],1);hand(g,[.0,.0,.01]);limb(g,[-.03,-.05,.1],[-.2,-.3,.5],.04,sleeve);hand(g,[-.026,.0,.02]);
  g.userData.flash=muzzleFlash(g,-.26,.105,.09);return g}
function buildKnife(){const g=new THREE.Group(),k=new THREE.Group();k.position.set(.0,-.02,-.12);k.rotation.set(.55,.0,.0);g.add(k);
  part(k,cz(.018,.13),M(0x151516,.8,.1),0,0,.03);for(let i=0;i<3;i++)part(k,cz(.0195,.008),steel,0,0,.0+i*.035);
  part(k,bx(.07,.02,.016),steel,0,0,-.045);
  part(k,bx(.011,.042,.17),blade,0,0,-.14);part(k,bx(.006,.006,.17),M(0xffffff,.1,1),0,.02,-.14);
  part(k,bx(.011,.03,.03),blade,0,0,-.235,Math.PI/4);
  hand(k,[0,-.005,.03],1.1);limb(k,[.0,-.02,.1],[.2,-.36,.55],.045,sleeve);
  g.userData.k=k;return g}

// ---------- Aufbau ----------
const groups={};let built=false;
function build(){
  if(built||typeof gun==='undefined')return;built=true;
  const ar=new THREE.Group();for(const c of[...gun.children]){gun.remove(c);ar.add(c)}gun.add(ar);groups.ar=ar;
  groups.sniper=buildSniper();groups.shotgun=buildShotgun();groups.pistol=buildPistol();groups.knife=buildKnife();
  if(window.RZM){RZM.det('sniper',groups.sniper);RZM.det('shotgun',groups.shotgun);RZM.det('pistol',groups.pistol);RZM.det('ar',ar)}
  for(const k of['sniper','shotgun','pistol','knife']){groups[k].visible=false;gun.add(groups[k])}
}
// ---------- Zustand ----------
let cur=1,pend=0,swapT=0,slashT=0,semi=false;const store={};
const slotId=s=>s===1?getPrimary():s===2?'pistol':'knife';
function showModel(id){for(const k in groups)groups[k].visible=k===id}
function load(slot){cur=slot;const id=slotId(slot);W=WEAPONS[id];const s=store[id]||{mag:W.mag,res:W.res};p.mag=s.mag;p.res=s.res;showModel(id);semi=false}
function save(){if(typeof p==='undefined'||!p||!W||W.melee)return;store[W.id]={mag:p.mag,res:p.res}}
const Wp=window.Wp={
  reset(){build();for(const k in store)delete store[k];for(const id in WEAPONS)store[id]={mag:WEAPONS[id].mag,res:WEAPONS[id].res};
    pend=0;swapT=0;slashT=0;load(1);reload=0;cool=0;window.swapDip=0},
  pick(s){if(s===cur||swapT>0||!p||over||!run)return;save();pend=s;swapT=.32;reload=0;if(window.beep)beep(500,.03,0,.05)},
  cycle(d){let n=cur+d;if(n<1)n=3;if(n>3)n=1;Wp.pick(n)},
  giveAmmo(){if(W.melee){const id=slotId(1);store[id].res+=WEAPONS[id].add}else p.res+=W.add},
  slot:()=>cur,melee:()=>!!W.melee,slots:()=>[1,2,3].map(s=>WEAPONS[slotId(s)])
};

// ---------- Schiessen ----------
function hurtBot(b,dm,head){
  b.hp-=dm;if(b.peer)hits[b.peer]=(hits[b.peer]||0)+dm;
  if(window.Feel)Feel.hit(head,dm,b.hp<=0);beep(head?1400:900,.06,.03);$('x').textContent='\u2715';setTimeout(()=>$('x').textContent='+',90);
  if(b.hp<=0&&bots.includes(b)){kill(b);kfeed('Gegner ausgeschaltet \u2014 Heilung & Munition gedroppt');p.kills++;beep(520,.1,.1);beep(780,.15,.2)}}
function puff(end){const m=new THREE.Mesh(new THREE.SphereGeometry(.12,6,6),new THREE.MeshBasicMaterial({color:0xd8ccb4,transparent:true,opacity:.8}));m.position.copy(end);scene.add(m);setTimeout(()=>{scene.remove(m);m.geometry.dispose();m.material.dispose()},120)}
shoot=function(){
  const w=W;if(w.melee){stab();return}
  if(swapT>0||reload>0||cool>0)return;
  if(!w.auto&&semi)return;
  if(!p.mag){doReload();return}
  if(!w.auto)semi=true;
  p.mag--;cool=w.cd;shots++;kick=w.kick;
  bang(w.snd[2],w.snd[0],w.snd[1]);beep(90,.08);if(w.id==='sniper'){beep(55,.3,0,.35);bang(.4,300,.6)}if(w.id==='shotgun')beep(60,.2,0,.3);
  const scoped=aiming&&aim>.5,spread=scoped?w.ads:(p.slide>0?.05:0)+w.hip;
  const dmg=new Map();let first=true;
  for(let k=0;k<w.pel;k++){
    ray.setFromCamera({x:(R()-.5)*spread,y:(R()-.5)*spread},cam);
    const hit=ray.intersectObjects([...walls,...bots.map(b=>b.g)],true)[0];
    const end=hit?hit.point:ray.ray.at(100,new V());
    if(k<3)tracer(cam.localToWorld(new V(.25*(1-aim),-.2+.12*aim,-1)),end);
    const b=hit&&hit.object.userData.bot;
    if(hit&&!b&&k<4)puff(end);
    if(b){const head=hit.point.y-b.g.position.y>1.35;let dm=head?w.head:w.dmg;if(w.pel>1)dm*=Math.max(.25,1-hit.distance/45);
      const o=dmg.get(b)||{dm:0,head:false};o.dm+=dm;o.head=o.head||head;dmg.set(b,o)}}
  for(const[b,o]of dmg)hurtBot(b,o.dm,o.head)};
function stab(){
  if(cool>0||swapT>0)return;cool=W.cd;slashT=.28;bang(.2,900,.15);
  cam.getWorldDirection(_d);ray.set(cam.position,_d);ray.far=2.7;
  const wl=ray.intersectObjects(walls)[0],bh=ray.intersectObjects(bots.map(b=>b.g),true)[0];ray.far=Infinity;
  const b=bh&&bh.object.userData.bot;
  if(b&&(!wl||wl.distance>bh.distance)){const ry=b.g.rotation.y,back=_d.x*Math.sin(ry)+_d.z*Math.cos(ry)>.4;bang(.3,500,.1);hurtBot(b,back?100:W.dmg,back)}
  else if(wl){bang(.25,1800,.05);beep(1800,.03,0,.05)}}
const _d=new THREE.Vector3();
doReload=function(){const w=W;if(w.melee||swapT>0)return;if(reload<=0&&p.mag<w.mag&&p.res){reload=w.rt;beep(220,.05);beep(160,.05,.5)}};

// ---------- Fadenkreuz Zielfernrohr + Waffenleiste ----------
const css=document.createElement('style');
css.textContent=`
#scope{position:fixed;inset:0;z-index:3;pointer-events:none;opacity:0;transition:opacity .07s;background:radial-gradient(circle at 50% 50%,#0000 0,#0000 38vmin,#000 38.4vmin)}
#scope svg{position:absolute;left:50%;top:50%;width:76.8vmin;height:76.8vmin;transform:translate(-50%,-50%)}
body.menuopen #scope,body.menuopen #wsl{display:none}
#wsl{position:fixed;right:26px;bottom:205px;display:flex;gap:8px;z-index:4;pointer-events:none;font-family:system-ui,'Segoe UI',sans-serif}
#wsl div{min-width:104px;padding:7px 12px;background:#05080dc0;border:2px solid #ffffff22;border-radius:8px;color:#9fb0c7;font-weight:700;font-size:13px;letter-spacing:.06em;text-transform:uppercase;text-align:center;text-shadow:0 1px 3px #000}
#wsl div b{display:block;font-size:11px;color:#6d7a90}
#wsl div.on{border-color:#ffc53d;color:#fff;background:#1a1405cc}#wsl div.on b{color:#ffc53d}`;
document.head.appendChild(css);
const sc=document.createElement('div');sc.id='scope';
sc.innerHTML=`<svg viewBox="-50 -50 100 100"><g stroke="#000" fill="#000" stroke-linecap="round">
<circle r="49.5" fill="none" stroke-width=".4"/>
<line x1="-49.5" y1="0" x2="-5" y2="0" stroke-width=".25"/><line x1="5" y1="0" x2="49.5" y2="0" stroke-width=".25"/>
<line x1="0" y1="-49.5" x2="0" y2="-5" stroke-width=".25"/><line x1="0" y1="5" x2="0" y2="49.5" stroke-width=".25"/>
<line x1="-49.5" y1="0" x2="-26" y2="0" stroke-width=".9"/><line x1="26" y1="0" x2="49.5" y2="0" stroke-width=".9"/>
<line x1="0" y1="-49.5" x2="0" y2="-26" stroke-width=".9"/><line x1="0" y1="26" x2="0" y2="49.5" stroke-width=".9"/>
${[-20,-15,-10,10,15,20].map(v=>`<circle cx="${v}" cy="0" r=".6" stroke="none"/><circle cx="0" cy="${v}" r=".6" stroke="none"/>`).join('')}
<circle r=".35" fill="#ff2a2a" stroke="none"/></g></svg>`;
document.body.appendChild(sc);
const wsl=document.createElement('div');wsl.id='wsl';document.body.appendChild(wsl);
let lastWsl='';

// ---------- Schleife ----------
let prev=performance.now();
(function tick(now){requestAnimationFrame(tick);const dt=Math.min(.1,(now-prev)/1000);prev=now;
  if(typeof p==='undefined'||!p||!built||typeof W==='undefined')return;
  if(!firing)semi=false;
  if(swapT>0){swapT-=dt;if(pend&&swapT<=.16){load(pend);pend=0}window.swapDip=swapT>0?Math.sin((1-swapT/.32)*Math.PI):0}else window.swapDip=0;
  // Messer-Animation
  const k=groups.knife.userData.k;
  if(slashT>0){slashT-=dt;const q=1-Math.max(0,slashT)/.28,s=Math.sin(q*Math.PI);k.rotation.set(.55-s*.9,-s*.5,-s*1.4);k.position.set(-s*.08,-.02-s*.02,-.12-s*.1)}
  else{k.rotation.set(.55,0,0);k.position.set(0,-.02,-.12)}
  // Muendungsfeuer der anderen Waffen
  const g=groups[W.id];if(g&&g.userData.flash)g.userData.flash.visible=kick>.6;
  // Zielfernrohr
  const scoped=!!W.scope&&aim>.9&&!over;
  sc.style.opacity=scoped&&run?1:0;
  if(!(window.__ag&&__ag.busy))gun.visible=!scoped;
  // Leiste
  if(!over){const s=Wp.slots().map((w,i)=>w.id+(cur===i+1?'*':'')).join();
    if(s!==lastWsl){lastWsl=s;wsl.innerHTML=Wp.slots().map((w,i)=>`<div class="${cur===i+1?'on':''}"><b>${i+1}</b>${w.name}</div>`).join('')}}
  wsl.style.display=over?'none':'';
})(0);
addEventListener('wheel',e=>{if(typeof run!=='undefined'&&run&&!window.mapOpen&&W)Wp.cycle(e.deltaY>0?1:-1)},{passive:true});

// neues Spiel -> Waffen zuruecksetzen
{const _i=init;init=function(){_i();Wp.reset()}}
})();
