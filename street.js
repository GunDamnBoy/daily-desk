/* 每日門面的街景：十個站是十棟樓。14 扇窗＝近 14 天，亮燈＝那天有更新；鐵捲門＝狀態。
   用移軸鏡頭（鏡頭正對立面、只平移視窗），所以立面永遠不變形，HTML 的點擊區可以精準對上。 */
"use strict";
window.Street=function(cv,sites,opt){
const T=THREE;Street.ring=new T.MeshBasicMaterial({color:0xffffff});const rd=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});
rd.outputEncoding=T.sRGBEncoding;rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFSoftShadowMap;rd.shadowMap.autoUpdate=false;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(20,1,1,160),C=x=>new T.Color(x),lin=x=>C(x).convertSRGBToLinear();
/* ---- 合併幾何：所有素模一次畫完 ---- */
function Clay(){this.p=[];this.n=[];this.c=[];this.i=[]}
Clay.prototype={
 add(g,m,col){const a=g.attributes.position,b=g.attributes.normal,ix=g.index,o=this.p.length/3,v=new T.Vector3(),nm=new T.Matrix3().getNormalMatrix(m),k=lin(col);
  for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(b,i).applyMatrix3(nm).normalize();this.n.push(v.x,v.y,v.z);this.c.push(k.r,k.g,k.b)}
  if(ix)for(let i=0;i<ix.count;i++)this.i.push(o+ix.getX(i));else for(let i=0;i<a.count;i++)this.i.push(o+i)},
 box(x,y,z,w,h,d,col,ry,rz){const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry||0,rz||0)),new T.Vector3(w,h,d));this.add(Clay.B,m,col)},
 cyl(x,y,z,r,h,col,rx,rz,seg){const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx||0,0,rz||0)),new T.Vector3(r,h,r));this.add(seg?Clay.C8:Clay.C,m,col)},
 ball(x,y,z,r,col,s){const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion(),new T.Vector3(r,r*(s||1),r));this.add(Clay.S,m,col)},
 mesh(mat){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;return m}};
