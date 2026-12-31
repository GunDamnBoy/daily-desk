/* 一天的軌道。每圈是一個站，14 條細線是近 14 天；光尾由著色器算，從更新時間拖到現在。 */
"use strict";
/* 貼圖直接用數字算，不經過 canvas：iPhone 的 Safari 會在 canvas 讀出時加雜訊，漸層會出現黑斑 */
const TexGrad=(T,stops,h=512)=>{const d=new Uint8Array(h*4*4),hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),S=stops.map(s=>[s[0],hx(s[1])]);for(let y=0;y<h;y++){const t=1-(y+.5)/h;let i=0;while(i<S.length-2&&t>S[i+1][0])i++;const a=S[i],b=S[i+1],u=Math.min(1,Math.max(0,(t-a[0])/(b[0]-a[0])));for(let x=0;x<4;x++){const o=(y*4+x)*4;for(let k=0;k<3;k++)d[o+k]=Math.round(a[1][k]+(b[1][k]-a[1][k])*u);d[o+3]=255}}const t=new T.DataTexture(d,4,h,T.RGBAFormat);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t};
const TexGlow=(T,stops,n=128)=>{const d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const r=Math.min(1,Math.hypot(x+.5-n/2,y+.5-n/2)/(n/2)),o=(y*n+x)*4;let i=0;while(i<stops.length-2&&r>stops[i+1][0])i++;const a=stops[i],b=stops[i+1],u=Math.min(1,Math.max(0,(r-a[0])/(b[0]-a[0])));d[o]=d[o+1]=d[o+2]=255;d[o+3]=Math.round(255*(a[1]+(b[1]-a[1])*u))}const t=new T.DataTexture(d,n,n,T.RGBAFormat);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t};
/* 手機頁籤列：電腦版右上角的連結，在手機上變成站名下方一排可左右滑的頁籤。首屏往下捲時貼在頂端並標出現在位置；離開首屏後往上滑才出現 */
function MTabs(nav,stage,o={}){
const src=nav?[...nav.querySelectorAll('a')]:[];if(!src.length||!stage||document.querySelector('.mtabs'))return;
const st=document.createElement('style');st.textContent=`.mtabs{display:none}@media(max-width:${o.max||899}px){.mtabs{display:block;position:sticky;top:-56px;height:102px;margin-bottom:-102px;z-index:${o.z||25};pointer-events:none;transition:transform .28s,visibility .28s}.mtabs.off{transform:translateY(-104px);visibility:hidden}.reading .mtabs{display:none}.mtabs>div{position:absolute;inset:56px 0 0;pointer-events:auto;transition:background .25s}.mtabs.st>div{background:rgba(${o.k||'var(--k)'},.93)}.mtabs ul{display:flex;gap:0 22px;list-style:none;margin:0;padding:0 18px;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 44px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 44px),transparent)}.mtabs.end ul{-webkit-mask-image:none;mask-image:none}.mtabs ul::-webkit-scrollbar{display:none}.mtabs li{flex:none;margin:0;padding:0}.mtabs a{display:flex;align-items:center;height:46px;font:500 15px/1 "Noto Sans TC","PingFang TC",sans-serif;letter-spacing:0;color:inherit;text-decoration:none;white-space:nowrap;box-shadow:none}.mtabs a[aria-current]{font-weight:700;box-shadow:inset 0 -2.5px currentColor}.mtabs a:focus-visible{outline:3px solid currentColor;outline-offset:-4px}}@media(max-width:${o.max||899}px) and (prefers-reduced-motion:reduce){.mtabs{transition:none}}`;document.head.append(st);
const bar=document.createElement('nav');bar.className='mtabs';bar.setAttribute('aria-label','頁籤');bar.innerHTML='<div><ul></ul></div>';const ul=bar.querySelector('ul'),L=src.map(a=>{const c=document.createElement('a');c.href=a.getAttribute('href');c.textContent=a.textContent;const li=document.createElement('li');li.append(c);ul.append(li);const h=c.getAttribute('href');return{c,id:h[0]==='#'?h.slice(1):''}});
bar.style.color=getComputedStyle(stage).color;stage.before(bar);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let on=null,py=scrollY,tk=0;
ul.addEventListener('click',e=>{const l=L.find(x=>x.c===e.target.closest('a')),t=l&&l.id&&document.getElementById(l.id);if(t){e.preventDefault();t.scrollIntoView({behavior:calm?'auto':'smooth'})}});
const end=()=>bar.classList.toggle('end',ul.scrollLeft+ul.clientWidth>=ul.scrollWidth-6);ul.addEventListener('scroll',end,{passive:true});
function upd(){tk=0;const y=scrollY,top=stage.getBoundingClientRect(),past=top.bottom<120;bar.classList.toggle('st',top.top<-48);
if(!past)bar.classList.remove('off');else if(o.own)bar.classList.add('off');else if(y>py+6)bar.classList.add('off');else if(y<py-10)bar.classList.remove('off');if(Math.abs(y-py)>6)py=y;
let c=null,m=-1e9;for(const l of L){const t=l.id&&document.getElementById(l.id);if(!t||!t.offsetParent&&!t.offsetHeight)continue;const r=t.getBoundingClientRect().top;if(r<innerHeight*.45&&r>m){m=r;c=l}}
if(c!==on){on&&on.c.removeAttribute('aria-current');on=c;if(c){c.c.setAttribute('aria-current','true');const li=c.c.parentNode;ul.scrollTo({left:li.offsetLeft-(ul.clientWidth-li.offsetWidth)/2,behavior:calm?'auto':'smooth'})}else ul.scrollTo({left:0,behavior:calm?'auto':'smooth'})}}
addEventListener('scroll',()=>{tk=tk||requestAnimationFrame(upd)},{passive:true});addEventListener('resize',()=>{end();upd()});end();upd()}
function Orbit(cv,view,sites,opt){
const T=THREE,P=Math.PI,calm=opt.calm,rd=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'}),sc=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,300);
const R0=2.05,PIT=6.3/sites.length,BW=PIT*.79, /* 站數變多時圈距收窄，整體大小不變 */AN=h=>h/24*2*P; // 0 點在正上方（-z），順時針
const XY=(h,r,y)=>new T.Vector3(Math.sin(AN(h))*r,y||0,-Math.cos(AN(h))*r);
sc.background=TexGrad(T,[[0,'#0a0b34'],[.45,'#12144c'],[1,'#1d2070']]);
const VS='varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const add={transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,extensions:{derivatives:true}};
const rings=sites.map((s,i)=>{const r=R0+i*PIT,g=new T.RingGeometry(r-.32,r+BW+.32,200,1),u={col:{value:new T.Color(s.col)},r0:{value:r},h0:{value:s.at},len:{value:0},t:{value:0},d:{value:new Float32Array(14)},on:{value:0},f:{value:0},seed:{value:i*.37}};
 const m=new T.Mesh(g,new T.ShaderMaterial({...add,uniforms:u,vertexShader:VS,fragmentShader:`varying vec2 p;uniform vec3 col;uniform float r0,h0,len,t,on,f,seed;uniform float d[14];
 void main(){float r=length(p),h=atan(p.x,p.y)/6.2831853*24.,g=mod(h-h0+48.,24.);float u=(r-r0)/${BW.toFixed(4)};
 float lit=0.,x=u*14.,w=fwidth(x),k=floor(x);for(int i=0;i<14;i++){if(float(i)==k)lit=d[i];}
 float in1=step(0.,u)*step(u,1.),ln=1.-smoothstep(.14,.14+w*1.1,abs(fract(x)-.5));ln=mix(ln,.3,smoothstep(.45,1.1,w));
 float tail=len>0.?step(g,len)*pow(max(0.,1.-g/max(len,.01)),1.25):0.;
 float glow=exp(-pow((u<0.?-u:max(0.,u-1.))*${(BW/.13).toFixed(2)},2.))*(1.-in1);
 vec3 dim=vec3(.42,.45,.95);
 vec3 c=in1*ln*mix(dim*.13,col*(.36+.34*on),lit);
 c+=col*tail*(in1*(.34+.75*ln)+glow*.30);
 c+=vec3(1.)*in1*tail*ln*.35*exp(-g*.9);
 float q=fract(t*.09+seed)*max(len,.01);c+=(col*.6+.3)*in1*step(.01,len)*step(g,len)*exp(-pow((g-q)/.22,2.))*.55;
 c*=mix(1.,.36+.64*on,f);gl_FragColor=vec4(c,1.);}`}));m.rotation.x=-P/2;sc.add(m);return u});
const RE=R0+sites.length*PIT;
/* 時刻刻度 */
{const a=[];for(let q=0;q<96;q++){const h=q/4,b=RE+.12,l=q%24==0?.62:q%4==0?.3:.12;a.push(XY(h,b),XY(h,b+l))}sc.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(a),new T.LineBasicMaterial({color:'#b9bdff',transparent:true,opacity:.75})))}
/* 光點 */
const gt=TexGlow(T,[[0,1],[.16,.62],[.4,.16],[1,0]]);
const dots=sites.map((s,i)=>{const o=new T.Group(),b=new T.Mesh(new T.SphereGeometry(.13,32,24),new T.MeshBasicMaterial({color:'#ffffff'})),h=new T.Sprite(new T.SpriteMaterial({map:gt,color:s.col,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));h.scale.setScalar(1.5);o.add(b,h);o.position.copy(XY(s.at,R0+i*PIT+BW/2,.06));sc.add(o);return{o,b,h}});
/* 指針 */
const hand=(()=>{const g=new T.PlaneGeometry(.034,RE+.45-1.45);g.translate(0,(RE+.45+1.45)/2,0);const m=new T.Mesh(g,new T.MeshBasicMaterial({color:'#ffffff',side:T.DoubleSide,transparent:true}));const q=new T.Group();m.rotation.x=-P/2;q.add(m);q.position.y=.03;sc.add(q);return q})();
/* 中央：市場溫度 */
const cu={v:{value:0},t:{value:0},a:{value:0}};const core=new T.Mesh(new T.SphereGeometry(1.18,96,64),new T.ShaderMaterial({uniforms:cu,vertexShader:'varying vec3 n,w,q;void main(){n=normalize(normalMatrix*normal);w=position;vec4 v=modelViewMatrix*vec4(position,1.);q=v.xyz;gl_Position=projectionMatrix*v;}',fragmentShader:`varying vec3 n,w,q;uniform float v,t,a;void main(){float f=1.-abs(dot(normalize(n),normalize(-q)));vec3 c0=vec3(.56,.82,1.),c1=vec3(1.,.93,.78),c2=vec3(1.,.42,.26);vec3 c=v<.5?mix(c0,c1,v*2.):mix(c1,c2,v*2.-1.);c=mix(c,c*vec3(.55,.62,.95),pow(f,2.2)*.8);float l=dot(normalize(n),normalize(vec3(-.45,.7,.55)));c*=.66+.42*smoothstep(-.5,.9,l);c+=vec3(.55,.62,1.)*pow(f,3.5)*.35;gl_FragColor=vec4(c,1.);}`}));core.position.y=.2;sc.add(core);
const halo=new T.Sprite(new T.SpriteMaterial({map:gt,color:'#8fb4ff',blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.5}));halo.scale.setScalar(6);halo.position.y=.2;sc.add(halo);
/* 遠處的塵 */
{const n=420,a=new Float32Array(n*3);let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<n;i++){const A=r()*2*P,D=13+r()*40;a[i*3]=Math.cos(A)*D;a[i*3+1]=(r()-.3)*22;a[i*3+2]=Math.sin(A)*D}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));sc.add(new T.Points(g,new T.PointsMaterial({color:'#aeb4ff',size:.09,transparent:true,opacity:.55,depthWrite:false})))}
let W=1,H=1,mob=false;
/* 鏡位：方位角、半徑、高度、看向哪裡、主體落在畫面的位置 */
function pose(k,h){if(k==='hero')return mob?{az:.05,r:21.5,y:26.5,tx:0,tz:0,ty:0,sx:.5,sy:.238,f:34,foc:-1}:{az:-.06,r:23.6,y:18.6,tx:0,tz:0,ty:0,sx:.655,sy:.435,f:30,foc:-1};
 if(k==='core')return mob?{az:.05,r:7.6,y:9.4,tx:0,tz:0,ty:.2,sx:.5,sy:.25,f:34,foc:-2}:{az:-.25,r:9.5,y:6.6,tx:0,tz:0,ty:.2,sx:.71,sy:.47,f:30,foc:-2};
 const i=sites.findIndex(s=>s.id===k),s=sites[i],r=R0+i*PIT+BW/2,v=XY(s.at,r-.35);
 return{az:P/2-(AN(s.at)-P/2)-P/2,ang:AN(s.at),r:r+(mob?6.4:5.2),y:mob?4.6:3.1,tx:v.x,tz:v.z,ty:0,sx:mob?.5:.66,sy:mob?.3:.5,f:mob?34:32,foc:i}}
