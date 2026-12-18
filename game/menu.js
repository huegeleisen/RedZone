(()=>{
const $=id=>document.getElementById(id),menu=$('menu');
const css=document.createElement('style');
css.textContent=`
#menu{display:flex;flex-direction:column;align-items:center;justify-content:safe center;padding:3vh 4vw;overflow:auto;text-align:center;
  background:radial-gradient(ellipse at 50% 38%,#0a0d1488 0,#06080dcc 55%,#030407f0 100%);font-family:system-ui,'Segoe UI',sans-serif;color:#eef2f8}
#menu::before{content:'';position:fixed;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,#ffffff05 0 1px,transparent 1px 4px)}
body.menuopen #hud{display:none}
#menu>*{flex-shrink:0;position:relative}
.logo{margin:1vh 0 0;font-size:clamp(48px,min(11vw,17vh),128px);font-weight:900;font-stretch:condensed;letter-spacing:.06em;line-height:.9;color:#fff;text-transform:uppercase;
  text-shadow:0 0 28px #ff2a3c88,0 4px 0 #000}
.logo b{color:#ff2a3c;text-shadow:0 0 34px #ff2a3caa,0 4px 0 #000}
.tag{margin:10px 0 0;letter-spacing:.42em;font-size:13px;color:#9aa6ba;text-transform:uppercase;display:flex;align-items:center;gap:14px}
.tag::before,.tag::after{content:'';width:70px;height:1px;background:linear-gradient(90deg,transparent,#ff2a3c)}
.tag::after{transform:scaleX(-1)}
#msg{margin:18px 0 0!important;color:#c9d3e3;font-size:16px;min-height:1.4em}
.screen{display:none;flex-direction:column;align-items:center;width:100%}
.cards{display:flex;gap:18px;margin-top:3vh;flex-wrap:wrap;justify-content:center}
.card{position:relative;width:230px;height:min(270px,31vh);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;
  background:linear-gradient(180deg,#ffffff14,#ffffff06);border:1px solid #ffffff22;border-radius:14px;backdrop-filter:blur(6px);
  transition:transform .15s,border-color .15s,box-shadow .15s,background .15s;cursor:pointer}
.card:hover,.card:focus-within{transform:translateY(-6px);border-color:#ff2a3c;box-shadow:0 12px 40px #ff2a3c33,inset 0 0 30px #ff2a3c14;background:linear-gradient(180deg,#ff2a3c22,#ffffff08)}
.card.hot{border-color:#ff2a3c88;background:linear-gradient(180deg,#ff2a3c33,#ff2a3c0a)}
.card svg{width:74px;height:74px;stroke:#fff;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 8px #ff2a3c99)}
.card button{all:unset;font-size:22px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;cursor:pointer;text-align:center;padding:0 14px}
.card button::after{content:'';position:absolute;inset:0}
.card small{color:#aab5c8;font-size:13px;line-height:1.35;padding:0 22px}
.pill{font:inherit;font-size:14px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;padding:11px 26px;border-radius:999px;border:1px solid #ffffff33;background:#ffffff10;color:#eef2f8;cursor:pointer;transition:all .12s}
.pill:hover{background:#ff2a3c;border-color:#ff2a3c;color:#fff}
.pill.go{background:#ff2a3c;border-color:#ff2a3c;font-size:17px;padding:15px 40px;box-shadow:0 6px 26px #ff2a3c55}
.pill.go:hover{background:#ff4d5c}
.bottom{display:flex;gap:12px;margin-top:2.4vh;flex-wrap:wrap;justify-content:center}
.keys{display:flex;gap:14px;flex-wrap:wrap;justify-content:center;margin-top:2vh;color:#8d99ae;font-size:13px}
.keys span b{display:inline-block;min-width:24px;padding:3px 8px;margin-right:6px;border:1px solid #ffffff33;border-bottom-width:3px;border-radius:6px;background:#ffffff0d;color:#fff;font-weight:700;font-size:12px}
#menu>.ver{position:fixed;left:22px;bottom:16px;color:#6d7a90;font-size:12px;letter-spacing:.12em;text-transform:uppercase;margin:0!important}
.agents{margin-top:2.4vh;display:flex;flex-direction:column;align-items:center;gap:10px}
.agl{font-size:12px;letter-spacing:.35em;text-transform:uppercase;color:#8d99ae}
.agrow{display:flex;gap:14px;flex-wrap:wrap;justify-content:center}
.ag{width:340px;display:flex;gap:14px;align-items:center;padding:12px 16px;text-align:left;background:#ffffff0c;border:1px solid #ffffff22;border-radius:12px;cursor:pointer;transition:all .15s}
.ag:hover{background:#ffffff18}
.ag.on{border-color:var(--ac);background:linear-gradient(90deg,#ffffff14,#ffffff06);box-shadow:0 0 26px #0006,inset 4px 0 0 var(--ac)}
.ag svg{flex:none;width:54px;height:54px;stroke:var(--ac);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 6px var(--ac))}
.agt{display:flex;flex-direction:column;gap:2px}.agt b{font-size:20px;letter-spacing:.08em;text-transform:uppercase}.agt em{font-style:normal;font-size:12px;color:var(--ac);letter-spacing:.14em;text-transform:uppercase}
.agt small{font-size:12.5px;color:#aab5c8;line-height:1.35}.agk{font-size:11px;color:#6d7a90;letter-spacing:.1em;text-transform:uppercase}
.panel{width:min(780px,100%);margin-top:4vh;padding:26px 30px 24px;background:#0b0f18e6;border:1px solid #ffffff1f;border-radius:16px;text-align:left;box-shadow:0 20px 70px #000a}
.quick{padding:18px;background:linear-gradient(90deg,#ff2a3c26,#ffffff08);border:1px solid #ff2a3c66;border-radius:12px;display:flex;flex-direction:column;gap:10px;align-items:flex-start;margin-bottom:16px}
.qt{font-size:20px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}
.sep{margin:4px 0 10px;font-size:12px;letter-spacing:.3em;text-transform:uppercase;color:#8d99ae}
.panel h2{margin:0 0 16px;font-size:26px;letter-spacing:.08em;text-transform:uppercase;color:#fff;display:flex;align-items:center;gap:12px}
.panel h2::before{content:'';width:5px;height:26px;background:#ff2a3c;border-radius:2px}
.tabs{display:flex;gap:6px;margin-bottom:18px;border-bottom:1px solid #ffffff1f}
.tab{font:inherit;font-size:14px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;padding:10px 20px;background:none;border:0;border-bottom:3px solid transparent;color:#8d99ae;cursor:pointer}
.tab.on{color:#fff;border-bottom-color:#ff2a3c}
.tab:hover{color:#fff}
.pane{display:none;flex-direction:column;gap:12px}
.pane.on{display:flex}
.row{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 16px;background:#ffffff0c;border-radius:10px}
.row>span:first-child{font-weight:600}
.row select,#code{font:inherit;padding:8px 12px;background:#05070c;color:#fff;border:1px solid #ffffff33;border-radius:8px}
#code{width:9em;text-transform:uppercase;letter-spacing:.25em;text-align:center;font-size:20px;font-weight:800}
.row input[type=range]{width:200px;accent-color:#ff2a3c;vertical-align:middle}
#binds{display:grid!important;grid-template-columns:1fr 1fr 1fr 1fr;gap:6px 14px!important;align-items:center;max-height:36vh;overflow:auto;padding-right:6px;text-align:left;font-size:14px;color:#c9d3e3}
#binds button,#reset{font:inherit;font-size:13px;font-weight:700;padding:6px 10px;border-radius:7px;background:#ffffff14;color:#fff;border:1px solid #ffffff22;cursor:pointer}
#binds button:hover,#reset:hover{background:#ff2a3c;border-color:#ff2a3c}
#ns{color:#ffd467;font-weight:600;min-height:1.4em;margin:0}
.hint{color:#8d99ae;font-size:13px;line-height:1.5;margin:0}
.foot{display:flex;justify-content:space-between;align-items:center;margin-top:20px;gap:10px}
.opt{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.opt>div{padding:18px;background:#ffffff0c;border-radius:12px;display:flex;flex-direction:column;gap:12px;align-items:flex-start}
.opt h3{margin:0;font-size:15px;letter-spacing:.1em;text-transform:uppercase;color:#ffd467}
@media(max-width:700px){#binds{grid-template-columns:1fr 1fr}.opt{grid-template-columns:1fr}}
`;
document.head.appendChild(css);

const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const svg=p=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 48 48');s.innerHTML=p;return s};
const btn=(t,cls,fn)=>{const b=el('button',cls,t);if(fn)b.onclick=fn;return b};

const msg=$('msg'),go=$('go'),net=$('net'),diff=$('diff'),sens=$('sens'),sv=$('sv'),binds=$('binds'),reset=$('reset');
const gfx=[...menu.querySelectorAll('p')].find(p=>p.textContent.startsWith('Grafik'));
const gsel=gfx&&gfx.querySelector('select');
const ver=[...menu.querySelectorAll('p')].find(p=>/Version \d/.test(p.textContent));
const verText=ver?ver.textContent:'';
const codeI=$('code'),joinBtn=$('join'),hostBtn=$('host'),status=$('ns');

// --- Startseite ---
const logo=el('h1','logo');logo.innerHTML='Red <b>Zone</b>';
const tag=el('p','tag','Battle Royale');
const home=el('div','screen');
const mkCard=(icon,node,sub,cls)=>{const c=el('div','card '+(cls||''));c.append(svg(icon),node,el('small','',sub));return c};
go.className='';
const cBots=mkCard('<circle cx="24" cy="24" r="16"/><circle cx="24" cy="24" r="6"/><path d="M24 4v8M24 36v8M4 24h8M36 24h8"/>',go,'Gegen 15 Bots. Bleib im Kreis und \u00fcberlebe.','hot');
const bOnline=btn('Online','',()=>show(onl));
const cOnl=mkCard('<circle cx="24" cy="24" r="17"/><path d="M7 24h34M24 7c-8 8-8 26 0 34M24 7c8 8 8 26 0 34"/>',bOnline,'Mit Freunden spielen \u00fcber einen Raum-Code.');
const bSet=btn('Einstellungen','',()=>show(set));
const cSet=mkCard('<circle cx="24" cy="24" r="6"/><path d="M24 5v6M24 37v6M5 24h6M37 24h6M10.5 10.5l4.2 4.2M33.3 33.3l4.2 4.2M10.5 37.5l4.2-4.2M33.3 14.7l4.2-4.2"/>',bSet,'Steuerung, Maus, Bots und Grafik.');
const cards=el('div','cards');cards.append(cBots,cOnl,cSet);
const bLeave=btn('Zum Hauptmen\u00fc','pill',()=>{
  over=true;run=false;firing=false;
  if(online&&room)room.presence({on:0}).catch(()=>{});
  online=false;msg.textContent='15 Gegner. Bleib im Kreis und \u00fcberlebe als Letzter.';go.textContent='Gegen Bots spielen';refresh();
});
const bExit=btn('Beenden','pill',()=>window.close());
const bottom=el('div','bottom');bottom.append(bLeave,bExit);
const keys=el('div','keys');
for(const [k,t] of[['WASD','Laufen'],['Shift','Sprinten'],['Shift + C','Sliden'],['Rechtsklick','Zielen'],['R','Nachladen'],['M','Karte'],['Q','Agent-F\u00e4higkeit'],['1 2 3','Waffen'],['Mausrad','Ping'],['Esc','Pause']]){const s=el('span');s.innerHTML='<b>'+k+'</b>'+t;keys.append(s)}
home.append(msg,cards,el('p','hint','Agent und Waffe w\u00e4hlst du vor jeder Runde.'),bottom,keys);

// --- Online ---
const onl=el('div','screen');
const op=el('div','panel');op.append(el('h2','','Online spielen'));
const hostBox=el('div');hostBtn.className='pill';hostBox.append(el('h3','','Raum erstellen'),el('p','hint','Du bekommst einen Code. Schick ihn deinen Freunden.'),hostBtn);
const joinBox=el('div');joinBtn.className='pill';joinBox.append(el('h3','','Raum beitreten'),codeI,joinBtn);
const quick=el('div','quick');const qb=el('button','pill go','Ungewertet');qb.onclick=()=>window.quickMatch&&quickMatch();
quick.append(el('div','qt','Schnelles Spiel'),el('p','hint','Du kommst automatisch in die Lobby mit den meisten Spielern. Wenn keine existiert, wird eine neue erstellt. Danach hast du 45 Sekunden, um Agent und Waffe zu w\u00e4hlen.'),qb);
const opt=el('div','opt');opt.append(hostBox,joinBox);
net.className='pill go';net.textContent='Match starten';
const of=el('div','foot');of.append(btn('Zur\u00fcck','pill',()=>show(home)),net);
op.append(quick,el('h3','sep','Mit Freunden'),opt,el('div','',''),status,el('p','hint','Alle brauchen dieselbe App-Version und Internet.'),of);
onl.append(op);

// --- Einstellungen ---
const set=el('div','screen');
const sp=el('div','panel');sp.append(el('h2','','Einstellungen'));
const tabs=el('div','tabs'),panes=[];
const mkTab=(name,pane)=>{const t=btn(name,'tab',()=>{for(const [tt,pp] of panes){tt.classList.toggle('on',tt===t);pp.classList.toggle('on',pp===pane)}});panes.push([t,pane]);tabs.append(t)};
const row=(l,n)=>{const r=el('div','row');r.append(el('span','',l),n);return r};
const pGame=el('div','pane'),pCtl=el('div','pane');
const sw=el('span');sw.append(sens,' ',sv);
const mv=document.createElement('input');mv.type='range';mv.min=0;mv.max=1;mv.step=.05;mv.value=window.getMusicVol?getMusicVol():.6;mv.oninput=()=>window.setMusicVol&&setMusicVol(+mv.value);
pGame.append(row('Bot-St\u00e4rke',diff),row('Musik-Lautst\u00e4rke',mv),...(gsel?[row('Grafik',gsel)]:[]),el('p','hint','Grafik "Niedrig" hilft, wenn das Spiel ruckelt. Bot-St\u00e4rke gilt ab dem n\u00e4chsten Spiel.'));
pCtl.append(row('Maus-Empfindlichkeit',sw),el('p','hint','Tastenbelegung \u2013 anklicken, dann neue Taste oder Maustaste dr\u00fccken:'),binds,reset);
mkTab('Spiel',pGame);mkTab('Steuerung',pCtl);
const sf=el('div','foot');sf.append(btn('Zur\u00fcck','pill',()=>show(home)));
sp.append(tabs,pGame,pCtl,sf);set.append(sp);
panes[0][0].click();

for(const n of[...menu.children])n.remove();
menu.append(logo,tag,home,onl,set,el('p','ver',verText));
function show(p){for(const c of[home,onl,set])c.style.display=c===p?'flex':'none';logo.style.display=tag.style.display=p===home?'':'none';if(p!==home){logo.style.display='';tag.style.display='none';logo.style.fontSize='clamp(36px,6vw,64px)'}else logo.style.fontSize=''}
function refresh(){
  const open=getComputedStyle(menu).display!=='none';
  document.body.classList.toggle('menuopen',open);
  bLeave.style.display=over?'none':'';cOnl.style.display=over?'':'none';
  if(open)show(home);
}
show(home);new MutationObserver(refresh).observe(menu,{attributes:true,attributeFilter:['style']});
refresh();

(function orbit(t){requestAnimationFrame(orbit);
  if(!over||run)return;const a=t/24000;
  cam.position.set(Math.sin(a)*85,32,Math.cos(a)*85);cam.lookAt(0,5,0)})(0);
})();