Clay.B=new T.BoxGeometry(1,1,1);Clay.C=new T.CylinderGeometry(1,1,1,20);Clay.C8=new T.CylinderGeometry(1,1,1,7);Clay.S=new T.IcosahedronGeometry(1,1);
const clay=new T.MeshLambertMaterial({vertexColors:true}),K=new Clay(),rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
const W0='#ffffff',W1='#eef2f7',W2='#d9e0ea',GL='#33415f',DK='#26304a';
/* ---- 十棟樓 ---- */
const SPEC=[{w:2.12,f:.60,r:'tank'},{w:1.86,f:.53,r:'hut'},{w:2.02,f:.64,r:'stair'},{w:1.90,f:.56,r:'garden'},{w:2.10,f:.61,r:'gable'},{w:1.88,f:.52,r:'tank2'},{w:2.02,f:.63,r:'antenna'},{w:1.86,f:.57,r:'hut'},{w:2.12,f:.59,r:'stair'},{w:1.92,f:.65,r:'tank'}];
const GAP=.07,AR=1.02,DP=2.5;let x=0;const B=[],panes=new T.MeshBasicMaterial({vertexColors:true});
sites.forEach((s,i)=>{const q=SPEC[i%SPEC.length],b={s,i,x0:x,w:q.w,f:q.f,h:AR+.16+q.f*7,r:q.r,col:lin(s.col)};x+=q.w+GAP;B.push(b)});
const TW=x-GAP;
function signTex(name,col){const w=150,h=880,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle=col;g.fillRect(0,0,w,h);g.strokeStyle='rgba(10,14,30,.9)';g.lineWidth=5;g.strokeRect(11,11,w-22,h-22);g.fillStyle='#0a0e1e';g.textAlign='center';g.textBaseline='middle';
 const tk=name.match(/[A-Za-z]+|[^\sA-Za-z]/g),F='"WDXL Lubrifont TC","Noto Sans TC",sans-serif';let need=0;const m=tk.map(t=>{if(/[A-Za-z]/.test(t)&&t.length>3)return{t,k:2,n:1.9};if(/[A-Za-z]/.test(t))return{t,k:1,n:.86};return{t,k:0,n:1.04}});m.forEach(q=>need+=q.n);
 const z=Math.min(116,(h-80)/need);let y=(h-need*z)/2;m.forEach(q=>{const cy=y+q.n*z/2;g.save();g.translate(w/2,cy);if(q.k==2){g.rotate(Math.PI/2);g.font=`${z*.9}px ${F}`;const s=Math.min(1.25,q.n*z*.94/g.measureText(q.t).width);g.scale(s,1)}else g.font=`${z*(q.k?.92:1)}px ${F}`;g.fillText(q.t,0,z*.04);g.restore();y+=q.n*z});
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t}
const shTex=(()=>{const c=document.createElement('canvas');c.width=8;c.height=128;const g=c.getContext('2d');for(let i=0;i<16;i++){const k=g.createLinearGradient(0,i*8,0,i*8+8);k.addColorStop(0,'#fff');k.addColorStop(.7,'#cfd6e2');k.addColorStop(1,'#8d98ad');g.fillStyle=k;g.fillRect(0,i*8,8,8)}const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t})();
B.forEach(b=>{const{x0,w,f,h,i}=b,cx=x0+w/2,left=i%2==0,sw=.5,wa=w-sw-.3,wx=left?x0+.12:x0+sw+.18; // 招牌左右交錯
 // 量體：樓上突出到 z=0，一樓退縮成騎樓
 K.box(cx,AR+.08+(h-AR-.08)/2,-DP/2,w,h-AR-.08,DP,W0);K.box(cx,AR/2,-DP/2-.45,w,AR,DP-.9,W2);
 K.box(x0+.09,AR/2,-.12,.18,AR+.1,.24,W0);K.box(x0+w-.09,AR/2,-.12,.18,AR+.1,.24,W0);K.box(cx,AR+.05,.03,w,.2,.12,W1);
 K.box(cx,.03,-.45,w,.06,.95,W1);
 for(let r=0;r<=7;r++)K.box(cx,AR+.16+r*f,.035,w,.035,.09,W1);
 // 窗
 const cw=wa/2,pw=cw-.13,ph=f*.62;b.win=[];
 for(let k=0;k<14;k++){const row=k>>1,col=k&1,X=wx+cw*(col+.5)+.02,Y=AR+.16+(6-row)*f+f*.53;b.win.push([X,Y,pw,ph]);
  K.box(X,Y,.012,pw+.07,ph+.07,.05,W1);K.box(X,Y,.03,pw,ph,.03,GL);K.box(X,Y-ph/2-.045,.07,pw+.12,.035,.16,W1);
  const u=rnd();if(k<13&&u<.17){const n=5;for(let j=0;j<=n;j++)K.box(X-pw/2+pw*j/n,Y+.0,.2,.014,ph+.08,.014,W2);for(const yy of[-ph/2,0,ph/2])K.box(X,Y+yy,.2,pw+.03,.016,.016,W2);K.box(X,Y-ph/2-.02,.13,pw+.05,.02,.2,W2)}
  else if(k<12&&u<.36){K.box(X+(col?-.06:.06),Y-ph/2-.13,.13,.24,.15,.2,W1);K.cyl(X+(col?-.06:.06),Y-ph/2-.13,.235,.05,.012,W2,Math.PI/2)}
  else if(u>.86)K.box(X,Y+ph/2+.07,.12,pw+.14,.02,.24,W1,0,0)}
 // 屋頂
 const R=(X,Z,W,H,D,c)=>K.box(X,h+H/2,Z,W,H,D,c||W0);
 R(cx,-.05,w,.2,.1);R(cx,-DP+.05,w,.2,.1);R(x0+.05,-DP/2,.1,.2,DP);R(x0+w-.05,-DP/2,.1,.2,DP);
 const tank=(X,Z,s)=>{for(const a of[-.16,.16])for(const c of[-.16,.16])K.box(X+a*s,h+.18*s,Z+c*s,.035,.36*s,.035,W2);K.cyl(X,h+.62*s,Z,.27*s,.52*s,W1);K.cyl(X,h+.9*s,Z,.2*s,.05*s,W2);for(const y of[.48,.62,.76])K.cyl(X,h+y*s,Z,.28*s,.02,W2)};
 const gable=(X,Z,W,H,D,rf)=>{R(X,Z,W,H,D);for(const s of[-1,1]){K.box(X+s*W*.255,h+H+.11,Z,W*.56,.03,D+.16,W1,0,-s*.42);for(let j=0;j<7;j++)K.box(X+s*W*.255,h+H+.125,Z-D/2+D*(j+.5)/7,W*.56,.03,.025,W2,0,-s*.42)}};
 if(b.r=='tank'){tank(x0+w*.7,-1.0,1);R(x0+w*.3,-1.5,.7,.7,.8)}
 if(b.r=='tank2'){tank(x0+w*.3,-.8,.85);tank(x0+w*.68,-.8,.85)}
 if(b.r=='hut'){gable(cx+.1,-1.1,w*.66,.55,1.3);K.box(cx+.1,h+.28,-.43,.3,.4,.03,GL)}
 if(b.r=='gable'){gable(cx,-1.25,w*.92,.42,2.1)}
 if(b.r=='stair'){R(x0+w*.32,-1.1,.8,.85,.9);K.box(x0+w*.32,h+.9,-1.05,.95,.06,1.05,W1);K.box(x0+w*.3,h+.35,-.64,.28,.5,.03,GL);tank(x0+w*.76,-1.5,.7)}
 if(b.r=='garden'){for(let j=0;j<6;j++){const X=x0+.28+j*(w-.5)/5;K.box(X,h+.3,-.28,.2,.2,.2,W2);K.ball(X,h+.52,-.28,.17+.05*rnd(),'#b9d6c6',1.2)}R(x0+w*.6,-1.5,.8,.6,.8)}
 if(b.r=='antenna'){K.cyl(x0+w*.6,h+.8,-.9,.018,1.6,W2);for(let j=0;j<5;j++)K.box(x0+w*.6,h+1.0+j*.12,-.9,.5-.07*j,.015,.015,W2);R(x0+w*.35,-1.3,.7,.5,.8);K.cyl(x0+w*.84,h+.38,-.6,.2,.05,W1,1.1)}
 // 招牌
 const SH=Math.min(3.35,f*7-.5),sx=left?x0+w-sw/2-.09:x0+sw/2+.09,sy=AR+.16+f*7-.22-SH/2,mt=new T.MeshBasicMaterial({map:signTex(b.s.name,b.s.col)}),sd=new T.MeshLambertMaterial({color:lin(b.s.col)});
 b.sign=new T.Mesh(Clay.B,[sd,sd,sd,sd,mt,sd]);b.sign.scale.set(sw,SH,.2);b.sign.position.set(sx,sy,.16);b.sign.castShadow=true;b.sz=.16;sc.add(b.sign);b.signM=mt;
 for(const t of[-.36,.36])K.box(sx,sy+SH*t,.04,sw*.5,.05,.1,W2);
 // 店面：背牆用站色，前面是鐵捲門
 const dw=w-.42;b.shop=new T.Mesh(Clay.B,new T.MeshBasicMaterial({color:b.col}));b.shop.scale.set(dw,AR-.12,.02);b.shop.position.set(cx,(AR-.12)/2+.06,-.885);sc.add(b.shop);
 b.sh=new T.Mesh(Clay.B,new T.MeshLambertMaterial({map:shTex}));b.sh.position.set(cx,0,-.86);b.dw=dw;b.sh.receiveShadow=true;sc.add(b.sh);b.open=0;b.goal=0;
 K.box(cx+(left?-.35:.35),.3,-.8,.62,.36,.12,W0);K.box(cx+(left?-.35:.35),.5,-.8,.7,.04,.18,W1);K.box(cx+(left?.42:-.42),.42,-.82,.3,.7,.05,W1);
});
/* ---- 亮燈的窗：每棟一個會更新的網格 ---- */
B.forEach(b=>{const g=new T.PlaneGeometry(1,1);b.pane=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:0xffffff}),14);const m=new T.Matrix4();b.win.forEach((q,k)=>{m.compose(new T.Vector3(q[0],q[1],.05),new T.Quaternion(),new T.Vector3(q[2],q[3],1));b.pane.setMatrixAt(k,m)});b.lit=Array(14).fill(0);sc.add(b.pane);
 const t=b.win[13],e=.045;b.today=new T.Group();[[0,t[3]/2+e/2,t[2]+e*2,e],[0,-t[3]/2-e/2,t[2]+e*2,e],[-t[2]/2-e/2,0,e,t[3]],[t[2]/2+e/2,0,e,t[3]]].forEach(r=>{const z=new T.Mesh(Clay.B,Street.ring);z.scale.set(r[2],r[3],.03);z.position.set(t[0]+r[0],t[1]+r[1],.09);b.today.add(z)});sc.add(b.today)});
