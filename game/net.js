(()=>{const box=document.createElement('p');
box.innerHTML='<button id="host">Raum erstellen</button> <input id="code" placeholder="Raumcode" maxlength="5" size="8" style="font:inherit;padding:10px;text-transform:uppercase"> <button id="join">Beitreten</button><br><span id="ns">F\u00fcr Online: Raum erstellen oder beitreten.</span>';
document.getElementById('net').before(box);
const say=t=>document.getElementById('ns').textContent=t,P='redzone-v1-';
let me=null,hosting=false,ready=false,conns=[],others=new Map(),lobbyN=1,quickBusy=false;
function reset(){if(me)me.destroy();conns=[];others.clear();ready=false}
function put(m){if(m&&m.hello){lobbyN=m.n||1;return}if(m&&typeof m.id==='string'&&m.id!==me.id)others.set(m.id,{d:m.d,t:Date.now()})}
function wire(c){conns.push(c);
c.on('data',m=>{if(hosting){m={id:c.peer,d:m&&m.d};for(const o of conns)if(o!==c&&o.open)o.send(m)}put(m)});
c.on('close',()=>{conns=conns.filter(o=>o!==c);others.delete(c.peer);if(!hosting){ready=false;say('Verbindung zum Host verloren.')}})}
function fail(e){say(e.type==='peer-unavailable'?'Raum nicht gefunden.':'Verbindungsfehler: '+e.type)}
document.getElementById('host').onclick=()=>{reset();hosting=true;say('Erstelle Raum \u2026');
const code=Array.from({length:5},()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.random()*31|0]).join('');
me=new Peer(P+code);me.on('open',()=>{ready=true;say('Raumcode: '+code+' (an Freunde schicken)')});
me.on('connection',c=>{if(conns.length>=15)return c.close();c.on('open',()=>{wire(c);c.send({hello:1,n:conns.length+1})})});me.on('error',fail)};
document.getElementById('join').onclick=()=>{const code=document.getElementById('code').value.trim().toUpperCase();if(!code)return say('Bitte Raumcode eingeben.');
reset();hosting=false;say('Verbinde \u2026');me=new Peer();me.on('error',fail);
me.on('open',()=>{const c=me.connect(P+code);c.on('open',()=>{wire(c);ready=true;say('Verbunden mit Raum '+code)})})};
// ---- Ungewertet: automatisch in die vollste Lobby ----
const SLOTS=6,PUB=P+'PUB';
function afterJoin(){quickBusy=false;window.__preOnline=true;if(window.Pre)Pre.open(()=>{Pre.ok=true;document.getElementById('net').click();Pre.ok=false})}
function becomeHost(k){
  if(k>=SLOTS){quickBusy=false;return say('Alle \u00f6ffentlichen Lobbys sind voll. Bitte sp\u00e4ter nochmal.')}
  reset();hosting=true;say('Erstelle neue Lobby \u2026');
  me=new Peer(PUB+k);
  me.on('open',()=>{ready=true;lobbyN=1;say('Neue Lobby erstellt. Warte auf Spieler \u2026');afterJoin()});
  me.on('connection',c=>{if(conns.length>=15)return c.close();c.on('open',()=>{wire(c);c.send({hello:1,n:conns.length+1})})});
  me.on('error',e=>{if(e.type==='unavailable-id')becomeHost(k+1);else{quickBusy=false;fail(e)}})}
window.quickMatch=()=>{
  if(quickBusy)return;quickBusy=true;reset();hosting=false;say('Suche Lobbys \u2026');
  const found=[];let resolved=0,done=false;me=new Peer();
  const decide=()=>{if(done)return;done=true;
    const ok=found.filter(c=>c.n<16).sort((a,b)=>b.n-a.n);
    if(!ok.length)return becomeHost(0);
    const best=ok[0];for(const c of found)if(c!==best)c.close();
    wire(best);ready=true;lobbyN=best.n;say('Lobby gefunden ('+best.n+' Spieler)');afterJoin()};
  me.on('error',e=>{if(done)return;if(e.type==='peer-unavailable'){resolved++;if(resolved>=SLOTS)decide()}else{done=true;quickBusy=false;fail(e)}});
  me.on('open',()=>{for(let k=0;k<SLOTS;k++){const c=me.connect(PUB+k);
    c.on('data',m=>{if(m&&m.hello&&c.n===undefined){c.n=m.n;found.push(c);resolved++;if(resolved>=SLOTS)decide()}});
    c.on('error',()=>{});}
    setTimeout(decide,4500)})};
window.lobbyCount=()=>ready?(hosting?conns.length+1:lobbyN):0;
setInterval(()=>{if(ready&&hosting)for(const c of conns)if(c.open)c.send({hello:1,n:conns.length+1})},2000);
addEventListener('click',e=>{if(e.target.id==='net'&&!ready){e.stopImmediatePropagation();say('Zuerst einen Raum erstellen oder beitreten.')}},true);
const room={peers(){if(!ready)return[];const now=Date.now(),list=[{peer:me.id,sameTab:true}];
for(const[id,o]of others){if(now-o.t>5000)others.delete(id);else list.push({peer:id,presence:o.d})}return list},
presence(d){if(ready){const m={id:me.id,d};for(const c of conns)if(c.open)c.send(m)}return Promise.resolve()}};
window.claude={use:()=>Promise.resolve(room)};})();
