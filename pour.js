/* Café sirviéndose: una foto fija, y el chorro, las ondas y el vapor animados en WebGL */
(function(){
const box=document.querySelector('.pour'),cv=box.querySelector('canvas'),hero=box.parentElement;
const gl=cv.getContext('webgl2',{antialias:false,alpha:false});
if(!gl||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0,1);}`;
const FS=`#version 300 es
precision highp float;
uniform sampler2D uImg,uClean,uMask;uniform vec2 uRes;uniform vec4 uRect;uniform float uT,uS;out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){return .55*n(p)+.3*n(p*2.03)+.15*n(p*4.01);}
void main(){
  vec2 fc=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  vec2 uv=(fc-uRect.xy)/uRect.zw;
  vec2 px=uv*vec2(756,1344);
  /* superficie del café: ondas desde donde cae la leche y un giro muy lento */
  vec2 c=vec2(376,1052),e=(px-vec2(371,1049))/vec2(122,37);
  float in_=1.-smoothstep(.72,1.,length(e));
  vec2 d=(px-c)*vec2(1,3.2);float r=length(d);
  float live=smoothstep(.9,1.25,uS);
  vec2 off=normalize(d+.001)*sin(r*.19-uT*7.)*2.6*exp(-r/70.)*live;
  float a=sin(uT*.55)*.09*live*exp(-r/120.);
  vec2 rot=mat2(cos(a),-sin(a),sin(a),cos(a))*d;
  off+=(rot-d)/vec2(1,3.2);
  vec2 suv=(px+off*in_)/vec2(756,1344);
  vec3 col=texture(uClean,clamp(suv,.002,.998)).rgb;
  /* fuera de la foto: se funde con la pared y la mesa de la propia imagen */
  float v=clamp(uv.y,.002,.998);
  vec3 side=vec3(0);for(int i=0;i<9;i++)side+=textureLod(uClean,vec2(.012+float(i)*.006,v),2.).rgb;side/=9.;
  float inside=smoothstep(0.,.3,uv.x);
  col=mix(side,col,inside);
  if(uv.x>1.)col=texture(uClean,vec2(.998,v)).rgb;
  /* chorro: cae la primera vez y después fluye */
  float front=mix(850.,1062.,clamp(uS,0.,1.));
  float flow=fbm(vec2(px.x*.05,px.y*.045-uT*9.));
  float wob=(sin(px.y*.11-uT*13.)*1.1+(flow-.5)*2.4)*smoothstep(862.,930.,px.y);
  vec2 muv=(px+vec2(wob,0))/vec2(756,1344);
  float m=texture(uMask,muv).r*(1.-smoothstep(front-6.,front+2.,px.y))*step(0.,uS);
  vec3 milk=texture(uImg,muv).rgb+(fbm(vec2(px.x*.18,px.y*.06-uT*15.))-.5)*.16;
  col=mix(col,milk,m);
  /* vapor */
  vec2 q=(px-vec2(372,1010))/vec2(105,-250);
  if(q.y>0.&&q.y<1.){
    float s=fbm(vec2(q.x*3.2+sin(q.y*5.-uT*.8)*.5,q.y*4.-uT*.55));
    float k=smoothstep(.46,.86,s)*smoothstep(0.,.12,q.y)*(1.-smoothstep(.45,1.,q.y))*exp(-q.x*q.x*2.6);
    col=mix(col,vec3(.93,.93,.97),k*.3);
  }
  o=vec4(col,1);
}`;
function sh(t,s){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(x);return x}
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const U=n=>gl.getUniformLocation(pr,n),uRes=U('uRes'),uRect=U('uRect'),uT=U('uT'),uS=U('uS');
const load=src=>new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=src});
Promise.all(['img/pour.jpg','img/pour-clean.jpg','img/pour-mask.png'].map(load)).then(ims=>{
  ims.forEach((im,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.uniform1i(U(['uImg','uClean','uMask'][i]),i)});
  function size(){
    const k=Math.min(devicePixelRatio||1,2),W=box.clientWidth,H=box.clientHeight;
    cv.width=W*k;cv.height=H*k;gl.viewport(0,0,cv.width,cv.height);
    /* la foto va abajo y a la derecha; la mano nunca pisa los botones */
    const txt=hero.querySelector('.cta').getBoundingClientRect().bottom-box.getBoundingClientRect().top;
    let h,x,y;
    if(W>820){h=H*1.08;x=W-h*.5625;y=H-h+H*.02}
    else{h=Math.min(Math.max(H,W/.5625),Math.max((H-txt-8)/.6,H*.84));x=Math.min((W-h*.5625)/2,0);if(h*.5625<W)x=W-h*.5625;y=H-h}
    gl.uniform2f(uRes,cv.width,cv.height);gl.uniform4f(uRect,x*k,y*k,h*.5625*k,h*k);
  }
  let t0=null,on=true,raf=0;
  function frame(t){raf=0;if(!on)return;
    if(t0===null&&document.body.classList.contains('ready'))t0=t+500;
    const s=t0===null?-1:(t-t0)/900;
    gl.uniform1f(uT,t/1000);gl.uniform1f(uS,s<0?-1:s);gl.drawArrays(gl.TRIANGLES,0,3);
    cv.classList.add('on');raf=requestAnimationFrame(frame)}
  const play=()=>{if(!raf&&on)raf=requestAnimationFrame(frame)};
  new IntersectionObserver(es=>{on=es[0].isIntersecting;play()}).observe(box);
  let lw=0,lh=0;new ResizeObserver(()=>{if(box.clientWidth!==lw||box.clientHeight!==lh){lw=box.clientWidth;lh=box.clientHeight;size();play()}}).observe(box);
  document.fonts&&document.fonts.ready.then(size);
  size();play();
}).catch(()=>{});
})();
