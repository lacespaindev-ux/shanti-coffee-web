const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)],root=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* loader */
function ready(){document.body.classList.add('ready')}
if(root.classList.contains('loading')){
  const t0=performance.now(),D=calm?100:2100;
  const tick=t=>{const k=Math.min(1,(t-t0)/D);$('#pct').textContent=Math.round(k*100);
    if(k<1)return requestAnimationFrame(tick);
    $('#loader').classList.add('out');sessionStorage.setItem('shanti','1');setTimeout(ready,250);setTimeout(()=>root.classList.remove('loading'),950)};
  requestAnimationFrame(tick);
}else requestAnimationFrame(()=>requestAnimationFrame(ready));
/* menú */
const burger=$('#burger'),menu=$('#menu');
function setMenu(o){document.body.classList.toggle('open',o);burger.setAttribute('aria-expanded',o);menu.setAttribute('aria-hidden',!o)}
burger.onclick=()=>setMenu(!document.body.classList.contains('open'));
menu.onclick=e=>{if(e.target===menu||e.target.closest('a'))setMenu(false)};
addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
/* scroll */
const head=$('header'),par=$('[data-par]');let last=0;head.classList.add('onpour');
addEventListener('scroll',()=>{const y=scrollY;const over=y<$('.pour').offsetHeight-60;head.classList.toggle('onpour',over);head.classList.toggle('solid',!over);head.classList.toggle('hide',y>last&&y>400);last=y;
  if(par&&!calm){const r=par.parentElement.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){const k=(r.top+r.height/2-innerHeight/2)/innerHeight;par.style.transform=`translateY(${k*-9}%)`}}},{passive:true});
/* apariciones: se observa el contenedor porque un elemento recortado no cuenta como visible */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;(e.target._kids||[]).forEach(k=>k.classList.add('in'));io.unobserve(e.target)}),{rootMargin:'0px 0px -8% 0px'});
$$('.rv,.draw:not(li .draw)').forEach((el,i)=>{const p=el.classList.contains('clip')||el.classList.contains('draw')?el.parentElement:el;(p._kids||(p._kids=[])).push(el);io.observe(p)});
/* carta */
$$('.tabs button').forEach(b=>b.onclick=()=>{$$('.tabs button').forEach(x=>x.setAttribute('aria-selected',x===b));$$('.panel').forEach(p=>p.classList.toggle('on',p.id==='t-'+b.dataset.tab));b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})});
/* vitrina: arrastrar con ratón */
const tr=$('.track');let sx=null,sl=0;
tr.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;sx=e.clientX;sl=tr.scrollLeft;tr.classList.add('drag')});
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
