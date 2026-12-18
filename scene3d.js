import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const $=(s,c=document)=>c.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=t=>1-Math.pow(1-clamp(t),3),sm=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const hasGL=(()=>{try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}})();

function rnd(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function onScreen(el,cb,margin='0px'){const io=new IntersectionObserver(es=>cb(es[0].isIntersecting),{rootMargin:margin});io.observe(el)}

/* ---------- portada: capuccino en 3D ---------- */
function speckle(){
  const c=document.createElement('canvas');c.width=2048;c.height=1024;const g=c.getContext('2d'),R=rnd(11);
  const gr=g.createLinearGradient(0,0,0,1024);gr.addColorStop(0,'#e3d8c6');gr.addColorStop(.5,'#efe7da');gr.addColorStop(1,'#e6dccb');g.fillStyle=gr;g.fillRect(0,0,2048,1024);
  for(let i=0;i<9000;i++){const x=R()*2048,y=R()*1024,r=R()<.92?R()*1.6+.4:R()*3+1.5;g.fillStyle=`rgba(${70+R()*50|0},${45+R()*30|0},${30+R()*20|0},${.25+R()*.6})`;g.beginPath();g.ellipse(x,y,r,r*(.6+R()*.5),R()*3,0,7);g.fill()}
  for(let i=0;i<400;i++){const x=R()*2048,y=R()*1024;g.fillStyle=`rgba(255,250,240,${R()*.25})`;g.beginPath();g.arc(x,y,R()*6+2,0,7);g.fill()}
  return c;
}
function glaze(){
  const c=document.createElement('canvas');c.width=1024;c.height=1024;const g=c.getContext('2d'),R=rnd(5);
  g.fillStyle='#262a72';g.fillRect(0,0,1024,1024);
  for(let i=0;i<60;i++){const y=R()*1024;g.fillStyle=`rgba(${R()<.5?'120,128,230':'14,15,60'},${R()*.12})`;g.fillRect(0,y,1024,R()*30+4)}
  for(let i=0;i<2500;i++){g.fillStyle=`rgba(200,210,255,${R()*.25})`;g.fillRect(R()*1024,R()*1024,1.5,1.5)}
  const e=g.createLinearGradient(0,0,0,1024);e.addColorStop(0,'rgba(0,0,0,0)');e.addColorStop(.56,'rgba(0,0,0,0)');e.addColorStop(.62,'rgba(170,175,235,.55)');e.addColorStop(.68,'rgba(0,0,0,0)');g.fillStyle=e;g.fillRect(0,0,1024,1024);
  return c;
}
function latte(){
  const S=2048,c=document.createElement('canvas');c.width=S;c.height=S;const g=c.getContext('2d'),R=rnd(3),C=S/2;
  let gr=g.createRadialGradient(C,C,0,C,C,C);gr.addColorStop(0,'#c98f57');gr.addColorStop(.62,'#a5683a');gr.addColorStop(.86,'#7b4421');gr.addColorStop(.97,'#5a2f15');gr.addColorStop(1,'#4a2610');
  g.fillStyle=gr;g.fillRect(0,0,S,S);
  for(let i=0;i<5000;i++){const a=R()*7,r=Math.sqrt(R())*C*.96;g.fillStyle=`rgba(${R()<.5?'240,200,150':'90,45,20'},${R()*.12})`;g.beginPath();g.arc(C+Math.cos(a)*r,C+Math.sin(a)*r,R()*5+1,0,7);g.fill()}
  /* tulipa: corazones apilados + corte */
  g.save();g.translate(C,C*1.04);g.shadowColor='rgba(250,240,225,.5)';g.shadowBlur=6;
  const heart=(y,w,h)=>{g.beginPath();g.moveTo(0,y+h*.5);g.bezierCurveTo(-w*.15,y+h*.3,-w*.55,y+h*.1,-w*.5,y-h*.25);g.bezierCurveTo(-w*.45,y-h*.55,-w*.1,y-h*.55,0,y-h*.22);
    g.bezierCurveTo(w*.1,y-h*.55,w*.45,y-h*.55,w*.5,y-h*.25);g.bezierCurveTo(w*.55,y+h*.1,w*.15,y+h*.3,0,y+h*.5);g.closePath()};
  const milk='#f7efe2';
  [[300,760,520],[-20,640,430],[-300,500,360],[-520,330,250]].forEach(([y,w,hh],i)=>{
    g.fillStyle=milk;heart(y,w,hh);g.fill();
    if(i<3){g.globalCompositeOperation='source-atop';g.fillStyle='rgba(165,104,58,.95)';heart(y-hh*.22,w*.86,hh*.62);g.fill();g.globalCompositeOperation='source-over';g.fillStyle=milk;heart(y-hh*.18,w*.72,hh*.5);g.fill()}
  });
  g.shadowBlur=0;g.strokeStyle='rgba(165,104,58,.9)';g.lineWidth=16;g.lineCap='round';g.beginPath();g.moveTo(0,-700);g.quadraticCurveTo(6,0,0,620);g.stroke();
  g.restore();
  g.globalCompositeOperation='destination-in';const m=g.createRadialGradient(C,C,C*.9,C,C,C);m.addColorStop(0,'#000');m.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=m;g.beginPath();g.arc(C,C,C,0,7);g.fill();
  return c;
}
function shadowTex(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),gr=g.createRadialGradient(256,256,0,256,256,256);
  gr.addColorStop(0,'rgba(8,8,30,.75)');gr.addColorStop(.45,'rgba(8,8,30,.35)');gr.addColorStop(1,'rgba(8,8,30,0)');g.fillStyle=gr;g.fillRect(0,0,512,512);return c}
