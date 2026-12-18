// Red Zone v9: Nachbearbeitung (Bloom, Farbkorrektur, Vignette). Faellt bei Fehlern still auf normales Rendern zurueck.
(()=>{
const low=localStorage.getItem('rzgfx')==='low'||/[?&]low/.test(location.search);
let comp=null,dead=low||!THREE.EffectComposer||!THREE.UnrealBloomPass,bloom=null,fin=null,t0=performance.now();
const GRADE={uniforms:{tDiffuse:{value:null},vig:{value:.34},sat:{value:1.12},con:{value:1.06},warm:{value:.035},time:{value:0},dark:{value:0}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D tDiffuse;uniform float vig,sat,con,warm,time,dark;varying vec2 vUv;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+time)*43758.5453);}
 void main(){vec4 c=texture2D(tDiffuse,vUv);vec2 q=vUv-.5;
  float l=dot(c.rgb,vec3(.299,.587,.114));c.rgb=mix(vec3(l),c.rgb,sat);
  c.rgb=(c.rgb-.5)*con+.5;c.rgb+=vec3(warm,warm*.35,-warm*.6)*l;
  float v=smoothstep(.85,.25,length(q*vec2(1.,.9)));c.rgb*=mix(1.-vig,1.,v);
  c.rgb+=(h(vUv*1000.)-.5)*.012;
  gl_FragColor=vec4(max(c.rgb,0.),c.a);}`};
function build(){
  const w=innerWidth,h=innerHeight,pr=ren.getPixelRatio();
  let rt;try{rt=new THREE.WebGLMultisampleRenderTarget(w*pr,h*pr,{format:THREE.RGBAFormat,type:THREE.HalfFloatType});rt.samples=4}catch(e){rt=null}
  comp=rt?new THREE.EffectComposer(ren,rt):new THREE.EffectComposer(ren);comp.setPixelRatio(pr);comp.setSize(w,h);
  const rp=new THREE.RenderPass(scene,cam);rp.clear=true;comp.addPass(rp);
  const gp=new THREE.RenderPass(gunScene,gunCam);gp.clear=false;gp.clearDepth=true;comp.addPass(gp);
  bloom=new THREE.UnrealBloomPass(new THREE.Vector2(w/2,h/2),.32,.55,.86);comp.addPass(bloom);
  fin=new THREE.ShaderPass(GRADE);comp.addPass(fin);
  comp.passes[0]._scene=scene;
}
window.FX={ok(){if(dead||typeof scene==='undefined'||!scene||!ren)return false;
    try{if(!comp)build();comp.passes[0].scene=scene;return true}catch(e){console.warn('FX aus:',e);dead=true;return false}},
  render(){try{fin.uniforms.time.value=(performance.now()-t0)/1000%10;fin.uniforms.dark.value=0;comp.render()}catch(e){console.warn('FX Fehler:',e);dead=true;ren.clear();ren.render(scene,cam);ren.clearDepth();ren.render(gunScene,gunCam)}},
  resize(w,h){if(comp){comp.setSize(w,h);bloom&&bloom.resolution.set(w/2,h/2)}},
  ratio(r){if(comp)comp.setPixelRatio(r)}};
})();
