// Red Zone v9: detaillierte Waffenmodelle (Ego + Dritte Person)
(()=>{
const M=(c,r=.5,m=.6,e)=>{const x=new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});if(e){x.emissive=new THREE.Color(e)}return x};
const gunmetal=M(0x2a2d33,.32,.9),anod=M(0x1b1d21,.45,.75),blued=M(0x101216,.28,.95),chrome=M(0xb9bfc8,.18,1),brass=M(0xc9a24a,.28,.9),
 olive=M(0x4b5538,.78,.08),tan=M(0x8d7a56,.8,.05),poly=M(0x17181a,.82,.05),wood=M(0x7a4a28,.55,.05),woodD=M(0x4f2f19,.6,.05),woodL=M(0x9a6a3c,.55,.05),
 red=M(0xc2271f,.5,.2),shell=M(0xb32a22,.6,.1),lensB=new THREE.MeshStandardMaterial({color:0x1a5fb8,roughness:.05,metalness:.6,emissive:0x0a2a66,emissiveIntensity:.8}),
 lensR=new THREE.MeshStandardMaterial({color:0x7a1620,roughness:.05,metalness:.6,emissive:0x3a0a10,emissiveIntensity:.8}),dotW=new THREE.MeshBasicMaterial({color:0xf4f4f4}),
 glove=M(0x222426,.85,0),sleeve=M(0x4a5240,.9,0);
const V3=THREE.Vector3;
const part=(g,geo,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.raycast=()=>{};g.add(o);return o};
const bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
const cz=(r,l,s=16)=>{const g=new THREE.CylinderGeometry(r,r,l,s);g.rotateX(Math.PI/2);return g};
const cone=(r0,r1,l,s=16)=>{const g=new THREE.CylinderGeometry(r1,r0,l,s);g.rotateX(Math.PI/2);return g}; // r0 hinten(+z) ... r1 vorn(-z)
const cx=(r,l,s=14)=>{const g=new THREE.CylinderGeometry(r,r,l,s);g.rotateZ(Math.PI/2);return g};
const tor=(R,r,s=18)=>new THREE.TorusGeometry(R,r,8,s);
// Picatinny-Schiene
function rail(g,x,y,z0,z1,m=gunmetal,w=.03){const L=z1-z0;part(g,bx(w,.008,L),m,x,y,(z0+z1)/2);
  for(let z=z0+.008;z<z1-.004;z+=.014)part(g,bx(w+.004,.006,.006),anod,x,y+.006,z)}
function rings(g,y,z0,z1,n,r,m=anod){for(let i=0;i<n;i++)part(g,cz(r,.006,18),m,0,y,z0+(z1-z0)*i/(n-1))}
function grip(g,x,y,z,w,h,d,rx,m,n=6){part(g,bx(w,h,d),m,x,y,z,rx);for(let i=0;i<n;i++){const o=part(g,bx(w+.004,.004,d*.9),anod,x,y+h*(.4-.8*i/(n-1)),z,rx)}}