/* ---- 街道 ---- */
const X0=-14,X1=TW+14,mx=(X0+X1)/2,LW=X1-X0;
K.box(mx,-.06,.55,LW,.14,1.15,W1);K.box(mx,-.07,1.15,LW,.16,.08,W2);
for(let k=X0;k<X1;k+=.62)K.box(k,.012,.55,.014,.006,1.1,W2);
const road=new T.Mesh(new T.PlaneGeometry(LW+60,26),new T.MeshLambertMaterial({color:0xffffff}));road.rotation.x=-Math.PI/2;road.position.set(mx,-.14,14.1);road.receiveShadow=true;sc.add(road);
const pt=new T.MeshLambertMaterial({color:0xffffff}),mark=(X,Z,w,d)=>{const m=new T.Mesh(Clay.B,pt);m.scale.set(w,.01,d);m.position.set(X,-.133,Z);m.receiveShadow=true;sc.add(m);return m},dash=[];
for(let k=X0;k<X1;k+=2.1)dash.push(mark(k,3.55,1.15,.09));mark(mx,1.38,LW,.05);
for(let j=0;j<9;j++)mark(TW*.5-1.0+j*.26,2.5,.14,1.75);
const scoot=(X,Z,ry,s,G)=>{G=G||K;const c=Math.cos(ry),n=Math.sin(ry),P=(a,b)=>[X+a*c+b*n,Z-a*n+b*c],bx=(a,y,b,w,h,d,col)=>{const p=P(a,b);G.box(p[0],y,p[1],w,h,d,col,ry)};const a=P(.27,0),b=P(-.25,0);
 for(const q of[a,b]){const m=new T.Matrix4().compose(new T.Vector3(q[0],.085-.0,q[1]),new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2,0,ry,'YXZ')),new T.Vector3(.085,.05,.085));G.add(Clay.C,new T.Matrix4().compose(new T.Vector3(q[0],.085,q[1]),new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2,0,-ry)),new T.Vector3(.085,.055,.085)),DK)}
 bx(-.16,.22,0,.32,.16,.13,s||W0);bx(-.14,.325,0,.34,.05,.12,DK);bx(.05,.13,0,.2,.05,.12,s||W0);bx(.21,.26,0,.06,.32,.13,s||W0);bx(.2,.44,0,.03,.03,.19,DK);bx(.25,.36,0,.05,.08,.09,W2)};
