import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const $=(s,c=document)=>c.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=t=>1-Math.pow(1-clamp(t),3),sm=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const hasGL=(()=>{try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}})();
if(!hasGL){document.documentElement.classList.add('no3d')}
else{document.documentElement.classList.add('has3d');hero();ring();tilt()}

function rnd(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function onScreen(el,cb,margin='0px'){const io=new IntersectionObserver(es=>cb(es[0].isIntersecting),{rootMargin:margin});io.observe(el)}

/* ---------- granos de café en 3D sobre la portada ---------- */
function beanGeo(){
  const g=new THREE.SphereGeometry(1,48,32),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    let x=p.getX(i),y=p.getY(i)*.68,z=p.getZ(i)*.5;
    if(z>0){const yc=y-.07*Math.sin(x*2.3),d=.12*Math.exp(-yc*yc/.0035)*Math.sqrt(Math.max(0,1-x*x));z-=d}
    p.setXYZ(i,x,y,z)
  }
  g.computeVertexNormals();return g;
}
function hero(){
  const host=$('.hero'),cv=document.createElement('canvas');cv.className='beans';cv.setAttribute('aria-hidden','true');host.insertBefore(cv,$('.htext'));
  const r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'low-power'});
  r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.1;
  const scene=new THREE.Scene(),pm=new THREE.PMREMGenerator(r);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;
  const cam=new THREE.PerspectiveCamera(35,1,.1,60);cam.position.set(0,0,12);
  const key=new THREE.DirectionalLight(0xffecd2,2.4);key.position.set(-4,6,7);scene.add(key);
  const rim=new THREE.DirectionalLight(0x8e94ff,1.4);rim.position.set(6,-2,-3);scene.add(rim);
  const geo=beanGeo(),R=rnd(7),small=innerWidth<820;
  /* fx, fy: posición relativa al encuadre; z: profundidad; s: tamaño */
  const L=small?[[.62,.78,1.5,.55],[-.74,.52,-1,.34],[.86,.3,-2,.3],[.1,.9,-2.5,.28],[-.2,.68,3,.7],[.78,-.1,2.2,.52]]
               :[[.58,.5,2.6,.62],[.82,-.15,1,.5],[.36,-.55,3.2,.78],[.9,.72,-1.2,.34],[.12,.78,-2.2,.3],[-.88,.62,-.4,.36],[.68,-.78,-1.6,.3],[-.62,.9,2.4,.44],[.2,.12,-3,.26]];
  const beans=L.map(([fx,fy,z,s],i)=>{
    const m=new THREE.MeshStandardMaterial({color:new THREE.Color().setHSL(.065+R()*.02,.5,.12+R()*.05),roughness:.42+R()*.15,metalness:0,envMapIntensity:1.15});
    const b=new THREE.Mesh(geo,m);b.scale.setScalar(s);scene.add(b);
    return{b,fx,fy,z,s,d:i*.16,sx:(R()-.5)*.7,sy:(R()-.5)*.7,sz:(R()-.5)*.4,ph:R()*6.28,rot:[R()*6,R()*6,R()*6]};
  });
  let W=1,H=1,hh=1,hw=1,live=false,mx=0,my=0,cx=0,cy=0,t0=0,go=false;
  function size(){W=host.clientWidth;H=host.clientHeight;r.setPixelRatio(Math.min(devicePixelRatio,small?1.5:1.75));r.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();hh=Math.tan(THREE.MathUtils.degToRad(17.5))*12;hw=hh*cam.aspect}
  new ResizeObserver(size).observe(host);size();
  addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1},{passive:true});
  onScreen(host,v=>{live=v;if(v)tick(performance.now())});
  const wait=setInterval(()=>{if(document.body.classList.contains('ready')){clearInterval(wait);go=true;t0=performance.now()+250;cv.classList.add('on')}},60);
  let prev=0;
  function frame(t){
    const dt=Math.min(.05,(t-prev)/1000||.016);prev=t;const e=(t-t0)/1000,sy=scrollY,unit=2*hh/H;
    cx+=(mx*.55-cx)*.05;cy+=(-my*.35-cy)*.05;cam.position.x=cx;cam.position.y=cy;cam.lookAt(0,0,0);
    beans.forEach(o=>{
      const k=calm?1:ease((e-o.d)/2.1),depth=(o.z+3.5)/7;
      o.b.visible=go&&k>0;
      o.b.position.set(o.fx*hw+Math.sin(e*.5+o.ph)*.12,o.fy*hh+(1-k)*7+Math.cos(e*.45+o.ph)*.1+sy*unit*(.25+depth*.7),o.z);
      if(!calm){o.rot[0]+=o.sx*dt;o.rot[1]+=o.sy*dt;o.rot[2]+=o.sz*dt}
      o.b.rotation.set(o.rot[0]+sy*.0016*(1+depth),o.rot[1]+(1-k)*3,o.rot[2]);
    });
    r.render(scene,cam);
  }
  function tick(t){if(!live)return;frame(t);if(!calm)requestAnimationFrame(tick);else setTimeout(()=>frame(performance.now()+3000),400)}
  window.__beans=frame;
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