// ===== SNIPER =====
function detSniper(g){
  rail(g,0,.087,-.2,.17);                                  // Schiene
  // Zielfernrohr: Hauptrohr + Glocke + Okular + Revolver
  part(g,cz(.0245,.38,24),anod,0,.142,-.05);
  part(g,cone(.0245,.036,.1,24),anod,0,.142,-.31);part(g,cz(.037,.012,24),gunmetal,0,.142,-.364);
  part(g,new THREE.CircleGeometry(.033,24),lensB,0,.142,-.371).rotation.y=Math.PI;
  part(g,cone(.034,.0245,.07,24),anod,0,.142,.17);part(g,cz(.035,.014,24),poly,0,.142,.208);
  part(g,cz(.028,.026,24),anod,0,.142,-.0);                 // Mittelring
  part(g,cx(.011,.03),anod,0,.172,-.02);part(g,cz(.0125,.03),anod,.031,.142,-.02).rotation.y=Math.PI/2;  // Turm oben + seitlich
  part(g,cx(.0105,.02),gunmetal,0,.19,-.02).rotation.z=0;
  for(const z of[-.12,.06]){part(g,tor(.0275,.006),gunmetal,0,.142,z).rotation.y=0;part(g,bx(.044,.03,.026),gunmetal,0,.105,z);part(g,bx(.01,.014,.03),anod,.026,.1,z)}
  part(g,cz(.018,.07,16),anod,.03,.09,-.01);               // Parallax
  // Lauf: Riffeln, Muendungsbremse
  for(let i=0;i<9;i++)part(g,cz(.0185,.006,16),blued,0,.05,-.34-i*.055);
  part(g,cz(.0245,.09,18),anod,0,.05,-.97);part(g,cz(.027,.014,18),gunmetal,0,.05,-.925);
  for(let i=0;i<4;i++)part(g,bx(.06,.006,.012),poly,0,.05,-.99+i*.02);
  // Schaft: Backe, Gummischaftkappe, Daumenloch, Bipod
  part(g,bx(.048,.04,.15),olive,0,.108,.32);part(g,bx(.056,.014,.14),poly,0,.131,.33);
  part(g,bx(.05,.14,.045),poly,0,-.002,.575);
  part(g,bx(.032,.06,.07),olive,0,-.05,.3,.3);                 // Pistolengriff
  grip(g,0,-.062,.255,.044,.1,.052,.32,poly,5);
  part(g,bx(.046,.07,.18),olive,0,-.032,.12);part(g,bx(.01,.012,.05),chrome,.0,-.075,.05);
  part(g,tor(.026,.004),anod,0,-.05,.05).rotation.y=Math.PI/2;       // Abzugsbuegel
  part(g,bx(.07,.012,.26),olive,0,-.022,-.48);             // Vorderschaft unten
  part(g,bx(.06,.05,.012),poly,0,-.04,-.38);                // Magazin
  part(g,bx(.034,.075,.065),gunmetal,0,-.062,-.02);part(g,bx(.032,.012,.07),anod,0,-.1,-.02);
  // Bipod
  for(const s of[-1,1]){part(g,cz(.005,.2,8),gunmetal,s*.04,-.055,-.6,0,s*.35,s*.12);part(g,bx(.014,.01,.02),poly,s*.07,-.15,-.65)}
  part(g,bx(.07,.02,.04),anod,0,-.03,-.55);
  // Bolzenkopf messing + Schlaghuelsen
  part(g,new THREE.SphereGeometry(.0165,12,10),brass,.1,.065,.07);
  for(let i=0;i<5;i++)part(g,cz(.0035,.03,8),brass,-.035+i*.003,.13+i*.005,.5+i*.002);
  // Riemenoese
  part(g,tor(.012,.003,10),chrome,.03,.0,.5).rotation.y=Math.PI/2;part(g,tor(.012,.003,10),chrome,.03,-.02,-.65).rotation.y=Math.PI/2;
}
// ===== SHOTGUN =====
function detShotgun(g){
  // Pump-Vorderschaft mit Rillen
  part(g,bx(.062,.058,.24),woodD,0,.062,-.42);
  for(let i=0;i<10;i++)part(g,bx(.066,.062,.006),wood,0,.062,-.34-i*.022);
  part(g,bx(.06,.012,.24),poly,0,.092,-.42);
  // Magazinrohr + Endkappe, Laufringe
  part(g,cz(.0145,.62,14),gunmetal,0,.072,-.5);part(g,cz(.019,.02,14),chrome,0,.072,-.81);
  for(let i=0;i<3;i++)part(g,cz(.0225,.006,16),gunmetal,0,.115,-.3-i*.2);
  // Laufschiene mit Perle & Visier
  part(g,bx(.014,.008,.5),anod,0,.15,-.55);
  for(let i=0;i<20;i++)part(g,bx(.016,.004,.005),poly,0,.156,-.3-i*.025);
  part(g,new THREE.SphereGeometry(.0065,10,8),M(0xffd000,.3,.2,0x886600),0,.16,-.86);
  part(g,bx(.024,.016,.016),anod,0,.1565,-.2);part(g,tor(.012,.003,12),anod,0,.172,-.0).rotation.y=0;
  // Gehaeuse mit Auswurffenster, Rillen, Schrauben
  part(g,bx(.062,.1,.3),gunmetal,0,.092,-.0);part(g,bx(.064,.04,.34),anod,0,.14,-.0);
  part(g,bx(.004,.034,.1),poly,.032,.1,-.04);part(g,bx(.004,.016,.04),poly,.032,.07,.06);
  for(let i=0;i<6;i++)part(g,bx(.066,.006,.014),anod,0,.05,.09-i*.02);
  for(const z of[-.1,.1])part(g,cz(.006,.004,8),brass,.0328,.12,z).rotation.y=Math.PI/2;
  // Schaft, Backe, Gummikappe, Seitentasche mit Patronen
  part(g,bx(.052,.1,.26),woodD,0,.08,.22,-.14);for(let i=0;i<6;i++)part(g,bx(.054,.004,.24),wood,0,.04+i*.016,.22,-.14);
  part(g,bx(.054,.13,.03),poly,0,.036,.35,-.14);
  part(g,bx(.018,.04,.14),tan,.034,.08,.2,-.14);
  for(let i=0;i<4;i++){part(g,cx(.0075,.04),shell,.043,.092,.15+i*.032,-.14);part(g,cx(.0079,.012),brass,.063,.092,.15+i*.032,-.14)}
  // Abzug, Buegel, Griff
  part(g,tor(.025,.004),anod,0,.025,.1).rotation.y=Math.PI/2;part(g,bx(.01,.026,.01),chrome,0,.035,.11);
  part(g,bx(.06,.014,.09),gunmetal,0,.04,.11);
  // Verschluss-Hebel
  part(g,bx(.012,.012,.03),chrome,.035,.07,.08);
}
// ===== PISTOLE =====
function detPistol(g){
  // Schlitten: Rillen vorne+hinten, Auswurf, 3-Punkt-Visier, Lauf
  for(let i=0;i<6;i++){part(g,bx(.04,.048,.004),anod,0,.105,-.02+i*.0), 0}
  for(let i=0;i<6;i++){part(g,bx(.041,.046,.0035),poly,0,.105,-.005+i*.008)}
  for(let i=0;i<4;i++)part(g,bx(.041,.046,.0035),poly,0,.105,-.18+i*.007);
  part(g,bx(.004,.02,.06),blued,.02,.112,-.09);
  part(g,bx(.01,.014,.012),gunmetal,0,.136,-.19);part(g,new THREE.SphereGeometry(.0028,6,6),dotW,0,.1402,-.1962);
  part(g,bx(.026,.012,.014),gunmetal,0,.136,-.01);for(const x of[-.008,.008])part(g,new THREE.SphereGeometry(.0028,6,6),dotW,x,.1405,-.0142);
  part(g,cz(.0105,.012,12),poly,0,.104,-.2025);                  // Muendung
  part(g,cz(.006,.14,8),chrome,0,.064,-.14);                        // Fuehrungsstange
  // Schiene unter dem Lauf + Taschenlampe
  part(g,bx(.026,.012,.07),gunmetal,0,.047,-.16);part(g,bx(.03,.026,.045),anod,0,.034,-.165);part(g,cz(.008,.006,10),M(0xfff6c0,.1,.2,0xfff0a0),0,.034,-.19);
  // Abzug, Buegel, Magazinboden, Hahn, Slidestop
  part(g,tor(.016,.0035,14),gunmetal,0,.025,-.04).rotation.y=Math.PI/2;part(g,bx(.008,.02,.006),chrome,0,.04,-.03,.2);
  part(g,bx(.036,.016,.058),anod,0,-.066,.02);part(g,bx(.026,.01,.06),poly,0,-.074,.02);
  part(g,bx(.012,.016,.012),gunmetal,0,.12,.005);
  part(g,bx(.006,.008,.04),chrome,.019,.082,-.06);part(g,bx(.006,.01,.01),red,.02,.06,-.02);
  // Griffschalen mit Waffelmuster
  for(const s of[-1,1]){part(g,bx(.003,.1,.044),poly,s*.0185,-.005,.0,.25);
    for(let r=0;r<5;r++)for(let c=0;c<3;c++)part(g,bx(.004,.008,.006),anod,s*.0205,.03-r*.017+c*0.0,-.02+c*.02+r*.0, .25)}
  part(g,bx(.002,.012,.012),brass,.0195,.075,-.1);               // Patronenlager-Anzeige
}
// ===== AR (Erg\u00e4nzung Ego) =====
function detAR(g){
  rail(g,0,.138,-.55,-.14,gunmetal,.026);
}
const DET={sniper:detSniper,shotgun:detShotgun,pistol:detPistol,ar:detAR};
window.RZM={det:(id,g)=>{try{DET[id]&&DET[id](g)}catch(e){console.warn('det',id,e)}}};

