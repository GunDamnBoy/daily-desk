/* 日軌：把 data.js 讀到的東西放上軌道與各站段落 */
"use strict";
{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const HEX={advisory:'#4fb3e8',chart:'#ff7a1a',podcast:'#9b7cf0',bubble:'#ff8fab',convergence:'#ffd23f',research:'#17c284',equity:'#b8e04a',fear:'#ff4438',gauge:'#6f97ff',horizon:'#cfc4ea',pulse:'#fff6e4'};
// 平常更新的時刻（小時）。地勢由 GitHub 排隊執行，常晚幾小時。泡沫監控由 GitHub 排隊執行，實際多落在上午 10 到 13 點，取 11 點
const AT={podcast:3,fear:6.75,advisory:7.5,equity:7.5,horizon:10+43/60,bubble:11,chart:11.5,convergence:16,gauge:18+20/60,pulse:18+43/60,research:23};
const WK={convergence:'每週一',research:'每週日',fear:'週二到週六',pulse:'週一到週五'};
const LANE=['advisory','horizon','podcast','pulse','convergence','chart','gauge','equity','bubble','research','fear']; // 內圈到外圈，錯開時刻相近的站
const WALK=['podcast','fear','advisory','equity','horizon','bubble','chart','convergence','gauge','pulse','research']; // 往下捲的順序＝時刻順序
const S=Object.fromEntries(SYS.map(s=>[s.id,s])),R={},cn=n=>n<=10?'零一二三四五六七八九十'[n]:n<20?'十'+'一二三四五六七八九'[n-11]:String(n);
const now=()=>{const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Taipei',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date()).split(':');return(+p[0]%24)+p[1]/60},hm=h=>{const m=Math.round(h*60);return`${String(Math.floor(m/60)%24).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`};
const days=r=>{const t=TPE(new Date()),s=addDays(t,-13),h={};((r&&r.dates)||[]).forEach(x=>h[x]=1);return Array.from({length:14},(_,i)=>h[addDays(s,i)]?1:0)};
const label=r=>r.err?'抓不到':r.st[1],sp=n=>/^[A-Za-z]/.test(n)?' ':'';
/* ---- 骨架 ---- */
$('labels').innerHTML=LANE.map(i=>`<a class="lb" id="l-${i}" href="${S[i].site}" target="_blank" rel="noreferrer">${E(S[i].name)}<em>${E(S[i].full)}</em><small></small></a>`).join('');
$('hours').innerHTML=[0,6,12,18].map(h=>`<span class="hr num" data-h="${h}">${h}</span>`).join('');
$('dial').innerHTML=WALK.map(i=>`<a href="#s-${i}" id="d-${i}" style="--c:${HEX[i]}" aria-label="${E(S[i].name)}，${E(S[i].full)}" title="${E(S[i].name)} ${E(S[i].full)}"><i></i></a>`).join('');
$('idx').innerHTML=WALK.map(i=>`<a href="#s-${i}" id="x-${i}" style="--c:${HEX[i]}"><i></i>${E(S[i].name)}<em>${E(S[i].full)}</em><small></small></a>`).join('');
$('steps').insertAdjacentHTML('beforeend',WALK.map(i=>`<article class="step site" data-k="${i}" id="s-${i}" style="--c:${HEX[i]}"><div class="panel"><p class="st"><i></i><b>讀取中</b><span></span></p><h2><a href="${S[i].site}" target="_blank" rel="noreferrer">${E(S[i].name)}<i>${E(S[i].en)}</i></a></h2><p class="fu">${E(S[i].full)}</p><p class="hd"></p><p class="mt"></p><a class="go" href="${S[i].site}" target="_blank" rel="noreferrer">打開${sp(S[i].name)}${E(S[i].name)}</a><details hidden><summary>先看摘要</summary><div class="bd" tabindex="0"></div></details></div></article>`).join(''));
function fill(s){const r=R[s.id],b=$('s-'+s.id),q=x=>b.querySelector(x),n=days(r).reduce((a,v)=>a+v,0);b.classList.toggle('late',!!r.err||r.st[0]==='warn');
 q('.st b').textContent=label(r);q('.st span').textContent=r.err?s.cad:`${+r.date.slice(5,7)} 月 ${+r.date.slice(8)} 日，近 14 天更新 ${n} 次`;
 q('.hd').textContent=r.err?'讀不到這一站的索引。先按重新整理。還是不行，就直接打開原站看有沒有更新。':r.head||'這一期沒有標題';q('.hd').classList.toggle('long',(r.head||'').length>70);
 q('.mt').innerHTML=(r.err?[r.msg]:(r.meta||'').split(' · ').filter(Boolean)).map(x=>`<span>${E(x)}</span>`).join('');
 const d=q('details'),tg=(r.tags||[]).filter(Boolean),x=(tg.length?sec('主題',chips(tg)):'')+(r.detail||'');d.hidden=!x||!!r.err;q('.bd').innerHTML=x;
 const w=r.err||r.st[0]==='warn'?label(r):'';$('l-'+s.id).lastChild.textContent=w;$('x-'+s.id).lastChild.textContent=w||(r.st[0]==='due'?'昨天更新':'')}
function verdict(){const d=SYS.filter(s=>R[s.id]),n=SYS.length,late=d.filter(s=>!R[s.id].err&&R[s.id].st[0]==='warn'),bad=d.filter(s=>R[s.id].err);
 $('verdict').textContent=d.length<n?`已讀到 ${d.length} 站，共 ${n} 站`:!late.length&&!bad.length?`${cn(n)}站都是最新的`:[`${n-late.length-bad.length} 站正常`,...late.map(s=>s.name+R[s.id].st[1]),...bad.map(s=>s.name+'抓不到')].join('，')}
function kpi(){const b=KPI.bubble,w=KPI.tw,L=[];if(b){L.push(['綜合分數',num(b.v),b.zone]);L.push(['觸發器亮燈',`${b.lit}／${b.tot}`,'']);if(b.regime)L.push(['象限',b.regime.split('（')[0],(b.regime.split('（')[1]||'').replace('）',''),1])}if(w)L.push(['台股熱度',num(w.v),`合流第 ${w.issue} 期`]);
 $('kpi').innerHTML=L.map(x=>`<div><dt>${E(x[0])}</dt><dd class="${x[3]?'t':''}">${E(x[1])}</dd><small>${E(x[2]||'')}</small></div>`).join('')}
async function brief(){try{const d=await J(BRIEF.site+'data/index.json'),e=(d.days||[])[0];if(!e)throw new Error('索引裡沒有任何一天');
  const h=T(e.headline||''),k=h.search(/[：:]/),st=state(BRIEF,e.date),a=k>5&&k<30?h.slice(0,k):h,c=a.split('，');
  $('h1').innerHTML=(c.length===2?[c[0]+'，',c[1]+'。']:[a+(/[。！？]$/.test(a)?'':'。')]).map(x=>`<span>${E(x)}</span>`).join('');$('h1').style.fontSize=a.length>30?'clamp(26px,3.6vw,64px)':'';
  $('sub').textContent=a===h?'':h.slice(k+1)+'。';$('bdate').textContent=`（${+e.date.slice(5,7)} 月 ${+e.date.slice(8)} 日${st[0]==='ok'?'':'，'+st[1]}）`;
  const v=tv(e.thermo),p=tv(((d.days||[])[1]||{}).thermo);if(v!=null){$('tv').textContent=v;$('tnote').textContent='市場溫度'+(p==null||p===v?'':`，前一期 ${p}`);TEMP=v;ob&&ob.temp(v)}
  $('js').innerHTML=(e.judgments||[]).map(j=>{const s=JST[j.status]||[j.status,''];return`<li class="${E(s[1])}"><span>${E(j.short)}</span><em>${E(s[0])}</em></li>`}).join('')||'<li><span>這一期沒有判斷</span></li>'}
 catch(x){$('h1').innerHTML='<span>晨報讀不到，</span><span>先看各站。</span>';$('sub').textContent=String(x&&x.message||x);$('js').innerHTML='<li><span>晨報的索引讀不到，請重新整理。</span></li>'}}
/* ---- 軌道 ---- */
let ob=null,TEMP=null;
function put(s){if(!ob)return;const r=R[s.id];if(!r||r.err){ob.set(s.id,{len:0,days:days(null),ok:false});return}
 const g=gap(r.date,TPE(new Date()))*24+now()-AT[s.id];ob.set(s.id,{len:r.st[0]==='warn'?0:g<=0?.01:Math.min(24,g),days:days(r),ok:r.st[0]!=='warn'})}
async function one(s){try{const r=await s.load();r.st=state(s,r.date);R[s.id]=r}catch(x){R[s.id]={err:true,msg:x instanceof TypeError?'連線失敗，或瀏覽器擋掉了讀取。':String(x&&x.message||x),dates:[]}}fill(s);verdict();kpi();put(s)}
async function all(){KPI={};SYS.forEach(s=>delete R[s.id]);verdict();$('rf').disabled=true;await Promise.all([brief(),...SYS.map(one)]);$('rf').disabled=false;$('read').textContent=`這次是 ${hm(now())} 讀的。`}
/* ---- 捲動 ---- */
const st=[...document.querySelectorAll('.step')];let k0='',shown=-1;
function scroll(){const y=scrollY,vh=$('view').clientHeight,c=st.map(e=>e.offsetTop+e.offsetHeight-vh);let i=0;while(i<c.length-1&&y>=c[i+1])i++;
 const j=Math.min(i+1,c.length-1),u=j===i?0:Math.min(1,Math.max(0,((y-c[i])/(c[j]-c[i])-.18)/.64)),k=st[u<.5?i:j].dataset.k;ob&&ob.go(st[i].dataset.k,st[j].dataset.k,u);
 $('dial').classList.toggle('show',!!S[k]&&y<$('how').offsetTop-vh*.55);
 if(k!==k0){k0=k;$('view').className='view '+(k==='hero'||k==='core'?k:'on');WALK.forEach(x=>$('d-'+x).classList.toggle('on',x===k));clock()}}
function clock(){const s=S[k0],h=s?AT[s.id]:now();ob&&ob.time(h);$('cks').textContent=s?`${WK[s.id]||'每天'}更新${s.id==='bubble'||s.id==='pulse'?'，約略時間':''}`:'台北現在時間';$('ck').textContent=hm(h)}
setInterval(()=>{if(!S[k0])clock();SYS.forEach(s=>R[s.id]&&put(s))},30000);
function lay(){const m=ob.mob(),hero=k0==='hero';
 if(hero&&!m){const b=LANE.map((id,i)=>{const e=$('l-'+id),p=ob.dot(i);return{e,x:p[0],y:p[1],w:e.offsetWidth}}).sort((a,b)=>a.y-b.y);b.forEach((q,i)=>{for(let j=0;j<i;j++){const o=b[j];if(q.x<o.x+o.w&&o.x<q.x+q.w&&q.y-o.y<21)q.y=o.y+21}});b.forEach(q=>{const l=q.x+q.w>ob.W()-6;q.e.style.transform=`translate(${l?q.x-q.w+4:q.x}px,${q.y}px)`})}
 document.querySelectorAll('.hr').forEach(e=>{const p=ob.at(+e.dataset.h,ob.RE+1.25,0);e.style.transform=`translate(${p[0]}px,${p[1]}px) translate(-50%,-50%)`;e.style.visibility=p[2]?'visible':'hidden'});
 const c=ob.at(0,0,.2);$('tl').style.transform=`translate(${c[0]}px,${c[1]}px) translate(-50%,-50%)`}
$('rf').addEventListener('click',all);let hid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)hid=Date.now();else{clock();if(hid&&Date.now()-hid>6e5)all()}});
addEventListener('scroll',scroll,{passive:true});addEventListener('resize',scroll);
try{if(!window.THREE)throw 0;ob=Orbit($('gl'),$('view'),LANE.map(id=>({id,col:HEX[id],at:AT[id]})),{calm,onFrame:lay});window.__ob=ob}catch(x){document.documentElement.classList.add('nogl')}
scroll();clock();all().then(scroll);
}