const steamVS=`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const steamFS=`uniform float t;uniform float o;uniform float seed;varying vec2 vUv;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.03;a*=.5;}return v;}
void main(){vec2 uv=vUv;float y=uv.y;vec2 q=vec2(uv.x*2.2+seed,y*2.6-t*.32);
float w=fbm(q+vec2(fbm(q*1.3+t*.1)*1.4,0.));float x=uv.x-.5+(w-.5)*.55*y;
float band=smoothstep(.22,.0,abs(x))*smoothstep(.12,.42,y)*smoothstep(1.,.55,y);
float a=band*smoothstep(.35,.9,fbm(q*1.1+vec2(0.,-t*.25)))*o;gl_FragColor=vec4(vec3(1.),a*.32);}`;
function cupScene(){
  const sec=$('.hero3'),box=$('#cup3');if(!sec||!box)return;
  const r=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
  r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
  box.appendChild(r.domElement);
  const scene=new THREE.Scene(),pm=new THREE.PMREMGenerator(r);scene.environment=pm.fromScene(new RoomEnvironment(),.03).texture;
  const cam=new THREE.PerspectiveCamera(30,1,.05,100),aniso=r.capabilities.getMaxAnisotropy();
  const T=(c,rep)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=aniso;if(rep){t.wrapS=THREE.RepeatWrapping;t.repeat.set(rep,1)}return t};
  const key=new THREE.DirectionalLight(0xfff1de,2.6);key.position.set(-3.5,6,4);key.castShadow=true;key.shadow.mapSize.set(2048,2048);
  Object.assign(key.shadow.camera,{left:-2.5,right:2.5,top:2.5,bottom:-2.5,near:1,far:20});key.shadow.bias=-.0004;key.shadow.normalBias=.02;key.shadow.radius=6;scene.add(key);
  const rim=new THREE.DirectionalLight(0xb4b8ff,1.3);rim.position.set(4,2.5,-5);scene.add(rim);
  const fill=new THREE.DirectionalLight(0xffd9b0,.5);fill.position.set(3,1,5);scene.add(fill);
  /* perfil de la taza */
  const H=1.25,ro=y=>{const t=clamp((y-.08)/(H-.08));return .5+.46*(1-Math.pow(1-t,2.1))},th=.045,P=[];
  P.push(new THREE.Vector2(0,0),new THREE.Vector2(.36,0),new THREE.Vector2(.41,.01),new THREE.Vector2(.43,.04),new THREE.Vector2(.43,.07),new THREE.Vector2(.47,.08));
  for(let i=1;i<=40;i++){const y=.08+(H-.08)*i/40;P.push(new THREE.Vector2(ro(y),y))}
  const rt=ro(H);for(let i=1;i<10;i++){const a=i/10*Math.PI;P.push(new THREE.Vector2(rt-th/2+Math.cos(a)*th/2,H+Math.sin(a)*th/2))}
  for(let i=40;i>=0;i--){const y=.16+(H-.16)*i/40;P.push(new THREE.Vector2(ro(y)-th,y))}
  P.push(new THREE.Vector2(.25,.155),new THREE.Vector2(0,.15));
  const ceram=new THREE.MeshPhysicalMaterial({map:T(speckle(),2),roughness:.38,clearcoat:.7,clearcoatRoughness:.22,sheen:.2});
  const cupM=new THREE.Mesh(new THREE.LatheGeometry(P,160),ceram);cupM.castShadow=cupM.receiveShadow=true;
  /* asa */
  const hc=new THREE.CatmullRomCurve3([[.9,1.06],[1.22,1.08],[1.38,.88],[1.3,.6],[1.06,.42],[.72,.36]].map(([x,y])=>new THREE.Vector3(x,y,0)));
  const handle=new THREE.Mesh(new THREE.TubeGeometry(hc,96,.072,24),ceram);handle.scale.z=1.45;handle.castShadow=handle.receiveShadow=true;
  /* café */
  const cy=1.13,coffee=new THREE.Mesh(new THREE.CircleGeometry(ro(cy)-th+.004,128),new THREE.MeshPhysicalMaterial({map:T(latte()),roughness:.55,clearcoat:.15,clearcoatRoughness:.5,envMapIntensity:.3}));
  coffee.rotation.x=-Math.PI/2;coffee.position.y=cy;coffee.receiveShadow=true;coffee.rotation.z=-Math.PI/2;
  const cup=new THREE.Group();cup.add(cupM,handle,coffee);handle.rotation.y=-.75;handle.position.set(0,0,0);
  /* plato */
  const S=[[0,0],[.62,0],[.66,.015],[.68,.05],[.72,.06],[1.0,.09],[1.4,.17],[1.6,.24],[1.66,.27],[1.67,.3],[1.64,.315],[1.58,.3],[1.36,.23],[.98,.15],[.72,.115],[.6,.11],[0,.11]].map(([x,y])=>new THREE.Vector2(x,y));
  const gm=T(glaze());gm.wrapS=THREE.RepeatWrapping;gm.repeat.set(3,1);
  const saucer=new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(S).getPoints(140),160),new THREE.MeshPhysicalMaterial({map:gm,roughness:.3,clearcoat:.8,clearcoatRoughness:.12,metalness:0,envMapIntensity:.45}));
  saucer.castShadow=saucer.receiveShadow=true;cup.position.y=.11;
  /* cucharilla */
  const sp=new THREE.Group(),steel=new THREE.MeshPhysicalMaterial({color:0xd8dbe6,metalness:1,roughness:.18});
  const stem=new THREE.Mesh(new THREE.CapsuleGeometry(.04,.7,8,24),steel);stem.rotation.z=Math.PI/2;stem.scale.z=.45;stem.position.x=.45;
  const bowl=new THREE.Mesh(new THREE.SphereGeometry(.15,40,24),steel);bowl.scale.set(1.3,.28,.85);
  sp.add(stem,bowl);sp.position.set(.95,.25,.9);sp.rotation.set(0,-.55,.06);sp.traverse(o=>{if(o.isMesh)o.castShadow=true});
  /* vapor */
  const steam=new THREE.Group();const sMats=[0,1,2].map(i=>new THREE.ShaderMaterial({vertexShader:steamVS,fragmentShader:steamFS,transparent:true,depthWrite:false,uniforms:{t:{value:0},o:{value:1},seed:{value:i*3.7}}}));
  sMats.forEach((m,i)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(1.3,2.6),m);p.position.set((i-1)*.22,1.25+1.3,(i-1)*.1);steam.add(p)});
  const all=new THREE.Group();all.add(saucer,cup,sp);cup.add(steam);steam.position.y=-.11;scene.add(all);
  const shd=new THREE.Mesh(new THREE.PlaneGeometry(5.2,5.2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowTex()),transparent:true,depthWrite:false}));shd.rotation.x=-Math.PI/2;shd.position.y=-.005;all.add(shd);
  /* textos */
  const caps=[...sec.querySelectorAll('.cap')],bar=sec.querySelector('.prog i'),cue=sec.querySelector('.cue');
  let W=1,Hh=1,live=true,mx=0,my=0,sx=0,sy=0,t0=0,go=false,narrow=false;
  function size(){W=box.clientWidth;Hh=box.clientHeight;narrow=W/Hh<.9;r.setPixelRatio(Math.min(devicePixelRatio,2));r.setSize(W,Hh,false);cam.aspect=W/Hh;cam.updateProjectionMatrix()}
  new ResizeObserver(size).observe(box);size();
  addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1},{passive:true});
  onScreen(sec,v=>{live=v;if(v)requestAnimationFrame(loop)});
  const wait=setInterval(()=>{if(document.body.classList.contains('ready')){clearInterval(wait);go=true;t0=performance.now();box.classList.add('on')}},50);
  const L=(a,b,t)=>a+(b-a)*t,tgt=new THREE.Vector3();
  function frame(t,forceP){
    const e=go?(t-t0)/1000:0,k=calm?1:ease(e/1.9);
    const b=sec.getBoundingClientRect(),p=forceP!=null?forceP:clamp(-b.top/Math.max(1,b.height-innerHeight));
    sx+=(mx-sx)*.05;sy+=(my-sy)*.05;
    /* tramos: 0-.35 orbita, .35-.7 lateral bajo, .7-1 cenital dentro de la taza */
    const a=sm(0,.4,p),c=sm(.62,1,p);
    const theta=.5+a*1.7+c*.9+(1-k)*1.4+sx*.18,phi=L(L(1.08,1.28,a),.035,c)-sy*.06;
    const dist=L(L(narrow?11.5:7.2,narrow?9.4:5.8,a),narrow?3.1:2.05,c)+(1-k)*3;
    tgt.set(0,L(.62,1.24,c),0);
    cam.position.set(tgt.x+dist*Math.sin(phi)*Math.sin(theta),tgt.y+dist*Math.cos(phi),tgt.z+dist*Math.sin(phi)*Math.cos(theta));
    cam.up.set(0,1,0);if(c>.98)cam.up.set(-Math.sin(theta),0,-Math.cos(theta));cam.lookAt(tgt);
    /* encuadre: taza a la derecha (escritorio) o arriba (móvil) al principio */
    const sh=1-sm(.0,.3,p)*(1-c*0)-c;const off=Math.max(0,1-a*1.6)*(1-c);
    if(narrow)cam.setViewOffset(W,Hh,0,Hh*.17*off,W,Hh);else cam.setViewOffset(W,Hh,-W*.2*off,0,W,Hh);
    cam.rotation.z+=0;
    all.position.y=(1-k)*1.2;all.rotation.y=(1-k)*-1.5+(calm?0:e*.05);
    sMats.forEach(m=>{m.uniforms.t.value=e;m.uniforms.o.value=(1-c)*k*sm(.75,1.05,phi)});
    steam.children.forEach(s=>{s.quaternion.copy(cam.quaternion)});
    caps[0].style.setProperty('--o',(1-sm(.1,.22,p)).toFixed(3));
    caps[1].style.setProperty('--o',(sm(.3,.4,p)*(1-sm(.56,.64,p))).toFixed(3));
    caps[2].style.setProperty('--o',sm(.8,.92,p).toFixed(3));
    caps.forEach(x=>x.classList.toggle('off',+x.style.getPropertyValue('--o')<.02));
    if(bar)bar.style.transform=`scaleY(${p})`;if(cue)cue.style.opacity=1-sm(0,.06,p);
    r.render(scene,cam);
  }
  function loop(t){if(!live)return;frame(t);requestAnimationFrame(loop)}
  window.__cup=p=>{go=true;t0=-1e6;frame(performance.now(),p)};
}

/* ---------- carrusel 3D de productos ---------- */
const ITEMS=[
  ['capuccino','Capuccino','Café','2,40 €'],['coppa','Coppa Rosso','Tostadas y focaccias','9,50 €'],['flatwhite','Flat white','Café','2,90 €'],['cookie','Cookies','Vitrina','Del día'],
  ['matcha','Matcha latte','Tés y otros','4,00 €'],['toscana','Toscana','Tostadas y focaccias','10,00 €'],['pumpkin','Pumpkin latte','Temporada','4,50 €'],['tarta','Tarta de queso','Vitrina','Del día'],
  ['latte','Latte','Café','2,80 €'],['avocado','Avocado & huevo','Tostadas y focaccias','10,00 €'],['rolls','Rollos de canela','Vitrina','Del día'],['dirtychai','Dirty chai','Temporada','4,00 €']];
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function loadImg(k){return new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=`img/p/${k}.webp?v=1`})}
function cardCanvas(it,img){
  const W=768,H=960,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  rr(g,0,0,W,H,70);g.fillStyle='#fff';g.fill();
  if(img){g.save();rr(g,26,26,W-52,W-52,48);g.clip();g.drawImage(img,0,0,img.width/8,img.height,26,26,W-52,W-52);g.restore()}
  g.fillStyle='#34368a';g.strokeStyle='rgba(52,54,138,.35)';g.lineWidth=3;rr(g,W-176,52,120,50,25);g.stroke();
  g.font='600 24px Archivo, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('360°',W-116,78);
  g.textAlign='left';g.textBaseline='alphabetic';
  g.globalAlpha=.55;g.font='600 23px Archivo, sans-serif';g.letterSpacing='4px';g.fillText(it[2].toUpperCase(),58,806);g.globalAlpha=1;g.letterSpacing='0px';
  g.font='italic 400 60px Newsreader, serif';g.fillText(it[1],56,872);
  g.font='500 34px Archivo, sans-serif';g.textAlign='right';g.fillText(it[3],W-58,920);
  return c;
}
function backCanvas(){
  const W=768,H=960,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  rr(g,0,0,W,H,70);g.fillStyle='#34368a';g.fill();g.fillStyle='#fff';g.textAlign='center';
  g.font='800 120px Archivo, sans-serif';g.fillText('SHANTI',W/2,H/2-6);g.font='800 120px Archivo, sans-serif';g.fillText('COFFEE',W/2,H/2+118);
  g.globalAlpha=.6;g.font='600 24px Archivo, sans-serif';g.letterSpacing='5px';g.fillText('GIJÓN · LA ARENA',W/2,H-90);return c;
}
function ring(){
  const sec=$('.ring'),box=$('#rc');if(!sec||!box)return;
  let built=false;onScreen(sec,v=>{if(v&&!built){built=true;build()}},'700px');
  async function build(){
    await Promise.all([document.fonts.load('italic 60px Newsreader'),document.fonts.load('600 24px Archivo'),document.fonts.load('800 120px Archivo')]).catch(()=>{});
    const imgs=await Promise.all(ITEMS.map(i=>loadImg(i[0])));
    const r=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
    r.outputColorSpace=THREE.SRGBColorSpace;box.appendChild(r.domElement);r.domElement.setAttribute('aria-hidden','true');
    const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(36,1,.1,80),aniso=r.capabilities.getMaxAnisotropy();
    const tex=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=aniso;t.generateMipmaps=true;return t};
    const N=ITEMS.length,RAD=5.6,CW=2.4,CH=3,group=new THREE.Group();scene.add(group);
    const gp=new THREE.PlaneGeometry(CW,CH),backM=new THREE.MeshBasicMaterial({map:tex(backCanvas()),alphaToCoverage:true,toneMapped:false});
    const cards=ITEMS.map((it,i)=>{
      const fm=new THREE.MeshBasicMaterial({map:tex(cardCanvas(it,imgs[i])),alphaToCoverage:true,toneMapped:false,transparent:false,alphaTest:.02});
      const bm=backM.clone(),a=i/N*Math.PI*2,pivot=new THREE.Group(),front=new THREE.Mesh(gp,fm),back=new THREE.Mesh(gp,bm);
      back.rotation.y=Math.PI;back.position.z=-.002;pivot.add(front,back);
      pivot.position.set(Math.sin(a)*RAD,0,Math.cos(a)*RAD);pivot.rotation.y=a;pivot.userData={i,a,fm,bm,front};group.add(pivot);return pivot;
    });
    /* suelo: reflejo suave de luz */
    const ring=new THREE.Mesh(new THREE.RingGeometry(RAD-.35,RAD+.35,96),new THREE.MeshBasicMaterial({color:0x6c70ff,transparent:true,opacity:.14,side:THREE.DoubleSide}));
    ring.rotation.x=-Math.PI/2;ring.position.y=-CH/2-.3;scene.add(ring);
    const disc=new THREE.Mesh(new THREE.CircleGeometry(RAD+2.4,96),new THREE.MeshBasicMaterial({color:0x4a4dc4,transparent:true,opacity:.2}));disc.rotation.x=-Math.PI/2;disc.position.y=-CH/2-.32;scene.add(disc);
    let W=1,H=1,live=false,rot=0,target=0,off=0,vel=0,drag=null,moved=0,idle=0,prev=0;
    function size(){W=box.clientWidth;H=box.clientHeight;r.setPixelRatio(Math.min(devicePixelRatio,2));r.setSize(W,H);cam.aspect=W/H;
      const narrow=cam.aspect<.9;cam.position.set(0,narrow?2.6:2.3,narrow?RAD+15:RAD+10.8);cam.lookAt(0,narrow?.4:.7,RAD*.45);cam.updateProjectionMatrix()}
    new ResizeObserver(size).observe(box);size();
    const el=r.domElement;
    el.addEventListener('pointerdown',e=>{drag={x:e.clientX,t:performance.now(),x0:e.clientX,y0:e.clientY};vel=0;moved=0;idle=0;el.setPointerCapture(e.pointerId)});
    el.addEventListener('pointermove',e=>{if(!drag)return;const now=performance.now(),d=(e.clientX-drag.x)/W*Math.PI*1.7;off+=d;vel=d/Math.max(8,now-drag.t);moved+=Math.abs(e.clientX-drag.x);drag.x=e.clientX;drag.t=now});
    const ray=new THREE.Raycaster(),m2=new THREE.Vector2();
    function pick(e){const b=el.getBoundingClientRect();m2.set((e.clientX-b.left)/b.width*2-1,-((e.clientY-b.top)/b.height)*2+1);ray.setFromCamera(m2,cam);
      const h=ray.intersectObjects(cards.map(c=>c.userData.front))[0];return h?cards.indexOf(h.object.parent):-1}
    el.addEventListener('pointerup',e=>{if(!drag)return;const click=Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<6;if(performance.now()-drag.t>80)vel=0;drag=null;idle=0;
      if(click){const i=pick(e);if(i>=0&&window.openView)window.openView(ITEMS.map(x=>({k:x[0],n:x[1],d:'',p:x[3]==='Del día'?'':x[3]})),i)}});
    el.addEventListener('pointercancel',()=>{drag=null});
    el.addEventListener('pointermove',e=>{if(drag||e.pointerType!=='mouse')return;el.style.cursor=pick(e)>=0?'pointer':'grab'});
    onScreen(sec,v=>{live=v;if(v){prev=performance.now();loop(prev)}});
    function frame(t){
      const dt=Math.min(50,t-prev||16);prev=t;
      const b=sec.getBoundingClientRect(),p=calm?0:clamp(-b.top/(b.height-innerHeight));
      if(!drag){idle+=dt;off+=vel*dt;vel*=Math.pow(.993,dt);if(idle>1800&&!calm)off+=dt*.00018}
      target=-p*Math.PI*2*.92+off;rot+=(target-rot)*Math.min(1,dt*.006);
      group.rotation.y=rot;
      cards.forEach(c=>{
        const u=c.userData,wa=u.a+rot,face=Math.cos(wa);       /* 1 = de frente a cámara */
        const lit=.42+.58*sm(-.9,.75,face);u.fm.color.setScalar(lit);u.bm.color.setScalar(.4+.5*sm(-.9,.2,-face));
        c.position.y=Math.sin(t*.0009+u.a*2)*.07;c.scale.setScalar(1+.06*sm(.8,1,face));
      });
      r.render(scene,cam);
    }
    function loop(t){if(!live)return;frame(t);requestAnimationFrame(loop)}
    window.__ring=(p)=>{target=0;rot=-p*Math.PI*2*.92;off=0;vel=0;group.rotation.y=rot;cards.forEach(c=>{const u=c.userData,face=Math.cos(u.a+rot);u.fm.color.setScalar(.42+.58*sm(-.9,.75,face));u.bm.color.setScalar(.4+.5*sm(-.9,.2,-face));c.scale.setScalar(1+.06*sm(.8,1,face))});r.render(scene,cam)};
    box.classList.add('on');
  }
}

/* ---------- inclinación 3D en las tarjetas de la carta ---------- */
function tilt(){
  if(calm||!matchMedia('(hover:hover)').matches)return;
  document.addEventListener('pointermove',e=>{
    const b=e.target.closest&&e.target.closest('.prod');
    document.querySelectorAll('.prod.tl').forEach(x=>{if(x!==b){x.classList.remove('tl');x.style.removeProperty('--rx');x.style.removeProperty('--ry')}});
    if(!b)return;const r=b.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    b.classList.add('tl');b.style.setProperty('--ry',(x*12).toFixed(2)+'deg');b.style.setProperty('--rx',(-y*10).toFixed(2)+'deg');
  },{passive:true});
}

if(!hasGL){document.documentElement.classList.add('no3d')}
else{document.documentElement.classList.add('has3d');cupScene();ring();tilt()}
