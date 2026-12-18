import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const $=(s,c=document)=>c.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=t=>1-Math.pow(1-clamp(t),3),sm=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const hasGL=(()=>{try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}})();

function rnd(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function onScreen(el,cb,margin='0px'){const io=new IntersectionObserver(es=>cb(es[0].isIntersecting),{rootMargin:margin});io.observe(el)}

/* ---------- portada: capuccino en 3D ---------- */
const steamVS=`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const steamFS=`uniform float t;uniform float o;uniform float seed;varying vec2 vUv;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<3;i++){v+=a*n(p);p*=2.03;a*=.5;}return v;}
void main(){vec2 uv=vUv;float y=uv.y;vec2 q=vec2(uv.x*2.2+seed,y*2.6-t*.32);
float w=fbm(q+vec2(fbm(q*1.3+t*.1)*1.4,0.));float x=uv.x-.5+(w-.5)*.55*y;
float band=smoothstep(.22,.0,abs(x))*smoothstep(.12,.42,y)*smoothstep(1.,.55,y);
float a=band*smoothstep(.35,.9,fbm(q*1.1+vec2(0.,-t*.25)))*o;gl_FragColor=vec4(vec3(1.),a*.32);}`;

/* cucharilla de café: cuenco cóncavo, cuello fino y mango que se ensancha y se curva */
function spoonGeo(){
  const NU=160,NV=28,x0=-.17,x1=.95,xc=-.01,a=.16,b=.105;
  const ss=(e0,e1,x)=>{const t=clamp((x-e0)/(e1-e0));return t*t*(3-2*t)};
  const smax=(p,q,k)=>{const h=clamp(.5+.5*(p-q)/k);return q+(p-q)*h+k*h*(1-h)};
  const W=x=>{const bw=b*Math.sqrt(Math.max(0,1-((x-xc)/a)**2));let hw=x<.05?0:(.017+(.052-.017)*ss(.3,.84,x))*ss(.05,.12,x);
    if(x>.885)hw*=Math.sqrt(Math.max(0,1-((x-.885)/.065)**2));return x<.05?bw:smax(bw,hw,.012)};
  const Z=(x,y)=>{const r2=((x-xc)/a)**2+(y/b)**2;let z=r2<1?-.042*(1-r2)*(1-.25*r2):0;z+=.15*Math.pow(ss(.12,.95,x),1.4)-.012*ss(.05,.2,x)*(1-ss(.2,.4,x));return z};
  const T=x=>.011+.006*ss(.1,.5,x);
  const pos=[],idx=[],row=NV+1;
  for(const side of [1,-1])for(let i=0;i<=NU;i++){const u=i/NU,x=x0+(x1-x0)*(.5-.5*Math.cos(Math.PI*u)),w=W(x);
    for(let j=0;j<=NV;j++){const v=-1+2*j/NV,y=v*w;pos.push(x,y,Z(x,y)+side*T(x)/2*(1-.6*v*v*v*v*0))}}
  const off=(NU+1)*row;
  for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const p=i*row+j;idx.push(p,p+row,p+1,p+1,p+row,p+row+1);const q=off+p;idx.push(q,q+1,q+row,q+1,q+row+1,q+row)}
  for(let i=0;i<NU;i++)for(const j of [0,NV]){const a1=i*row+j,a2=(i+1)*row+j,b1=off+a1,b2=off+a2;if(j===0)idx.push(a1,b1,a2,a2,b1,b2);else idx.push(a1,a2,b1,a2,b2,b1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  g.rotateX(-Math.PI/2);return g;
}
function cupScene(){
  const sec=$('.hero3'),box=$('#cup3');if(!sec||!box)return;
  const r=new THREE.WebGLRenderer({antialias:devicePixelRatio<2,alpha:true,powerPreference:'high-performance'});
  r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;let DPR=Math.min(devicePixelRatio,1.5);
  box.appendChild(r.domElement);
  const scene=new THREE.Scene(),pm=new THREE.PMREMGenerator(r);scene.environment=pm.fromScene(new RoomEnvironment(),.03).texture;
  const cam=new THREE.PerspectiveCamera(30,1,.05,100),aniso=r.capabilities.getMaxAnisotropy();
  const TL=new THREE.TextureLoader(),T=(u,rep)=>{const t=TL.load('img/3d/'+u+'?v=1',()=>{loaded++;window.__lt&&__lt(50+loaded*9);if(loaded===4)start()});t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=aniso;if(rep){t.wrapS=THREE.RepeatWrapping;t.repeat.set(rep,1)}return t};
  const key=new THREE.DirectionalLight(0xfff1de,2.6);key.position.set(-3.5,6,4);scene.add(key);
  const rim=new THREE.DirectionalLight(0xb4b8ff,1.3);rim.position.set(4,2.5,-5);scene.add(rim);
  const fill=new THREE.DirectionalLight(0xffd9b0,.5);fill.position.set(3,1,5);scene.add(fill);
  /* perfil de la taza */
  const H=1.25,ro=y=>{const t=clamp((y-.08)/(H-.08));return .5+.46*(1-Math.pow(1-t,2.1))},th=.045,P=[];
  P.push(new THREE.Vector2(0,0),new THREE.Vector2(.36,0),new THREE.Vector2(.41,.01),new THREE.Vector2(.43,.04),new THREE.Vector2(.43,.07),new THREE.Vector2(.47,.08));
  for(let i=1;i<=40;i++){const y=.08+(H-.08)*i/40;P.push(new THREE.Vector2(ro(y),y))}
  const rt=ro(H);for(let i=1;i<10;i++){const a=i/10*Math.PI;P.push(new THREE.Vector2(rt-th/2+Math.cos(a)*th/2,H+Math.sin(a)*th/2))}
  for(let i=40;i>=0;i--){const y=.16+(H-.16)*i/40;P.push(new THREE.Vector2(ro(y)-th,y))}
  P.push(new THREE.Vector2(.25,.155),new THREE.Vector2(0,.15));
  const ceram=new THREE.MeshStandardMaterial({map:T('ceramica.webp',2),roughness:.34,envMapIntensity:1});
  const cupM=new THREE.Mesh(new THREE.LatheGeometry(P,96),ceram);
  /* asa */
  const hc=new THREE.CatmullRomCurve3([[.9,1.06],[1.22,1.08],[1.38,.88],[1.3,.6],[1.06,.42],[.72,.36]].map(([x,y])=>new THREE.Vector3(x,y,0)));
  const handle=new THREE.Mesh(new THREE.TubeGeometry(hc,64,.072,14),ceram);handle.scale.z=1.45;
  /* café */
  const cy=1.13,coffee=new THREE.Mesh(new THREE.CircleGeometry(ro(cy)-th+.004,96),new THREE.MeshStandardMaterial({map:T('latte-shanti.webp'),roughness:.6,envMapIntensity:.3,transparent:true}));
  coffee.rotation.x=-Math.PI/2;coffee.position.y=cy;coffee.rotation.z=.5+Math.PI;
  const cup=new THREE.Group();cup.add(cupM,handle,coffee);handle.rotation.y=-.75;handle.position.set(0,0,0);
  /* plato */
  const S=[[0,0],[.62,0],[.66,.015],[.68,.05],[.72,.06],[1.0,.09],[1.4,.17],[1.6,.24],[1.66,.27],[1.67,.3],[1.64,.315],[1.58,.3],[1.36,.23],[.98,.15],[.72,.115],[.6,.11],[0,.11]].map(([x,y])=>new THREE.Vector2(x,y));
  const gm=T('esmalte.webp');gm.wrapS=THREE.RepeatWrapping;gm.repeat.set(3,1);
  const saucer=new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(S).getPoints(90),96),new THREE.MeshStandardMaterial({map:gm,roughness:.2,metalness:0,envMapIntensity:.55}));
  cup.position.y=.11;
  /* cucharilla */
  const steel=new THREE.MeshStandardMaterial({color:0xe4e6ee,metalness:1,roughness:.13,envMapIntensity:1.4,side:THREE.DoubleSide});
  const sp=new THREE.Mesh(spoonGeo(),steel);sp.scale.setScalar(1.75);
  { const ang=-.12,R0=1.1,px=Math.sin(ang)*R0,pz=Math.cos(ang)*R0,dx=-Math.cos(ang-.1),dz=Math.sin(ang-.1);
    sp.position.set(px,.262,pz);sp.rotation.order='YXZ';sp.rotation.set(0,-Math.atan2(dz,dx),.05);window.__sp=sp }
  /* vapor */
  const steam=new THREE.Group();const sMats=[0,1].map(i=>new THREE.ShaderMaterial({vertexShader:steamVS,fragmentShader:steamFS,transparent:true,depthWrite:false,uniforms:{t:{value:0},o:{value:1},seed:{value:i*3.7}}}));
  sMats.forEach((m,i)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(1.3,2.6),m);p.position.set((i-.5)*.26,1.25+1.3,(i-.5)*.1);steam.add(p)});
  const all=new THREE.Group();all.add(saucer,cup,sp);cup.add(steam);steam.position.y=-.11;scene.add(all);
  const shd=new THREE.Mesh(new THREE.PlaneGeometry(5.2,5.2),new THREE.MeshBasicMaterial({map:T('sombra.webp'),transparent:true,depthWrite:false}));shd.rotation.x=-Math.PI/2;shd.position.y=-.005;all.add(shd);
  const csh=new THREE.Mesh(new THREE.PlaneGeometry(1.55,1.55),new THREE.MeshBasicMaterial({map:shd.material.map,transparent:true,depthWrite:false,opacity:.8}));csh.rotation.x=-Math.PI/2;csh.position.set(.08,.116,-.05);all.add(csh);
  /* textos */
  const caps=[...sec.querySelectorAll('.cap')],bar=sec.querySelector('.prog i'),cue=sec.querySelector('.cue');
  const first=false;window.__lt&&__lt(45);let loaded=0,W=1,Hh=1,live=false,mx=0,my=0,sx=0,sy=0,t0=0,go=false,narrow=false;
  function size(){W=box.clientWidth;Hh=box.clientHeight;narrow=W/Hh<.9;r.setPixelRatio(DPR);r.setSize(W,Hh,false);cam.aspect=W/Hh;cam.updateProjectionMatrix()}
  new ResizeObserver(size).observe(box);size();
  addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1},{passive:true});
  let ok=false,vis=true;onScreen(sec,v=>{vis=v;live=v&&ok;if(live)requestAnimationFrame(loop)});
  function start(){(r.compileAsync?r.compileAsync(scene,cam):Promise.resolve(r.compile(scene,cam))).catch(()=>{}).then(()=>{frame(performance.now());dispatchEvent(new Event('cupready'));go0()})}
  function go0(){ok=true;live=vis;const wait=setInterval(()=>{if(document.body.classList.contains('ready')){clearInterval(wait);go=true;t0=performance.now();box.classList.add('on')}},50);if(live)requestAnimationFrame(loop)}
  const L=(a,b,t)=>a+(b-a)*t,tgt=new THREE.Vector3();
  let spin0=-1,armed=true,sent=false;const SPIN=2200,D=4.2,io3=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
  function frame(t,forceP){
    const e=go?(t-t0)/1000:0,k=calm||first?1:ease(e/1.9);
    const b=sec.getBoundingClientRect(),p=forceP!=null?forceP:clamp(-b.top/Math.max(1,b.height));
    /* al empezar a bajar: una vuelta completa, sola */
    const intro=first&&e<D;if(first&&e>=D&&!sent){sent=true;dispatchEvent(new Event('cupdone'))}
    if(p>.01&&armed&&go&&!calm&&!intro){armed=false;spin0=t}
    if(p<.002&&spin0>=0&&t-spin0>SPIN){armed=true;spin0=-1}
    const sp=spin0>=0?Math.PI*2*(1-Math.pow(1-clamp((t-spin0)/SPIN),3)*(1)) :0;
    const spinA=spin0>=0?Math.PI*2*(function(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2})(clamp((t-spin0)/SPIN)):0;
    sx+=(mx-sx)*.05;sy+=(my-sy)*.05;
    /* entrada: vista cenital del café con el nombre, la taza gira y la cámara se aleja hasta la portada */
    const u=first?clamp(e/D):1,bb=io3(sm(.3,1,u)),bu=sm(0,.4,bb);
    let theta=.5+(1-k)*1.4+sx*.18*bb,phi=L(L(.05,1.08,bb),.6,p)-sy*.06*bb;
    const top=narrow?5.6:2.55,far=(narrow?11.5:7.2)-p*1.2+(1-k)*3,dist=top*Math.pow(far/top,bb);
    tgt.set(0,L(1.24,.62,bb)+p*.3,0);
    cam.position.set(tgt.x+dist*Math.sin(phi)*Math.sin(theta),tgt.y+dist*Math.cos(phi),tgt.z+dist*Math.sin(phi)*Math.cos(theta));
    cam.up.set(-Math.sin(.5)*(1-bu),bu,-Math.cos(.5)*(1-bu)).normalize();cam.lookAt(tgt);
    if(narrow)cam.setViewOffset(W,Hh,0,(Hh*.17-Hh*.25*p)*bb,W,Hh);else cam.setViewOffset(W,Hh,-W*.2*bb,-Hh*.2*p,W,Hh);
    const introSpin=first?Math.PI*2*io3(sm(.22,1,u)):0,idle=calm?0:(first?Math.max(0,e-D):e)*.12;
    all.position.y=(1-k)*1.2;all.rotation.y=(1-k)*-1.5+introSpin+idle+spinA;
    sMats.forEach(m=>{m.uniforms.t.value=e;m.uniforms.o.value=k*(1-p*.6)*sm(.45,1,phi)});
    steam.children.forEach(s=>{s.quaternion.copy(cam.quaternion)});
    caps[0].style.setProperty('--o',(1-sm(.05,.45,p)).toFixed(3));
    if(cue)cue.style.opacity=1-sm(0,.1,p);
    r.render(scene,cam);
  }
  let fc=0,acc=0,lt=0;function loop(t){if(!live)return;frame(t);if(lt&&DPR>1){acc+=t-lt;if(++fc===40){if(acc/40>22){DPR=1;size()}fc=0;acc=0}}lt=t;requestAnimationFrame(loop)}
  window.__cup=p=>{go=true;t0=-1e6;frame(performance.now(),p)};
  window.__sprite=a=>{live=false;cam.clearViewOffset();const th=.5,ph=1.02,d=9.5;tgt.set(0,.58,0);cam.position.set(d*Math.sin(ph)*Math.sin(th),tgt.y+d*Math.cos(ph),d*Math.sin(ph)*Math.cos(th));cam.up.set(0,1,0);cam.lookAt(tgt);
    all.position.y=0;all.rotation.y=a;shd.visible=false;sMats.forEach(m=>m.uniforms.o.value=0);r.render(scene,cam);return r.domElement.toDataURL('image/png')};
  window.__cam=(th,ph,d,tx,ty,tz,ar)=>{live=false;cam.clearViewOffset();tgt.set(tx,ty,tz);cam.position.set(tx+d*Math.sin(ph)*Math.sin(th),ty+d*Math.cos(ph),tz+d*Math.sin(ph)*Math.cos(th));cam.up.set(0,1,0);cam.lookAt(tgt);all.position.y=0;all.rotation.y=ar||0;shd.visible=true;r.render(scene,cam);return r.domElement.toDataURL('image/jpeg',.9)};
  window.__intro=sec=>{live=false;const n=performance.now();t0=n-sec*1000;frame(n,0)};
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
    const r=new THREE.WebGLRenderer({antialias:devicePixelRatio<2,alpha:true,powerPreference:'high-performance'});
    r.outputColorSpace=THREE.SRGBColorSpace;box.appendChild(r.domElement);r.domElement.setAttribute('aria-hidden','true');
    const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(36,1,.1,80),aniso=r.capabilities.getMaxAnisotropy();
    const tex=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=aniso;t.generateMipmaps=true;return t};
    const N=ITEMS.length,RAD=5.6,CW=2.4,CH=3,group=new THREE.Group();scene.add(group);
    const gp=new THREE.PlaneGeometry(CW,CH),backM=new THREE.MeshBasicMaterial({map:tex(backCanvas()),alphaToCoverage:true,toneMapped:false});
    const cvs=[];for(let i=0;i<ITEMS.length;i++){cvs.push(cardCanvas(ITEMS[i],imgs[i]));await new Promise(requestAnimationFrame)}
    const cards=ITEMS.map((it,i)=>{
      const fm=new THREE.MeshBasicMaterial({map:tex(cvs[i]),alphaToCoverage:true,toneMapped:false,transparent:false,alphaTest:.02});
      const bm=backM.clone(),a=i/N*Math.PI*2,pivot=new THREE.Group(),front=new THREE.Mesh(gp,fm),back=new THREE.Mesh(gp,bm);
      back.rotation.y=Math.PI;back.position.z=-.002;pivot.add(front,back);
      pivot.position.set(Math.sin(a)*RAD,0,Math.cos(a)*RAD);pivot.rotation.y=a;pivot.userData={i,a,fm,bm,front};group.add(pivot);return pivot;
    });
    /* suelo: reflejo suave de luz */
    const ring=new THREE.Mesh(new THREE.RingGeometry(RAD-.35,RAD+.35,96),new THREE.MeshBasicMaterial({color:0x6c70ff,transparent:true,opacity:.14,side:THREE.DoubleSide}));
    ring.rotation.x=-Math.PI/2;ring.position.y=-CH/2-.3;scene.add(ring);
    const disc=new THREE.Mesh(new THREE.CircleGeometry(RAD+2.4,96),new THREE.MeshBasicMaterial({color:0x4a4dc4,transparent:true,opacity:.2}));disc.rotation.x=-Math.PI/2;disc.position.y=-CH/2-.32;scene.add(disc);
    let W=1,H=1,live=false,rot=0,target=0,off=0,vel=0,drag=null,moved=0,idle=0,prev=0;
    function size(){W=box.clientWidth;H=box.clientHeight;r.setPixelRatio(Math.min(devicePixelRatio,1.5));r.setSize(W,H);cam.aspect=W/H;
      const narrow=cam.aspect<.9;cam.position.set(0,narrow?2.6:2.3,narrow?RAD+15:RAD+10.8);cam.lookAt(0,narrow?.4:.7,RAD*.45);cam.updateProjectionMatrix()}
    new ResizeObserver(size).observe(box);size();
    const el=r.domElement;
    el.addEventListener('pointerdown',e=>{drag={x:e.clientX,t:performance.now(),x0:e.clientX,y0:e.clientY};vel=0;moved=0;idle=0;el.setPointerCapture(e.pointerId)});
    el.addEventListener('pointermove',e=>{if(!drag)return;if(!drag.h){const ax=Math.abs(e.clientX-drag.x0),ay=Math.abs(e.clientY-drag.y0);if(ay>ax&&ay>6){drag=null;return}if(ax<6)return;drag.h=1}const now=performance.now(),d=(e.clientX-drag.x)/W*Math.PI*1.7;off+=d;vel=d/Math.max(8,now-drag.t);moved+=Math.abs(e.clientX-drag.x);drag.x=e.clientX;drag.t=now});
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
      if(!drag){idle+=dt;off+=vel*dt;vel*=Math.pow(.993,dt);if(idle>1800&&!calm)off+=dt*.00012}
      target=off;rot+=(target-rot)*Math.min(1,dt*.006);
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

if(!hasGL){document.documentElement.classList.add('no3d');dispatchEvent(new Event('cupready'))}
else{document.documentElement.classList.add('has3d');cupScene();ring();tilt()}
