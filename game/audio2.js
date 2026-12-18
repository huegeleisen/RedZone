// Red Zone: Lobby-Musik (selbst erzeugt) und zusaetzliche Soundeffekte
(()=>{
let ctx=null,mus=null,dly=null,timer=null,nextT=0,stp=0,on=false,vol=+(localStorage.getItem('rzmusic')??.6);
if(!(vol>=0&&vol<=1))vol=.6;
const NOTE=n=>440*Math.pow(2,(n-69)/12);
// Am - F - C - G (MIDI-Grundtoene), Akkordtoene als Abstaende
const CH=[{r:45,t:[0,3,7,12]},{r:41,t:[0,4,7,12]},{r:48,t:[0,4,7,12]},{r:43,t:[0,4,7,11]}];
const BPM=92,SL=60/BPM/4;

function ready(){
  try{if(typeof audio==='function')audio()}catch(e){}
  if(typeof ac==='undefined'||!ac)return false;
  if(ctx!==ac){ctx=ac;mus=ctx.createGain();mus.gain.value=0;mus.connect(ctx.destination);
    dly=ctx.createDelay(1);dly.delayTime.value=SL*3;const fb=ctx.createGain();fb.gain.value=.38;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2200;
    const wet=ctx.createGain();wet.gain.value=.5;dly.connect(lp);lp.connect(fb);fb.connect(dly);lp.connect(wet);wet.connect(mus)}
  if(ctx.state==='suspended')ctx.resume();
  return true}
function env(node,t,a,len,peak,dest){const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+len);node.connect(g);g.connect(dest);return g}
function osc(type,f,t,len,peak,dest,a=.005,det=0){const o=ctx.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=det;env(o,t,a,len,peak,dest);o.start(t);o.stop(t+len+.05)}
function nz(t,len,peak,type,freq,dest,q=1){const s=ctx.createBufferSource();s.buffer=noise;s.loop=true;const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;s.connect(f);env(f,t,.002,len,peak,dest);s.start(t);s.stop(t+len+.05)}

function sched(i,t){
  const bar=Math.floor(i/16),s=i%16,ch=CH[bar%4],full=(Math.floor(bar/4)%2)===1||bar>=2;
  if(s===0){ // Pad
    for(const k of ch.t.slice(0,3)){const f=NOTE(ch.r+12+k);
      for(const d of[-7,7]){const o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=d;
        const flt=ctx.createBiquadFilter();flt.type='lowpass';flt.frequency.setValueAtTime(500,t);flt.frequency.linearRampToValueAtTime(1500,t+SL*8);flt.frequency.linearRampToValueAtTime(600,t+SL*16);
        const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.022,t+.8);g.gain.linearRampToValueAtTime(.0,t+SL*16+.5);o.connect(flt);flt.connect(g);g.connect(mus);o.start(t);o.stop(t+SL*16+.6)}}}
  // Bass
  if([0,3,6,8,11,14].includes(s)){const f=NOTE(ch.r-12+(s===6||s===14?7:0));osc('sawtooth',f,t,SL*2.2,.16,(()=>{const l=ctx.createBiquadFilter();l.type='lowpass';l.frequency.value=380;l.connect(mus);return l})())}
  // Arpeggio
  if(s%2===0){const seq=[0,2,1,3,2,1,3,2],tone=ch.t[seq[(s/2)%8]%4]+(((s/2)%4===3)?12:0);
    const a=ctx.createGain();a.gain.value=1;osc('triangle',NOTE(ch.r+24+tone),t,SL*2.5,.05,mus);osc('triangle',NOTE(ch.r+24+tone),t,SL*2.5,.045,dly)}
  // Lead (jede 4. Takt)
  if(bar%8>=4&&[0,6,10].includes(s)){const m=[12,15,19,24][(s/2+bar)%4|0];osc('square',NOTE(ch.r+24+m),t,SL*3,.022,mus,.01);osc('square',NOTE(ch.r+24+m),t,SL*3,.02,dly)}
  // Schlagzeug
  if(full||bar>=1){
    if(s===0||s===8||(s===10&&bar%2))kick(t,s===0?.55:.42);
    if(s===4||s===12)nz(t,.16,.14,'bandpass',1900,mus,.8);
    if(s%2===0)nz(t,.045,s%4===2?.06:.03,'highpass',7500,mus);
  }
}
function kick(t,v){const o=ctx.createOscillator();o.type='sine';o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.16);env(o,t,.002,.3,v,mus);o.start(t);o.stop(t+.35)}