const norm=p=>{if(p.ang==null)p.ang=P-p.az;return p}; // ang：鏡頭所在方位，P 是正前方
const cur={},V=new T.Vector3();let hh=0,first=true;
const mix=(a,b,u)=>a+(b-a)*u,ease=u=>u*u*(3-2*u);
function blend(a,b,u){a=norm(a);b=norm(b);u=ease(u);let d=b.ang-a.ang;while(d>P)d-=2*P;while(d<-P)d+=2*P;const o={ang:a.ang+d*u,foc:u<.5?a.foc:b.foc};for(const k of['r','y','tx','ty','tz','sx','sy','f'])o[k]=mix(a[k],b[k],u);o.y+=Math.sin(u*P)*Math.min(3,Math.abs(d)*1.1);return o}
let ptr=[0,0],pp=[0,0];if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{ptr=[e.clientX/innerWidth-.5,e.clientY/innerHeight-.5]},{passive:true});
let tgt=null,intro=calm?1:0,t0=performance.now(),vis=true,handH=0,handT=0,dirty=true,fo=1,co=1;
function size(){W=view.clientWidth;H=view.clientHeight;mob=W<900;rd.setPixelRatio(Math.min(devicePixelRatio||1,mob?2:1.75));rd.setSize(W,H,false);cam.aspect=W/H;dirty=true}
function frame(now){requestAnimationFrame(frame);if(!vis||!tgt)return;const dt=Math.min(.05,(now-t0)/1000);t0=now;if(calm&&!dirty)return;dirty=false;
 if(intro<1)intro=Math.min(1,intro+dt/1.9);const e=calm||first?1:1-Math.exp(-dt*5.5);const p=tgt;
 if(first){Object.assign(cur,p);first=false}else{let d=p.ang-cur.ang;while(d>P)d-=2*P;while(d<-P)d+=2*P;cur.ang+=d*e;for(const k of['r','y','tx','ty','tz','sx','sy','f'])cur[k]+=(p[k]-cur[k])*e;if(calm)Object.assign(cur,p)}
 pp[0]+=(ptr[0]-pp[0])*.05;pp[1]+=(ptr[1]-pp[1])*.05;const A=cur.ang+(calm?0:pp[0]*-.12),wide=mob?Math.max(1,.62/(W/H)*.86):Math.max(1,1.5/(W/H)),k=p.foc<0?wide:1;
 cam.fov=cur.f;cam.position.set(Math.sin(A)*cur.r*k,cur.y*k*(1+(calm?0:pp[1]*.12)),-Math.cos(A)*cur.r*k);V.set(cur.tx,cur.ty,cur.tz);cam.lookAt(V);cam.setViewOffset(W,H,(.5-cur.sx)*W,(.5-cur.sy)*H,W,H);cam.updateMatrixWorld();
 let dh=handT-handH;while(dh>12)dh-=24;while(dh<-12)dh+=24;handH+=dh*e;hand.rotation.y=-AN(handH);
 fo+=((p.foc===-1?1:0)-fo)*e;hand.children[0].material.opacity=fo;hand.visible=fo>.02;co+=((p.foc>=0?.42:1)-co)*e;core.scale.setScalar(co);halo.scale.setScalar(6*co);
 const io=1-Math.pow(1-intro,3),tm=calm?0:now/1000;rings.forEach((u,i)=>{const s=sites[i];u.len.value=(s.len||0)*io;u.t.value=tm;u.on.value+=((p.foc===i?1:0)-u.on.value)*e;u.f.value+=((p.foc<0?0:1)-u.f.value)*e;const D=dots[i],z=1+(calm?0:.1*Math.sin(tm*1.6+i));D.b.scale.setScalar(p.foc>=0?.62:1);D.h.scale.setScalar((p.foc===i?1.3:1.5)*z)});cu.t.value=tm;
 rd.render(sc,cam);opt.onFrame&&opt.onFrame(cur,p)}
new IntersectionObserver(e=>{vis=e[0].isIntersecting;t0=performance.now()}).observe(view);addEventListener('resize',size);size();requestAnimationFrame(frame);
return{size,go(a,b,u){tgt=blend(pose(a),pose(b),u);dirty=true},time(h){handT=h;if(first)handH=h;dirty=true},temp(v){cu.v.value=v/100;dirty=true},
 set(id,o){const i=sites.findIndex(s=>s.id===id),s=sites[i];s.len=o.len;rings[i].d.value.set(o.days);dots[i].b.material.color.set(o.ok?'#ffffff':'#7a7fd0');dots[i].h.material.opacity=o.ok?1:.25;dirty=true},
 at(h,r,y){V.copy(XY(h,r,y));V.project(cam);return[(V.x+1)/2*W,(1-V.y)/2*H,V.z<1]},dot(i){return this.at(sites[i].at,R0+i*PIT+BW/2,.06)},RE,mob:()=>mob,W:()=>W}
}