let k=.5;while(k<TW-.3){if(Math.abs(k-TW*.5)>1.5){const n=2+Math.floor(rnd()*4);for(let j=0;j<n&&k<TW-.3;j++){scoot(k,.78,Math.PI/2+.12*(rnd()-.5),rnd()<.3?W2:W0);k+=.31}}k+=.7+rnd()*1.6}
const tree=X=>{K.cyl(X,.75,1.0,.045,1.5,W2);K.box(X,.02,1.0,.5,.04,.26,W2);[[0,1.75,0,.48],[-.28,1.55,.05,.34],[.3,1.6,-.02,.36],[.05,2.1,.02,.32]].forEach(q=>K.ball(X+q[0],q[1],1.0+q[2],q[3],'#c3dccd',.9))};
[-1.6,TW+1.5,TW+5.2,-5.3].forEach(tree);
const pole=X=>{K.cyl(X,2.6,1.02,.05,5.2,W2);K.box(X,5.0,1.02,.06,.06,1.0,W2);K.cyl(X,4.2,1.18,.14,.42,W1)};const PL=[-3.1,TW*.5-1.75,TW+3];PL.forEach(pole);
{const ln=[];for(const z of[.62,.82,1.4])for(let a=0;a<PL.length-1;a++)for(let j=0;j<26;j++){const q=u=>[PL[a]+(PL[a+1]-PL[a])*u,5.03-1.5*u*(1-u),z];ln.push(...q(j/26),...q((j+1)/26))}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ln,3));Street.wire=new T.LineBasicMaterial({color:0x33415f,transparent:true,opacity:.55});sc.add(new T.LineSegments(g,Street.wire))}
const main=K.mesh(clay);sc.add(main);
/* ---- 後面的街區與山 ---- */
const back=new T.MeshBasicMaterial({color:0xffffff}),back2=new T.MeshBasicMaterial({color:0xffffff}),hill=new T.MeshBasicMaterial({color:0xffffff}),hill2=new T.MeshBasicMaterial({color:0xffffff});
const row=(z,mat,lo,hi,st)=>{const g=new Clay();for(let a=-26;a<TW+30;a+=st){const w=st*(.7+rnd()*.5),h=lo+(hi-lo)*rnd()*rnd()+(rnd()<.1?hi*.22:0);g.box(a,h/2,z,w,h,1.2,W0);if(rnd()<.5)g.box(a+w*.1,h+.25,z,w*.35,.5,.8,W0)}const m=g.mesh(mat);m.castShadow=m.receiveShadow=false;sc.add(m)};
row(-7,back,2.2,5.6,1.15);row(-15,back2,1.8,5.0,1.3);
const ridge=(z,mat,base,amp,sd)=>{const s=new T.Shape();s.moveTo(-60,-2);for(let a=-60;a<=TW+70;a+=1.2)s.lineTo(a,base+amp*(Math.sin(a*.071+sd)+.55*Math.sin(a*.163+sd*2.1)+.22*Math.sin(a*.41+sd*3)));s.lineTo(TW+70,-2);const m=new T.Mesh(new T.ShapeGeometry(s),mat);m.position.z=z;sc.add(m)};
ridge(-24,hill,3.1,1.5,1.2);ridge(-38,hill2,4.3,2.3,4.1);
const sun=new T.Mesh(new T.CircleGeometry(1,72),new T.MeshBasicMaterial({color:0xffffff}));sun.position.z=-60;sc.add(sun);
/* ---- 車 ---- */
const cars=[];{const G=new Clay();G.box(0,.27,0,1.5,.26,.62,W0);G.box(-.04,.5,0,.86,.24,.54,GL);G.box(-.04,.63,0,.8,.03,.5,W0);G.box(-.04,.7,0,.24,.09,.14,W1);for(const a of[-.46,.46])for(const b of[-.29,.29])G.cyl(a,.14,b,.14,.08,DK,Math.PI/2);const m=G.mesh(clay);m.castShadow=false;m.position.set(TW*.78,-.13,2.45);sc.add(m);cars.push([m,-1.25]);
 const lamp=(c,p,w)=>{const l=new T.Mesh(Clay.B,new T.MeshBasicMaterial({color:lin(c)}));l.scale.set(.03,.07,w);l.position.set(...p);return l};m.add(lamp('#fff3c4',[-.76,.3,.2],.12),lamp('#fff3c4',[-.76,.3,-.2],.12),lamp('#ff5a4a',[.76,.3,.2],.12));
 [['#ffffff',1.7,TW*.2,1.95,1],['#e9edf4',2.0,TW*.55,3.1,1]].forEach(([c,v,X,Z])=>{const H=new Clay();scoot(0,0,0,c,H);H.box(-.1,.5,0,.16,.32,.2,W1);H.box(.06,.52,0,.26,.05,.22,W1,0,-.25);H.ball(-.07,.76,0,.105,c);H.box(.04,.28,.0,.22,.07,.18,DK);const n=H.mesh(clay);n.castShadow=false;n.position.set(X,-.13,Z);n.add(lamp('#fff3c4',[.3,.38,0],.06));sc.add(n);cars.push([n,v])})}