function pump(){if(!ctx)return;while(nextT<ctx.currentTime+.4){sched(stp,nextT);nextT+=SL;stp++}}
function setMusic(want){
  if(want===on)return;on=want;if(!ready())return;
  mus.gain.cancelScheduledValues(ctx.currentTime);mus.gain.setTargetAtTime(want?vol*.55:0,ctx.currentTime,want?.8:.35);
  if(want){if(!timer){nextT=ctx.currentTime+.15;timer=setInterval(pump,110)}}
  else setTimeout(()=>{if(!on&&timer){clearInterval(timer);timer=null}},2200)}
window.setMusicVol=v=>{vol=Math.max(0,Math.min(1,v));localStorage.setItem('rzmusic',vol);if(ctx&&on)mus.gain.setTargetAtTime(vol*.55,ctx.currentTime,.1)};
window.getMusicVol=()=>vol;

// ---- Soundeffekte ----
const out=()=>ctx.destination;
const S=window.sfx={
  tick(){if(!ready())return;const t=ctx.currentTime;osc('sine',1500,t,.04,.03,out())},
  click(){if(!ready())return;const t=ctx.currentTime;osc('sine',700,t,.07,.07,out());osc('sine',1050,t+.045,.08,.06,out())},
  hurt(){if(!ready())return;const t=ctx.currentTime;osc('sine',95,t,.22,.5,out());nz(t,.18,.3,'lowpass',700,out());osc('sawtooth',210,t,.12,.08,out())},
  heal(){if(!ready())return;const t=ctx.currentTime;[523,659,784].forEach((f,i)=>osc('sine',f,t+i*.07,.35,.14,out()))},
  ammo(){if(!ready())return;const t=ctx.currentTime;osc('square',320,t,.05,.07,out());nz(t,.05,.2,'highpass',3000,out());osc('square',480,t+.07,.06,.07,out());nz(t+.07,.05,.2,'highpass',3500,out())},
  kill(){if(!ready())return;const t=ctx.currentTime;osc('triangle',880,t,.12,.16,out());osc('triangle',1320,t+.08,.25,.16,out())},
  reload(){if(!ready())return;const t=ctx.currentTime;nz(t,.06,.25,'bandpass',1200,out());osc('square',180,t,.06,.1,out());
    nz(t+.7,.07,.3,'bandpass',900,out());osc('square',260,t+.7,.07,.1,out());nz(t+1.2,.05,.35,'highpass',2500,out());osc('square',150,t+1.3,.1,.12,out())},
  drop(){if(!ready())return;const t=ctx.currentTime;osc('sine',620,t,.2,.12,out());osc('sine',930,t+.1,.3,.1,out())},
  ping(){if(!ready())return;const t=ctx.currentTime;osc('sine',1175,t,.25,.15,out());osc('sine',1568,t+.09,.35,.13,out())},
  warn(){if(!ready())return;const t=ctx.currentTime;osc('sawtooth',140,t,.25,.12,out())},
  heart(){if(!ready())return;const t=ctx.currentTime;osc('sine',55,t,.14,.5,out());osc('sine',50,t+.18,.16,.4,out())},
  scan(){if(!ready())return;const t=ctx.currentTime,o=ctx.createOscillator();o.type='sine';o.frequency.setValueAtTime(220,t);o.frequency.exponentialRampToValueAtTime(1800,t+.9);env(o,t,.02,1,.18,out());o.start(t);o.stop(t+1.05);
    osc('sine',110,t,1.2,.2,out());for(let i=0;i<4;i++)osc('triangle',1800+i*300,t+.9+i*.1,.2,.06,out())},
  device(){if(!ready())return;const t=ctx.currentTime;nz(t,.12,.18,'bandpass',2500,out());osc('square',900,t+.05,.05,.05,out());osc('square',1200,t+.1,.05,.05,out())},
  throw(){if(!ready())return;const t=ctx.currentTime;nz(t,.3,.2,'bandpass',900,out(),.6);osc('sine',150,t,.15,.1,out())},
  bounce(){if(!ready())return;const t=ctx.currentTime;osc('square',420,t,.04,.07,out());nz(t,.05,.15,'bandpass',1800,out())},
  sand(){if(!ready())return;const t=ctx.currentTime;nz(t,.9,.5,'lowpass',2600,out());nz(t,1.6,.22,'bandpass',900,out(),.4);osc('sine',70,t,.5,.5,out())},
  blind(){if(!ready())return;const t=ctx.currentTime;osc('sine',3800,t,2.6,.06,out());nz(t,1.2,.15,'lowpass',500,out())},
  jump(){if(!ready())return;nz(ctx.currentTime,.08,.1,'lowpass',600,out())},
  land(){if(!ready())return;const t=ctx.currentTime;osc('sine',80,t,.15,.25,out());nz(t,.12,.2,'lowpass',500,out())}
};

