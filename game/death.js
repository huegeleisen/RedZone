// Red Zone v9: Tod online -> B-Timer (5 s) -> Loadout, Waffen bei Gegnern
(()=>{
const st=document.createElement('style');st.textContent=`
#dth{position:fixed;inset:0;z-index:35;display:none;align-items:center;justify-content:center;flex-direction:column;gap:14px;pointer-events:none;color:#fff;font-family:Segoe UI,Arial,sans-serif;
 background:radial-gradient(ellipse at center,rgba(60,0,0,.15) 20%,rgba(90,0,0,.62) 100%);text-shadow:0 2px 8px #000}
#dth h2{margin:0;font-size:30px;letter-spacing:6px;font-weight:800;color:#ff5a4d}
#dth .row{display:flex;align-items:center;gap:18px;background:rgba(10,12,16,.72);border:1px solid rgba(255,255,255,.18);border-radius:16px;padding:14px 22px;backdrop-filter:blur(4px)}
#dth .key{width:74px;height:74px;border-radius:14px;background:linear-gradient(#f4f4f4,#bfc4cc);color:#14161a;font:900 44px/74px Segoe UI,Arial;text-align:center;text-shadow:none;box-shadow:0 6px 0 #6d727b,0 10px 22px rgba(0,0,0,.6);animation:dk .6s infinite alternate}
@keyframes dk{to{transform:translateY(3px);box-shadow:0 3px 0 #6d727b,0 6px 16px rgba(0,0,0,.6)}}
#dth .tx{font-size:18px;line-height:1.35}#dth .tx b{font-size:22px}
#dth .num{font:800 54px/1 Segoe UI,Arial;min-width:54px;text-align:center;color:#ffd24a}
#dth .bar{width:min(420px,70vw);height:6px;background:rgba(255,255,255,.2);border-radius:4px;overflow:hidden}#dth .bar i{display:block;height:100%;background:#ffd24a;width:100%}
#dth small{opacity:.8;font-size:14px}`;document.head.append(st);
const d=document.createElement('div');d.id='dth';d.innerHTML='<h2>AUSGESCHALTET</h2><div class="row"><div class="key">B</div><div class="tx"><b>Waffen &amp; Agent wechseln</b><br>Taste <b>B</b> dr\u00fccken, bevor die Zeit abl\u00e4uft</div><div class="num" id="dn">5</div></div><div class="bar"><i id="db"></i></div><small id="ds"></small>';document.body.append(d);
const LEN=5;let t0=0,iv=null,cb=null,choosing=false;
function stop(){clearInterval(iv);d.style.display='none'}
function respawn(){stop();choosing=false;window.mapOpen=false;window.__dead=false;const f=cb;cb=null;if(f)f();
  try{const r=ren.domElement.requestPointerLock();r&&r.catch&&r.catch(()=>{})}catch(e){}}
function choose(){if(choosing)return;choosing=true;clearInterval(iv);d.style.display='none';window.mapOpen=true;
  Pre.open(respawn,{len:20,title:'Loadout',sub:'Respawn in',info:'Waffe & Agent w\u00e4hlen \u2013 danach ENTER'})}
window.Death={start(callback){if(window.__dead)return;window.__dead=true;cb=callback;choosing=false;t0=performance.now();
  try{keys={};firing=false;aiming=false}catch(e){}
  d.style.display='flex';if(window.sfx&&sfx.hurt)try{sfx.hurt()}catch(e){}
  clearInterval(iv);iv=setInterval(()=>{try{keys={};firing=false;aiming=false}catch(e){}
    const left=Math.max(0,LEN-(performance.now()-t0)/1000);document.getElementById('dn').textContent=Math.ceil(left);document.getElementById('db').style.width=(left/LEN*100)+'%';
    document.getElementById('ds').textContent=(window.Wp&&Wp.slots?'':'');
    if(left<=0)respawn()},40)}};
addEventListener('keydown',e=>{if(window.__dead&&!choosing&&e.code==='KeyB'){e.preventDefault();e.stopImmediatePropagation();choose()}},true);

// ---------- Waffen in der Hand der Gegner / Mitspieler ----------
const WP=[['ar',.45],['shotgun',.2],['sniper',.15],['pistol',.2]];
const rw=()=>{let r=Math.random();for(const[k,w]of WP){if((r-=w)<0)return k}return'ar'};
setInterval(()=>{if(typeof bots==='undefined'||!window.makeWeaponModel||typeof over==='undefined'||over)return;
  for(const b of bots){if(!b.g)continue;const want=b.peer?(b.pw||'ar'):(b.wid||(b.wid=rw()));
    if(b._wid===want)continue;if(b._wm)b.g.remove(b._wm);
    const m=window.makeWeaponModel(want);m.position.set(-.14,1.12,.3);m.rotation.set(0,Math.PI,0);m.scale.setScalar(.95);b.g.add(m);b._wm=m;b._wid=want}
},400);
})();
