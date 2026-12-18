/* contacto: pon aquí el WhatsApp (solo números, con prefijo 34) y la página de Facebook */
const CONTACTO={whatsapp:'34611629675',facebook:''};
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)],root=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* loader */
function ready(){document.body.classList.add('ready')}
if(root.classList.contains('loading')){
  const t0=performance.now(),need3d=root.classList.contains('gl')&&!calm;let ok=!need3d,opened=false;
  const open=()=>{if(!ok||opened)return;opened=true;window.__lt&&__lt(100);
    const wait=()=>{if((window.__lshown||100)<99.5)return setTimeout(wait,60);
      setTimeout(()=>{$('#loader').classList.add('out');setTimeout(ready,300);setTimeout(()=>{root.classList.remove('loading');clearInterval(window.__lsp)},1150)},Math.max(150,1400-(performance.now()-t0)))};wait()};
  addEventListener('cupready',()=>{ok=true;open()});
  if(!need3d)addEventListener('load',open);
  setTimeout(()=>{ok=true;open()},12000);
}else requestAnimationFrame(()=>requestAnimationFrame(ready));
/* scroll suave */
const lenis=(!calm&&window.Lenis)?new Lenis({autoRaf:true,lerp:.085,anchors:true}):null;
/* menú */
const burger=$('#burger'),menu=$('#menu');
function setMenu(o){document.body.classList.toggle('open',o);burger.setAttribute('aria-expanded',o);if(lenis)o?lenis.stop():lenis.start();menu.setAttribute('aria-hidden',!o)}
burger.onclick=()=>setMenu(!document.body.classList.contains('open'));
menu.onclick=e=>{if(e.target===menu||e.target.closest('a'))setMenu(false)};
addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
/* scroll */
const head=$('header'),hero=$('.hero3'),pars=$$('[data-par]'),say=$('[data-words]'),grow=$('.grow'),vit=$('.vitrina'),trk=$('.track'),lis=$$('.oficio li'),shots=$$('.shot');
say.setAttribute('aria-label',say.textContent);
say.innerHTML=say.textContent.split(' ').map(w=>`<span aria-hidden="true">${w}</span>`).join(' ');
const words=$$('span',say),clamp=x=>Math.max(0,Math.min(1,x));
let last=0,dist=0;head.classList.add('onpour');
function measure(){
  if(!calm&&innerWidth>820){vit.classList.add('pinned');dist=Math.max(0,trk.scrollWidth-innerWidth);vit.style.setProperty('--h',dist+innerHeight+'px')}
  else{vit.classList.remove('pinned');trk.style.transform='';dist=0}
  onScroll();
}
function onScroll(){
  const y=scrollY,vh=innerHeight;
  const over=y<hero.offsetHeight-80;head.classList.toggle('onpour',over);head.classList.toggle('solid',!over);head.classList.toggle('hide',y>last+2&&y>hero.offsetHeight);last=y;
  let on=0;lis.forEach((li,i)=>{if(li.getBoundingClientRect().top<vh*.5)on=i});shots.forEach((s,i)=>s.classList.toggle('on',i<=on));
  if(calm){words.forEach(w=>w.classList.add('lit'));return}
  pars.forEach(p=>{const r=p.parentElement.getBoundingClientRect();if(r.bottom>0&&r.top<vh)p.style.transform=`translateY(${(r.top+r.height/2-vh/2)/vh*-7}%)`});
  const s=say.getBoundingClientRect(),k=clamp((vh*.85-s.top)/(s.height+vh*.35));words.forEach((w,i)=>w.classList.toggle('lit',i<k*words.length));
  if(dist){const p=clamp(-vit.getBoundingClientRect().top/dist);trk.style.transform=`translate3d(${-p*dist}px,0,0)`;$('.bar i').style.transform=`scaleX(${p})`}
}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',measure);addEventListener('load',measure);measure();
/* apariciones: se observa el contenedor porque un elemento recortado no cuenta como visible */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;(e.target._kids||[]).forEach(k=>k.classList.add('in'));io.unobserve(e.target)}),{rootMargin:'0px 0px -8% 0px'});
$$('.rv,.big').forEach((el,i)=>{const p=el.classList.contains('clip')?el.parentElement:el;(p._kids||(p._kids=[])).push(el);io.observe(p)});
/* carta */
$$('.tabs button').forEach(b=>b.onclick=()=>{$$('.tabs button').forEach(x=>x.setAttribute('aria-selected',x===b));$$('.panel').forEach(p=>p.classList.toggle('on',p.id==='t-'+b.dataset.tab));lenis&&lenis.resize();b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})});
/* vitrina: arrastrar con ratón */
const tr=$('.track');let sx=null,sl=0;
tr.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||dist)return;sx=e.clientX;sl=tr.scrollLeft;tr.classList.add('drag')});
addEventListener('pointermove',e=>{if(sx!==null)tr.scrollLeft=sl-(e.clientX-sx)});
addEventListener('pointerup',()=>{sx=null;tr.classList.remove('drag')});
/* reseñas */
const dlg=$('#rv');
$$('.ticket').forEach(t=>t.onclick=()=>{$('blockquote',dlg).textContent=t.dataset.x;$('.who',dlg).textContent=t.dataset.n+' · '+t.dataset.w.toLowerCase()+' · Google';dlg.showModal()});
dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('.x'))dlg.close()});
/* abierto / cerrado, hora de Madrid */
(function(){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',weekday:'short',hour:'2-digit',minute:'2-digit',month:'2-digit',day:'2-digit',hour12:false}).formatToParts(new Date()).map(x=>[x.type,x.value]));
  const d=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),m=+p.hour*60+ +p.minute,xmas=(dd,mm)=>mm==='12'&&dd==='25';
  const openAt=x=>x===0||x===6?600:540;
  const st=$('#estado'),h=$('#hasta'),b=st.parentElement,hoyX=xmas(p.day,p.month);
  if(!hoyX&&m>=openAt(d)&&m<960){b.classList.add('open');st.textContent='Abierto';h.textContent='Hasta las 16:00'}
  else{b.classList.add('closed');st.textContent='Cerrado';
    if(!hoyX&&m<openAt(d))h.textContent='Abre hoy a las '+openAt(d)/60+':00';
    else{const tmXmas=p.month==='12'&&p.day==='24';const n=(d+(tmXmas?2:1))%7;h.textContent=(tmXmas?'Abre el día 26 a las ':'Abre mañana a las ')+openAt(n)/60+':00'}}
  $$('dl div').forEach(x=>{if(x.dataset.d.split(' ').includes(String(d)))x.classList.add('hoy')});
})();