/* ---- 光與天色 ---- */
const hemi=new T.HemisphereLight(0xffffff,0xffffff,1),key=new T.DirectionalLight(0xffffff,1);key.castShadow=true;key.shadow.bias=-.0006;key.shadow.normalBias=.02;const S=key.shadow.camera;sc.add(hemi,key,key.target);
// 時：天頂 天底 後街 遠街 山 遠山 天光 地光 主光 路 線 墨 天光強 主光強 招牌亮 日月
const KEY=[
[0  ,'#0b1550','#2b3f9f','#1b2a78','#233487','#1a2a7b','#22338c','#7f95ff','#2c3a8a','#a9b8ff','#5a68a8','#aab6e8','#ffffff',0.60,0.56,1,'#f4f1d8'],
[4.6,'#101c63','#4a55b4','#22327f','#303f92','#28388a','#3a489c','#8b9bff','#34408f','#b7c0ff','#636fae','#b4beea','#ffffff',0.62,0.56,1,'#f4f1d8'],
[6  ,'#5f86d8','#ffc2a1','#8f8fc6','#b09bc7','#8d8cc8','#b79fc9','#d5dcff','#e3b7ae','#ffc49a','#b5aebf','#ffffff','#0d1640',0.66,0.98,.96,'#fff0d2'],
[8  ,'#4aa6ee','#c9ecff','#8cc5ef','#a9d6f5','#7dbcec','#a2d2f4','#e6f4ff','#cfd9e4','#fff1d6','#b9c6d4','#ffffff','#071a3c',0.64,1.06,.94,'#ffffff'],
[13 ,'#36a0f2','#b4e3ff','#82c0f0','#a0d1f5','#74b6ec','#98ccf4','#e3f2ff','#d3dbe4','#fff8e8','#bcc8d5','#ffffff','#071a3c',0.64,1.10,.94,'#ffffff'],
[16.3,'#3f9deb','#ffe6bd','#93bfe2','#b6d1e2','#86b4de','#b9cfdc','#e2ecff','#e0d4c4','#ffe0ac','#c2c5c9','#ffffff','#071a3c',0.62,1.14,.95,'#fffbe6'],
[17.6,'#5a5fc4','#ff9d6b','#8a6fb6','#b57da9','#7d66b6','#b87ba4','#c9b8ff','#d98f86','#ff9e63','#a18ca9','#ffe9dc','#ffffff',0.64,1.02,1,'#ffe0a8'],
[18.8,'#1c2a7c','#8a5fb8','#3a3d94','#5a4aa0','#34388f','#5c4ba0','#949dff','#5a4a9a','#d29be0','#666aa9','#c0bff0','#ffffff',0.64,0.62,1,'#ffdca0'],
[20.5,'#0b1550','#2e41a4','#1c2b7a','#25368a','#1b2b7d','#25368f','#8196ff','#2d3b8c','#abb9ff','#5b69a9','#abb7e9','#ffffff',0.60,0.56,1,'#f4f1d8'],
[24 ,'#0b1550','#2b3f9f','#1b2a78','#233487','#1a2a7b','#22338c','#7f95ff','#2c3a8a','#a9b8ff','#5a68a8','#aab6e8','#ffffff',0.60,0.56,1,'#f4f1d8']];
let hour=-1,look=null;const mixS=(a,b,u)=>C(a).lerp(C(b),u);
function time(h){if(Math.abs(h-hour)<.004)return;hour=h;let i=0;while(i<KEY.length-2&&h>=KEY[i+1][0])i++;const a=KEY[i],b=KEY[i+1],u0=(h-a[0])/(b[0]-a[0]),u=u0*u0*(3-2*u0),c=j=>mixS(a[j],b[j],u),n=j=>a[j]+(b[j]-a[j])*u,L=j=>c(j).convertSRGBToLinear();
 back.color=L(3);back2.color=L(4);hill.color=L(5);hill2.color=L(6);hemi.color=L(7);hemi.groundColor=L(8);key.color=L(9);road.material.color=L(10);pt.color=L(11);hemi.intensity=n(13);key.intensity=n(14);sun.material.color=L(16);
 const day=h>=5.4&&h<=18.4,p=day?(h-5.4)/13:((h-18.4+24)%24)/11,an=Math.PI*p;look={sky0:'#'+c(1).getHexString(),sky1:'#'+c(2).getHexString(),road:'#'+c(10).getHexString(),ink:'#'+(u<.5?a:b)[12].slice(1),dark:(u<.5?a:b)[12]=='#ffffff',p,day,b:n(15)};
 key.position.set(TW/2-Math.cos(an)*17,8+Math.sin(an)*12,13+Math.sin(an)*3);key.target.position.set(TW/2,2,0);
 B.forEach(q=>{q.signM.color.setScalar(look.b);q.shop.material.color.copy(q.col).multiplyScalar(look.dark?1:.92)});
 place();rd.shadowMap.needsUpdate=true;dirty=2;opt.onLook&&opt.onLook(look)}