// ===== Dritte Person (ohne Arme) =====
function ar3(){const g=new THREE.Group();
  part(g,bx(.05,.075,.34),gunmetal,0,.0,-.05);part(g,bx(.045,.02,.3),anod,0,.045,-.05);
  rail(g,0,.055,-.19,.1);
  part(g,bx(.06,.06,.3),poly,0,0,-.4);for(let i=0;i<5;i++)for(const s of[-1,1])part(g,bx(.004,.02,.02),anod,s*.031,0,-.28-i*.055);
  rail(g,0,.034,-.54,-.26);
  part(g,cz(.011,.32,10),blued,0,.012,-.7);part(g,cz(.018,.07,12),anod,0,.012,-.9);for(let i=0;i<3;i++)part(g,bx(.04,.006,.01),poly,0,.012,-.9+i*.02-.02);
  part(g,bx(.012,.04,.012),gunmetal,0,.062,-.62);                      // Korn
  part(g,bx(.05,.075,.17),olive,0,-.005,.28);part(g,bx(.052,.1,.03),poly,0,-.01,.37);
  part(g,bx(.04,.1,.05),poly,0,-.075,.05,.35);
  part(g,bx(.044,.18,.065),anod,0,-.13,-.08,.2);part(g,bx(.046,.04,.07),poly,0,-.22,-.095,.2);   // Magazin
  part(g,cz(.026,.12,18),anod,0,.098,-.02);part(g,cz(.02,.014,18),poly,0,.098,.04);part(g,cz(.026,.01,18),lensR,0,.098,-.082);   // Visier
  part(g,bx(.03,.012,.14),gunmetal,0,.075,-.02);
  part(g,bx(.012,.03,.03),chrome,.03,.015,.0);
  return g}
