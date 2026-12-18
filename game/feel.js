// Red Zone v10: Spielgefuehl (Treffer-Feedback, Schadensrichtung, Regeneration, Killstreaks, Herzschlag)
(()=>{
const st=document.createElement('style');st.textContent=`
#fx1{position:fixed;inset:0;z-index:12;pointer-events:none;font-family:Segoe UI,Arial,sans-serif}
#fx1 .hm{position:absolute;left:50%;top:50%;width:34px;height:34px;margin:-17px 0 0 -17px;opacity:0;transform:scale(1.4)}
#fx1 .hm i{position:absolute;left:50%;top:50%;width:11px;height:3px;background:#fff;box-shadow:0 0 4px #000;transform-origin:0 50%}
#fx1 .hm.show{animation:hmA .22s ease-out}#fx1 .hm.hs i{background:#ff3b30;height:4px}
@keyframes hmA{0%{opacity:1;transform:scale(1.5)}100%{opacity:0;transform:scale(.9)}}
#fx1 .num{position:absolute;left:50%;top:50%;font-weight:800;font-size:20px;color:#fff;text-shadow:0 2px 4px #000;animation:numA .8s ease-out forwards}
#fx1 .num.hs{color:#ff5a4d;font-size:26px}
@keyframes numA{0%{opacity:1;transform:translate(0,0)}100%{opacity:0;transform:translate(var(--dx),-60px)}}
#fx1 .dir{position:absolute;left:50%;top:50%;width:0;height:0}
#fx1 .dir b{position:absolute;left:-60px;top:-190px;width:120px;height:46px;border-radius:50% 50% 0 0/100% 100% 0 0;background:radial-gradient(ellipse at 50% 100%,rgba(255,40,30,.85),rgba(255,40,30,0) 70%);opacity:0;animation:dirA 1.4s ease-out forwards}
@keyframes dirA{0%{opacity:1}100%{opacity:0}}
#fx1 .ban{position:absolute;left:50%;top:24%;transform:translateX(-50%);font-weight:900;font-size:38px;letter-spacing:5px;color:#ffd24a;text-shadow:0 3px 10px #000;opacity:0;white-space:nowrap}
#fx1 .ban.show{animation:banA 1.8s ease-out}
@keyframes banA{0%{opacity:0;transform:translateX(-50%) scale(1.8)}12%{opacity:1;transform:translateX(-50%) scale(1)}80%{opacity:1}100%{opacity:0;transform:translateX(-50%) translateY(-18px)}}
#fx1 .low{position:absolute;inset:0;opacity:0;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 40%,rgba(160,0,0,.75) 100%)}`;
document.head.append(st);
const r=document.createElement('div');r.id='fx1';
r.innerHTML='<div class="low"></div><div class="hm"></div><div class="ban"></div>';document.body.append(r);
const hm=r.querySelector('.hm'),ban=r.querySelector('.ban'),low=r.querySelector('.low');
for(let k=0;k<4;k++){const i=document.createElement('i');i.style.transform='rotate('+(45+k*90)+'deg) translate(9px,-1px)';hm.append(i)}
let streak=0,streakT=0,lastHurt=0,beat=0;
function banner(t,col){ban.textContent=t;ban.style.color=col||'#ffd24a';ban.classList.remove('show');void ban.offsetWidth;ban.classList.add('show')}
const NAMES=['','','DOPPELKILL','DREIFACHKILL','VIERFACHKILL','AMOKLAUF','UNAUFHALTSAM'];
window.Feel={
  hit(head,dm,killed){
    hm.classList.remove('show','hs');void hm.offsetWidth;hm.classList.add('show');if(head||killed)hm.classList.add('hs');
    const n=document.createElement('div');n.className='num'+(head?' hs':'');n.textContent=Math.round(dm);n.style.setProperty('--dx',(Math.random()*60-30)+'px');n.style.marginLeft=(10+Math.random()*30)+'px';n.style.marginTop='-30px';r.append(n);setTimeout(()=>n.remove(),850);
    if(head&&window.beep)beep(2100,.05,.02,.08);
    if(killed){const t=performance.now();streak=(t-streakT<5000)?streak+1:1;streakT=t;
      if(head)banner('KOPFSCHUSS','#ff5a4d');else if(streak>=2)banner(NAMES[Math.min(streak,6)]+' \u00d7'+streak);
      if(streak>=2&&window.beep){beep(660+streak*80,.08,.1);beep(990+streak*80,.12,.2)}}},
  from(pos){try{const dx=pos.x-p.x,dz=pos.z-p.z,yaw=cam.rotation.y;
    const ang=Math.atan2(dx,-dz)+yaw+Math.PI;                 // relativ zur Blickrichtung
    const d=document.createElement('div');d.className='dir';d.innerHTML='<b></b>';d.style.transform='rotate('+(-ang+Math.PI)+'rad)';r.append(d);setTimeout(()=>d.remove(),1450)}catch(e){}},
  banner};
// Regeneration + Low-HP-Effekte
setInterval(()=>{if(typeof p==='undefined'||!p||typeof over==='undefined'||over||!run)return;
  const t=performance.now();
  if(p.hp>0&&p.hp<100&&t-lastHurt>5500&&!window.__dead)p.hp=Math.min(100,p.hp+.5);
  const k=p.hp>0&&p.hp<35?1-p.hp/35:0;low.style.opacity=k?(.35+.4*Math.abs(Math.sin(t/(700-k*350))))*k:0;
  if(k>0&&t-beat>(900-k*400)){beat=t;if(window.beep){beep(70,.09,0,.4);setTimeout(()=>beep(60,.09,0,.3),140)}}},100);
// hurt-Zeitpunkt merken
const tryWrap=()=>{if(typeof hurt==='function'&&!hurt.__f){const h=hurt;const w=function(n){lastHurt=performance.now();return h.apply(this,arguments)};w.__f=1;w.__w=h.__w;hurt=w}};
setInterval(tryWrap,500);
})();