/* ---- 移軸鏡頭 ---- */
let W=1,H=1,ppu=50,vw=22,vh=13,pan=0,base=.2,mL=0,dirty=2;const D=36,OX=-9,OY=10.5;
function frame(){const l=-mL+pan,r=l+vw,b=-vh*base,t=b+vh,cx=(l+r)/2+OX,cy=OY,n=4,k=n/D;cam.position.set(cx,cy,D);cam.rotation.set(0,0,0);cam.near=n;cam.far=160;cam.projectionMatrix.makePerspective((l-cx)*k,(r-cx)*k,(t-cy)*k,(b-cy)*k,n,160);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()}
function place(){if(!look)return;const z=-60,k=(D-z)/D,cx=-mL+pan+vw/2,at=(sx,sy)=>{const X=-mL+pan+vw*sx,Y=-vh*base+vh*sy,c=cx+OX;return[c+(X-c)*k,OY+(Y-OY)*k]},q=at(.08+.84*look.p,.36+.5*Math.sin(Math.PI*look.p));sun.position.set(q[0],q[1],z);sun.scale.setScalar(vh*(look.day?.062:.05)*k)}
function size(){W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return;rd.setPixelRatio(Math.min(devicePixelRatio||1,2));rd.setSize(W,H,false);const wide=W>=900;vw=wide?Math.max(TW+1.9,(TW*.31)*W/H*1.0):Math.max(7.5,W/92);vh=vw*H/W;const mg=opt.margins?opt.margins():[0,0];base=Math.max(wide?.215:.285,Math.min(.4,(mg[1]+(wide?62:0))/H));/* 標題與頁尾各自佔多高，街景就讓出多少 */const nd=6.95/Math.max(.24,1-base-(mg[0]+10)/H);if(vh<nd){vh=nd;vw=vh*W/H}dash.forEach(m=>m.visible=wide);mL=wide?(vw-TW)/2:.45;ppu=W/vw;const s=rd.capabilities.maxTextureSize>4000&&wide?4096:2048;if(key.shadow.mapSize.x!=s){key.shadow.mapSize.set(s,s);key.shadow.map&&(key.shadow.map.dispose(),key.shadow.map=null)}S.left=-TW/2-5;S.right=TW/2+5;S.top=11;S.bottom=-8;S.near=1;S.far=50;S.updateProjectionMatrix();rd.shadowMap.needsUpdate=true;place();dirty=2;
 opt.onSize&&opt.onSize({ppu,width:(TW+mL*2)*ppu,base:base*H,H,b:B.map(b=>({x:(b.x0+mL)*ppu,w:b.w*ppu,h:(b.h+.6)*ppu}))})}