// Menue-Klang
document.addEventListener('mouseover',e=>{const b=e.target.closest&&e.target.closest('#menu button,#menu .card');if(b&&b!==window.__lastHover){window.__lastHover=b;S.tick()}});
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#menu button'))S.click()},true);
// Browser-Regeln: spaetestens beim ersten Klick/Tastendruck starten
for(const ev of['pointerdown','keydown'])addEventListener(ev,()=>{if(!ctx||ctx.state==='suspended'){ready();if(on){on=false;setMusic(true)}}},{capture:true});

// Umgebung im Spiel (Wind + Voegel)
let wind=null,bird=3;
function ambience(want){
  if(!ready())return;
  if(want&&!wind){const s=ctx.createBufferSource();s.buffer=noise;s.loop=true;const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=380;f.Q.value=.7;const g=ctx.createGain();g.gain.value=.0;
    const l=ctx.createOscillator();l.frequency.value=.11;const lg=ctx.createGain();lg.gain.value=.02;l.connect(lg);lg.connect(g.gain);l.start();g.gain.setTargetAtTime(.04,ctx.currentTime,2);s.connect(f);f.connect(g);g.connect(ctx.destination);s.start();wind={s,g,l}}
  if(!want&&wind){wind.g.gain.setTargetAtTime(0,ctx.currentTime,.4);const w=wind;wind=null;setTimeout(()=>{try{w.s.stop();w.l.stop()}catch(e){}},1500)}}
function chirp(){const t=ctx.currentTime,f=2400+Math.random()*1800;for(let i=0;i<2+Math.floor(Math.random()*3);i++){const o=ctx.createOscillator();o.type='sine';o.frequency.setValueAtTime(f,t+i*.12);o.frequency.exponentialRampToValueAtTime(f*1.35,t+i*.12+.07);env(o,t+i*.12,.005,.09,.018,ctx.destination);o.start(t+i*.12);o.stop(t+i*.12+.12)}}

// Zustandsbeobachter
let lastLoot=-1,lastKills=0,lastRel=0,lastHurt=0,hT=0,wT=0,prev=performance.now(),lastHp=100,lastOver=true;
const hurtWrap=()=>{if(typeof hurt==='function'&&!hurt.__w){const h=hurt;const w=function(n){h(n);const t=performance.now();if(n>1.2&&t-lastHurt>180){lastHurt=t;S.hurt()}};w.__w=1;hurt=w}};
(function tick(now){requestAnimationFrame(tick);const dt=Math.min(.1,(now-prev)/1000);prev=now;
  if(typeof run==='undefined'||typeof over==='undefined'||typeof p==='undefined'||!p)return;
  hurtWrap();
  const menu=over||!run;setMusic(menu);
  const playing=!over&&run;ambience(playing);
  if(!playing){lastLoot=-1;return}
  if(lastLoot<0){lastLoot=loot.length;lastKills=p.kills;lastRel=0}
  if(loot.length<lastLoot&&(window.__lastPick||0)<now-50){window.__lastPick=now}
  lastLoot=loot.length;
  if(p.kills>lastKills){S.kill();lastKills=p.kills}
  if(reload>0&&lastRel<=0)S.reload();lastRel=reload;
  if(chirp&&ctx&&(bird-=dt)<0){bird=5+Math.random()*9;if(Math.random()<.7)chirp()}
  if(Math.hypot(p.x,p.z)>zone&&(wT-=dt)<0){wT=1;S.warn()}
  if(p.hp<35&&p.hp>0&&(hT-=dt)<0){hT=.55+p.hp/60;S.heart()}
})(0);
// Pickup-Klang: heal/ammo anhand von Veraenderungen
let pHp=100,pRes=90;
setInterval(()=>{if(typeof p==='undefined'||!p||over||!run){return}
  if(p.hp>pHp+20)S.heal();if(p.res>pRes+20)S.ammo();pHp=p.hp;pRes=p.res},60);
window.dropBeep=()=>S.drop();
})();
