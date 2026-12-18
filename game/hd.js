(()=>{
const low=localStorage.getItem('rzgfx')==='low';
const sel=document.createElement('p');
sel.innerHTML='Grafik <select style="font:inherit"><option value="high">Hoch</option><option value="low">Niedrig (schneller)</option></select>';
const dd=sel.firstElementChild;dd.value=low?'low':'high';
dd.onchange=e=>{localStorage.setItem('rzgfx',e.target.value);location.reload()};
document.getElementById('go').before(sel);
if(low)return;

let sky,env,model,brick,wood;const mixers=new Map(),WOOD=[0x8a6238,0x75512f,0x5a3a26,0x4f6b45];

function restyle(){
  for(const o of scene.children){
    if(o.isHemisphereLight)o.intensity=.18;
    if(!o.isMesh||!o.material||!o.material.color)continue;
    const c=o.material.color.getHex();
    if(brick&&c===0xc9735a){o.material.map=brick;o.material.bumpMap=brick;o.material.bumpScale=.25;o.material.color.set(0xf2e3d8);o.material.needsUpdate=true}
    if(c===0x33424f&&o.material.bumpMap){o.material.bumpMap=null;o.material.map=null;o.material.color.set(0x1d2a36);o.material.roughness=.04;o.material.metalness=1;o.material.envMapIntensity=1.4;o.material.needsUpdate=true}
    if(wood&&WOOD.includes(c)){o.material.map=wood;o.material.bumpMap=wood;o.material.needsUpdate=true}
  }
}
function apply(){
  if(env){scene.environment=env;gunScene.environment=env;scene.fog.color.set(0xdcc7a8);scene.fog.near=70;scene.fog.far=240}
  restyle();
  if(model)for(const b of [...bots,...pool])dress(b);
}
function dress(b){
  if(mixers.has(b))return;
  const s=THREE.SkeletonUtils.clone(model.scene);
  for(const c of b.g.children)if(c.geometry.type!=='CircleGeometry')c.visible=false; // bleibt als Trefferzone
  s.rotation.y=Math.PI;
  s.traverse(o=>{o.raycast=()=>{};o.frustumCulled=false});
  const pal=[0x6b7a4f,0x7a5a45,0x4a5a78,0x6a6a6a,0x8a4a40,0x4f7a6a],vc=pal[Math.floor(Math.random()*pal.length)];
  s.traverse(o=>{if(o.isMesh&&o.material){o.material=o.material.clone();if(o.material.color)o.material.color.lerp(new THREE.Color(vc),.28)}});
  b.g.add(s);
  const sm=(c,r=.7,mm=.2)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mm}),add=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.raycast=()=>{};o.castShadow=false;b.g.add(o);return o};
  add(new THREE.BoxGeometry(.5,.5,.3),sm(vc,.6,.3),0,1.3,.02);             // Weste
  add(new THREE.BoxGeometry(.42,.46,.2),sm(0x2b2f2a,.8,.1),0,1.32,-.22);     // Rucksack
  add(new THREE.BoxGeometry(.12,.1,.08),sm(0xffffff,.5,0),.0,1.42,.19).material.emissive=new THREE.Color(0x222222);
  const hm=add(new THREE.SphereGeometry(.215,16,10,0,Math.PI*2,0,Math.PI*.55),sm(0x2f3a2b,.55,.35),0,1.79,0);hm.scale.set(1,.9,1.08);   // Helm
  add(new THREE.BoxGeometry(.3,.05,.12),sm(0x151515,.4,.5),0,1.72,.19);       // Visier
  for(const x of[-.27,.27])add(new THREE.BoxGeometry(.12,.2,.14),sm(0x3a3d36,.7,.3),x,.95,.08);  // Taschen
  // v9: mehr Ausruestung
  const dk=sm(0x23262a,.75,.25),pl=sm(0x4a4f44,.55,.4),tg=sm(0x1a1c1f,.6,.6);
  for(const x of[-.31,.31])add(new THREE.BoxGeometry(.16,.07,.22),pl,x,1.52,0);            // Schulterplatten
  add(new THREE.BoxGeometry(.4,.07,.24),dk,0,1.02,.02);                                      // Gurt
  for(const x of[-.14,0,.14])add(new THREE.BoxGeometry(.1,.12,.07),sm(0x3a3d36,.7,.3),x,1.0,.17);   // Magazintaschen
  add(new THREE.BoxGeometry(.3,.22,.04),pl,0,1.3,.18);                                       // Frontplatte
  for(const x of[-.11,.11])add(new THREE.BoxGeometry(.13,.13,.1),pl,x,.52,.1);               // Knieschoner
  add(new THREE.BoxGeometry(.26,.12,.18),sm(0x1d1f1c,.9,0),0,1.64,.02);                      // Halstuch
  add(new THREE.CylinderGeometry(.018,.018,.1,8),tg,.07,1.88,.2).rotation.x=Math.PI/2;       // Nachtsicht-Rohr
  add(new THREE.BoxGeometry(.18,.04,.05),dk,0,1.9,.2);
  add(new THREE.BoxGeometry(.16,.16,.1),dk,.28,.93,-.02);                                    // Holster
  const m=new THREE.AnimationMixer(s),clip=n=>m.clipAction(THREE.AnimationClip.findByName(model.animations,n));
  const run=clip('Run'),idle=clip('Idle');run.play();idle.play();
  m.update(0);mixers.set(b,{m,run,idle,x:b.g.position.x,z:b.g.position.z,v:0,acc:0});
}
const baseInit=init;
init=function(){mixers.clear();baseInit();apply()};

new THREE.RGBELoader().load('sky.hdr',t=>{
  t.mapping=THREE.EquirectangularReflectionMapping;sky=t;
  env=new THREE.PMREMGenerator(ren).fromEquirectangular(t).texture;apply();
});
new THREE.GLTFLoader().load('soldier.glb',g=>{model=g;apply();window.__soldier=g},undefined,e=>console.error('soldier',e));
const tl=new THREE.TextureLoader(),rep=t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=16;return t};
tl.load('brick.jpg',t=>{brick=rep(t);brick.repeat.set(.5,.5);apply()});
tl.load('wood.jpg',t=>{wood=rep(t);apply()});

let prev=0;const fw=new THREE.Vector3();
(function tick(t){
  requestAnimationFrame(tick);
  const dt=Math.min(.05,(t-prev)/1000||0);prev=t;
  if(typeof cam==='undefined')return;
  cam.getWorldDirection(fw);
  for(const[b,a]of mixers){
    const q=b.g.position,sp=dt?Math.hypot(q.x-a.x,q.z-a.z)/dt:0;
    a.x=q.x;a.z=q.z;a.v+=((sp>.5?1:0)-a.v)*Math.min(1,dt*8);
    a.run.setEffectiveWeight(a.v);a.idle.setEffectiveWeight(1-a.v);
    if(!b.g.parent)continue;
    const dx=q.x-cam.position.x,dz=q.z-cam.position.z,d2=dx*dx+dz*dz;
    a.acc+=dt;
    if(d2>9e3)continue;                                   // weit weg: Pose bleibt stehen
    if(d2>100&&dx*fw.x+dz*fw.z<0)continue;                 // hinter dir: nicht animieren
    const every=d2>2000?.07:d2>600?.034:0;                 // ferne Gegner seltener
    if(a.acc<every)continue;
    a.m.update(a.acc);a.acc=0;
  }
})(0);
})();