/* ---- 狀態 ---- */
const dim=lin('#33415f');let hot=-1;
function paint(b){b.lit.forEach((v,k)=>{const c=dim.clone().lerp(b.col,v);b.pane.setColorAt(k,c)});b.pane.instanceColor.needsUpdate=true}
B.forEach(paint);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let vis=true,last=performance.now(),acc=0;
new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(cv);new ResizeObserver(size).observe(cv);
function tick(now){requestAnimationFrame(tick);if(!vis||document.hidden){last=now;return}const dt=Math.min(.06,(now-last)/1000);if(!calm&&dt<.024&&!dirty)return;last=now;let mv=dirty>0;if(dirty)dirty--;
 B.forEach((b,i)=>{const g=b.goal,o=calm?g:b.open+(g-b.open)*(1-Math.exp(-dt*5));if(Math.abs(o-b.open)>.0004||b.first==null){b.first=1;b.open=o;const h=(AR-.1)*(1-o*.93);b.sh.scale.set(b.dw,h,.03);b.sh.position.y=AR-.04-h/2;b.sh.material.map.repeat.set(1,1);mv=true}
  if(b.want){let ch=0;b.lit=b.lit.map((v,k)=>{const t=b.want[k],n=calm?t:Math.abs(t-v)<.004?t:v+(t-v)*(1-Math.exp(-dt*(3+k*.25)));if(n!==v)ch=1;return n});if(ch){paint(b);mv=true}}
  const z=i==hot?.5:.16;if(Math.abs(b.sz-z)>.002){b.sz=calm?z:b.sz+(z-b.sz)*(1-Math.exp(-dt*12));b.sign.position.z=b.sz;mv=true}});
 if(!calm)cars.forEach(([m,v])=>{m.position.x+=v*dt;if(m.position.x>TW+16)m.position.x=-15;if(m.position.x<-16)m.position.x=TW+15;mv=true});
 if(mv){frame();rd.render(sc,cam);Street.ready=true}}
size();requestAnimationFrame(tick);
return{size,time,look:()=>look,pan(px){pan=px/ppu;place();dirty=2},hot(i){hot=i;dirty=2},state(id,o){const b=B.find(q=>q.s.id==id);if(!b)return;if(o.days)b.want=o.days;if(o.open!=null)b.goal=o.open;dirty=2}}
};
