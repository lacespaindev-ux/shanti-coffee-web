const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)],root=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* loader */
function ready(){document.body.classList.add('ready');
  if(calm)return;
  $$('.col').forEach((col,c)=>{const s=$$('.slide',col);let i=0;
    setTimeout(()=>setInterval(()=>{if(document.hidden)return;s[i].classList.remove('on');i=(i+1)%s.length;s[i].classList.add('on')},5200),c*2600)});
}
if(root.classList.contains('loading')){
  setTimeout(()=>{$('#loader').classList.add('out');sessionStorage.setItem('shanti','1');setTimeout(ready,300);setTimeout(()=>root.classList.remove('loading'),1150)},calm?100:2000);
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
const head=$('header'),hero=$('.hero'),stage=$('.stage'),pars=$$('[data-par]'),say=$('[data-words]'),grow=$('.grow'),vit=$('.vitrina'),trk=$('.track'),lis=$$('.oficio li'),shots=$$('.shot');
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
  if(calm){words.forEach(w=>w.classList.add('lit'));grow.style.setProperty('--k',1);return}
  if(y<vh)stage.style.transform=`translateY(${y*.22}px)`;
  pars.forEach(p=>{const r=p.parentElement.getBoundingClientRect();if(r.bottom>0&&r.top<vh)p.style.transform=`translateY(${(r.top+r.height/2-vh/2)/vh*-7}%)`});
  const s=say.getBoundingClientRect(),k=clamp((vh*.85-s.top)/(s.height+vh*.35));words.forEach((w,i)=>w.classList.toggle('lit',i<k*words.length));
  const g=grow.getBoundingClientRect();grow.style.setProperty('--k',clamp((vh*.4-g.top)/(g.height-vh*.8)).toFixed(3));
  if(dist){const p=clamp(-vit.getBoundingClientRect().top/dist);trk.style.transform=`translate3d(${-p*dist}px,0,0)`;$('.bar i').style.transform=`scaleX(${p})`}
}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',measure);addEventListener('load',measure);measure();
/* apariciones: se observa el contenedor porque un elemento recortado no cuenta como visible */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;(e.target._kids||[]).forEach(k=>k.classList.add('in'));io.unobserve(e.target)}),{rootMargin:'0px 0px -8% 0px'});
$$('.rv,.big').forEach((el,i)=>{const p=el.classList.contains('clip')?el.parentElement:el;(p._kids||(p._kids=[])).push(el);io.observe(p)});
/* carta */
$$('.tabs button').forEach(b=>b.onclick=()=>{$$('.tabs button').forEach(x=>x.setAttribute('aria-selected',x===b));$$('.panel').forEach(p=>p.classList.toggle('on',p.id==='t-'+b.dataset.tab));b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})});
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