/* producto en 360: tira de 8 vistas */
const cache={},N=8;
const sheet=k=>cache[k]||(cache[k]=new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=`img/p/${k}.webp?v=1`}));
function draw(cv,img,pos){
  const g=cv.getContext('2d'),f=Math.floor(pos),t=pos-f,w=img.width/N,a=((f%N)+N)%N,b=(a+1)%N;
  const m=Math.max(0,Math.min(1,(t-.3)/.4)),e=m*m*(3-2*m);
  g.globalAlpha=1;g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.drawImage(img,a*w,0,w,img.height,0,0,cv.width,cv.height);
  if(e>0){g.globalAlpha=e;g.drawImage(img,b*w,0,w,img.height,0,0,cv.width,cv.height);g.globalAlpha=1}
}
/* tarjetas: se cargan al acercarse y dan una vuelta al verlas o pasar el ratón */
function spinOnce(btn){const cv=$('canvas',btn);if(btn._busy||calm)return;btn._busy=1;
  sheet(btn.dataset.k).then(img=>{const t0=performance.now(),D=3200;const step=t=>{const k=Math.min(1,(t-t0)/D);draw(cv,img,N*(k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2));if(k<1)requestAnimationFrame(step);else btn._busy=0};requestAnimationFrame(step)})}
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const b=e.target;seen.unobserve(b);sheet(b.dataset.k).then(img=>{draw($('canvas',b),img,0);setTimeout(()=>spinOnce(b),250+Math.random()*500)})}),{rootMargin:'120px'});
$$('.prod').forEach(b=>{seen.observe(b);b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')spinOnce(b)});b.onclick=()=>openView($$('.prod',b.closest('.grid')).map(info),$$('.prod',b.closest('.grid')).indexOf(b))});
const info=b=>({k:b.dataset.k,n:$('b',b).textContent,d:b.dataset.d,p:$('.pr',b).textContent});
/* visor */
const v=$('#v360'),turn=$('.turn',v),vc=$('canvas',v);let list=[],idx=0,pos=0,vel=0,img=null,raf=0,drag=null,idle=0,prevT=0;
function loop(t){const dt=Math.min(50,t-prevT||16);prevT=t;
  if(drag===null){idle+=dt;pos+=vel*dt;vel*=Math.pow(.994,dt);if(idle>900&&!calm)pos+=dt*.0016}
  if(img)draw(vc,img,((pos%N)+N)%N);raf=requestAnimationFrame(loop)}
function show(i){idx=(i+list.length)%list.length;const x=list[idx];$('h3',v).textContent=x.n;$('p',v).textContent=x.d||'';$('.meta b',v).textContent=x.p||'';
  $$('.nav',v).forEach(n=>n.style.visibility=list.length>1?'visible':'hidden');
  img=null;vc.getContext('2d').clearRect(0,0,600,600);pos=0;vel=0;idle=600;sheet(x.k).then(m=>{if(list[idx].k===x.k)img=m})}
function openView(l,i){list=l;v.showModal();lenis&&lenis.stop();show(i);cancelAnimationFrame(raf);prevT=0;raf=requestAnimationFrame(loop)}
v.addEventListener('close',()=>{cancelAnimationFrame(raf);lenis&&lenis.start()});
v.addEventListener('click',e=>{if(e.target===v||e.target.closest('.x'))v.close()});
$('.prev',v).onclick=()=>show(idx-1);$('.next',v).onclick=()=>show(idx+1);
v.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){pos-=1;idle=0}if(e.key==='ArrowRight'){pos+=1;idle=0}});
turn.addEventListener('pointerdown',e=>{drag={x:e.clientX,t:performance.now()};vel=0;idle=0;turn.setPointerCapture(e.pointerId)});
turn.addEventListener('pointermove',e=>{if(!drag)return;const now=performance.now(),d=(e.clientX-drag.x)/turn.clientWidth*N*1.2;pos+=d;vel=d/Math.max(8,now-drag.t);drag={x:e.clientX,t:now}});
const up=()=>{if(!drag)return;if(performance.now()-drag.t>80)vel=0;drag=null;idle=0};
turn.addEventListener('pointerup',up);turn.addEventListener('pointercancel',up);
$$('.has360').forEach(f=>f.addEventListener('click',()=>{const l=$$('.has360').map(x=>({k:x.dataset.k,n:x.dataset.n}));openView(l,$$('.has360').indexOf(f))}));

/* WhatsApp flotante y redes */
(function(){const t=encodeURIComponent('¡Hola Shanti! Os escribo desde la web.');
  if(CONTACTO.whatsapp)$$('[data-wa]').forEach(a=>{a.href=`https://wa.me/${CONTACTO.whatsapp}?text=${t}`;a.target='_blank';a.rel='noopener'});
  if(CONTACTO.facebook)$$('[data-fb]').forEach(a=>a.href=CONTACTO.facebook);
  const fab=$('.fab');const f=()=>fab.classList.toggle('on',scrollY>innerHeight*.45);addEventListener('scroll',f,{passive:true});f();})();
