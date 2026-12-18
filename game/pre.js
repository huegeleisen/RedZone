// Red Zone: Auswahl vor der Runde (Agent + Primaerwaffe), 45 Sekunden
(()=>{
const $=id=>document.getElementById(id);
const css=document.createElement('style');
css.textContent=`
#pre{position:fixed;inset:0;z-index:40;display:none;flex-direction:column;align-items:center;justify-content:safe center;padding:3vh 4vw;overflow:auto;
  background:radial-gradient(ellipse at 50% 0%,#241322 0,#07090e 75%);color:#eef2f8;font-family:system-ui,'Segoe UI',sans-serif;text-align:center}
#pre>*{flex-shrink:0}
#pre .top{display:flex;align-items:center;gap:26px;margin-top:1vh}
#pre .cd{font-size:clamp(48px,9vh,90px);font-weight:900;line-height:1;min-width:2.1ch;font-variant-numeric:tabular-nums;color:#fff;text-shadow:0 0 30px #ff2a3c88}
#pre .cd.hot{color:#ff3b4d;animation:pp .5s infinite alternate}
@keyframes pp{to{text-shadow:0 0 40px #ff2a3c}}
#pre .tt{text-align:left}#pre .tt b{display:block;font-size:13px;letter-spacing:.35em;text-transform:uppercase;color:#8d99ae}
#pre .tt span{font-size:22px;font-weight:800;letter-spacing:.05em}
#pre .tt em{display:block;font-style:normal;color:#ffd467;font-weight:700;margin-top:3px;min-height:1.3em}
#pre .bar{width:min(640px,90%);height:6px;background:#ffffff1a;border-radius:3px;margin:12px 0 2px;overflow:hidden}
#pre .bar i{display:block;height:100%;width:100%;background:#ff2a3c;transition:width .25s linear}
#pre h3{margin:1.8vh 0 8px;font-size:13px;letter-spacing:.35em;text-transform:uppercase;color:#8d99ae;font-weight:700}
#pre .row{display:flex;gap:14px;justify-content:center;flex-wrap:wrap}
#pre .pc{position:relative;width:310px;padding:10px 14px;text-align:left;background:#ffffff0c;border:2px solid #ffffff20;border-radius:12px;cursor:pointer;transition:all .12s}
#pre .pc:hover{background:#ffffff16;transform:translateY(-2px)}
#pre .pc.on{border-color:var(--ac,#ff2a3c);background:linear-gradient(180deg,#ffffff16,#ffffff06);box-shadow:0 0 28px #0007,inset 0 0 0 1px var(--ac,#ff2a3c)}
#pre .pc.on::after{content:'\\2713';position:absolute;top:8px;right:12px;font-weight:900;color:var(--ac,#ff2a3c);font-size:20px}
#pre .pc h4{margin:0;font-size:19px;letter-spacing:.07em;text-transform:uppercase}
#pre .pc em{font-style:normal;font-size:12px;letter-spacing:.14em;color:var(--ac,#ff2a3c);text-transform:uppercase}
#pre .pc p{margin:4px 0 0;font-size:12.5px;color:#aab5c8;line-height:1.4}
#pre .pc svg{width:100%;height:34px;stroke:#fff;fill:none;stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round;margin-bottom:6px}
#pre .pag svg{width:46px;height:46px;stroke:var(--ac);filter:drop-shadow(0 0 5px var(--ac));float:left;margin:2px 12px 0 0}
#pre .st{display:grid;grid-template-columns:62px 1fr;gap:2px 8px;align-items:center;margin-top:6px;font-size:11px;color:#8d99ae;letter-spacing:.08em;text-transform:uppercase}
#pre .st i{display:block;height:5px;border-radius:3px;background:#ffffff18;overflow:hidden}#pre .st i b{display:block;height:100%;background:var(--ac,#ff2a3c)}
#pre .extra{margin-top:12px;display:flex;gap:10px;flex-wrap:wrap;justify-content:center;font-size:13px;color:#c5d0e0}
#pre .extra span{padding:6px 14px;border:1px solid #ffffff25;border-radius:999px;background:#ffffff0a}#pre .extra b{color:#ffc53d;margin-right:6px}
#pre .go{margin-top:2vh;font:inherit;font-size:18px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;padding:13px 56px;border:0;border-radius:999px;background:#1fcf64;color:#04180c;cursor:pointer;box-shadow:0 8px 30px #1fcf6455;transition:all .12s}
#pre .go:hover{background:#3df083;transform:scale(1.03)}
`;
document.head.appendChild(css);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const svg=p=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox',p[0]);s.innerHTML=p[1];return s};
const ICON={
  ar:['0 0 120 40','<path d="M3 17h58l5-4h24l4 4h20v6H96l-6 4H78l-4 10H62l3-10H40l-4 9H25l2-9H3z"/><rect x="70" y="8" width="16" height="4" rx="1"/><circle cx="78" cy="6" r="1.2"/>'],
  sniper:['0 0 120 40','<path d="M2 22h70l8-3h20l12 5v4H96l-4 5H82l-4 6H72l2-6H2z"/><rect x="38" y="11" width="32" height="7" rx="3"/><path d="M42 18v4M66 18v4M10 22v-3"/>'],
  shotgun:['0 0 120 40','<path d="M2 19h74l10 3 14 2 14 7-3 4H88l-4 6H76l2-6H2z"/><rect x="26" y="25" width="30" height="5" rx="2"/><path d="M2 24h26"/>']
};
const STAT={ar:[.55,.85,.6],sniper:[1,.15,1],shotgun:[.95,.3,.2]};
const PRIM={
  ar:{n:'AR-47',r:'Allrounder',d:'Vollautomatisch mit Rotpunkt-Visier. Gut auf jede Entfernung.'},
  sniper:{n:'Scharfsch\u00fctzengewehr',r:'Fernkampf',d:'Zielfernrohr mit 6-facher Vergr\u00f6sserung. Kopfschuss t\u00f6tet sofort. Langsames Nachladen.'},
  shotgun:{n:'Shotgun',r:'Nahkampf',d:'Kein Visier, aber du kannst trotzdem zielen. Verheerend auf kurze Distanz.'}
};
const pre=el('div');pre.id='pre';document.body.appendChild(pre);
let timer=null,cb=null,t0=0,LEN=45,done=true;
window.Pre={ok:false,open,active:()=>!done};
function open(callback,opt){
  opt=opt||{};LEN=opt.len||45;cb=callback;done=false;pre.innerHTML='';pre.style.display='flex';
  try{document.exitPointerLock()}catch(e){}
  const online=window.lobbyCount&&lobbyCount()>0&&window.__preOnline!==false;
  const top=el('div','top'),cd=el('div','cd',String(LEN)),tt=el('div','tt');
  const info=el('em','','');tt.append(el('b','',opt.title||(online?'Lobby':'Vorbereitung')),el('span','',opt.sub||'Runde startet in'),info);top.append(cd,tt);
  const bar=el('div','bar');const bi=el('i');bar.append(bi);
  pre.append(top,bar);
  // Agent
  pre.append(el('h3','','Agent w\u00e4hlen'));const ar=el('div','row'),agc={};
  for(const id of Object.keys(AGENTS)){const a=AGENTS[id],c=el('div','pc pag');c.style.setProperty('--ac',a.color);
    c.append(svg(['0 0 48 48',a.icon]),el('h4','',a.name),el('em','',a.role+' \u00b7 Taste Q'),el('p','',a.desc));
    c.onclick=()=>{setAgent(id);paint()};ar.append(c);agc[id]=c}
  pre.append(ar);
  // Waffe
  pre.append(el('h3','','Prim\u00e4rwaffe (Taste 1)'));const wr=el('div','row'),wc={};
  for(const id of['ar','sniper','shotgun']){const w=PRIM[id],c=el('div','pc');
    c.append(svg(ICON[id]),el('h4','',w.n),el('em','',w.r),el('p','',w.d));
    const st=el('div','st');[['Schaden',STAT[id][0]],['Feuerrate',STAT[id][1]],['Reichweite',STAT[id][2]]].forEach(([n,v])=>{const i=el('i'),b=el('b');b.style.width=Math.round(v*100)+'%';i.append(b);st.append(el('span','',n),i)});c.append(st);
    c.onclick=()=>{setPrimary(id);paint()};wr.append(c);wc[id]=c}
  pre.append(wr);
  const ex=el('div','extra');ex.innerHTML='<span><b>2</b>Pistole \u2013 zielen ohne Visier</span><span><b>3</b>Messer</span><span><b>Mausrad</b>Waffe wechseln</span>';pre.append(ex);
  const go=el('button','go','Bereit');go.className='go';go.onclick=finish;pre.append(go);
  function paint(){for(const id in agc)agc[id].classList.toggle('on',getAgent()===id);for(const id in wc)wc[id].classList.toggle('on',getPrimary()===id)}
  paint();
  t0=performance.now();clearInterval(timer);
  const upd=()=>{const left=Math.max(0,LEN-(performance.now()-t0)/1000);cd.textContent=Math.ceil(left);cd.classList.toggle('hot',left<=10);bi.style.width=(left/LEN*100)+'%';
    const n=(window.__preOnline!==false&&window.lobbyCount)?lobbyCount():0;info.textContent=opt.info!=null?opt.info:(n>0?n+' Spieler in der Lobby':'Gegen 15 Bots');
    if(left<=0)finish()};
  upd();timer=setInterval(upd,250);
}
function finish(){if(done)return;done=true;clearInterval(timer);pre.style.display='none';const f=cb;cb=null;if(f)f()}
addEventListener('keydown',e=>{if(!done&&(e.code==='Enter'||e.code==='NumpadEnter')){e.preventDefault();finish()}},true);
// Spielstart abfangen: neue Runde -> erst Auswahl
addEventListener('click',e=>{const t=e.target&&e.target.closest?e.target.closest('#go,#net'):null;if(!t)return;
  if(Pre.ok||typeof over==='undefined'||!over)return;
  e.stopImmediatePropagation();e.preventDefault();
  window.__preOnline=t.id==='net';
  open(()=>{Pre.ok=true;t.click();Pre.ok=false})},true);
})();