function sniper3(){const g=new THREE.Group();detSniper(g);
  part(g,bx(.052,.075,.46),gunmetal,0,.045,-.02);part(g,cz(.014,.64),blued,0,.05,-.57);part(g,cz(.021,.1),anod,0,.05,-.92);part(g,bx(.05,.06,.3),olive,0,.03,-.45);
  part(g,bx(.05,.12,.34),olive,0,-.005,.38,-.06);part(g,bx(.05,.14,.03),poly,0,-.01,.56);return g}
function shotgun3(){const g=new THREE.Group();detShotgun(g);
  part(g,cz(.02,.75),anod,0,.115,-.5);part(g,bx(.058,.09,.32),gunmetal,0,.095,0);part(g,bx(.05,.1,.2),woodD,0,.06,.2,-.12);return g}
function pistol3(){const g=new THREE.Group();detPistol(g);
  part(g,bx(.038,.05,.19),gunmetal,0,.105,-.1);part(g,bx(.034,.035,.2),anod,0,.068,-.09);part(g,bx(.035,.11,.05),poly,0,.0,.0,.25);return g}
function knife3(){const g=new THREE.Group();part(g,bx(.011,.042,.17),chrome,0,0,-.1);part(g,cz(.018,.13),poly,0,0,.05);return g}
const B3={ar:ar3,sniper:sniper3,shotgun:shotgun3,pistol:pistol3,knife:knife3};
const SC={ar:1,sniper:.92,shotgun:.95,pistol:.8,knife:1};
window.makeWeaponModel=id=>{const g=new THREE.Group();const m=(B3[id]||ar3)();m.scale.setScalar(SC[id]||1);g.add(m);return g};
})();
