/* 每日門面：把 data.js 讀到的東西放上街景與色帶 */
"use strict";
{
const $=i=>document.getElementById(i),HEX={advisory:'#4fb3e8',chart:'#ff7a1a',podcast:'#9b7cf0',bubble:'#ff8fab',convergence:'#ffd23f',research:'#00a86b',equity:'#b8e04a',fear:'#e63946',gauge:'#5b86ff',horizon:'#cfc4ea',brief:'#2ec4b6'};
// 每日更新的站與時間（小時）；週更的站不放進時間軸的開關
const AT={podcast:3,fear:6.75,advisory:7.5,equity:7.5,brief:9,horizon:10+43/60,chart:11.5,gauge:18+20/60};
const cn=n=>n<=10?'零一二三四五六七八九十'[n]:String(n),R={},calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const now=()=>{const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Taipei',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date()).split(':');return(+p[0]%24)+p[1]/60},hm=h=>{const m=Math.round(h*60);return`${String(Math.floor(m/60)%24).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`};
const wd=()=>'日一二三四五六'[new Date(TPE(new Date())+'T00:00:00Z').getUTCDay()];
let street=null,scrub=null,sel=null;
const days=r=>{const t=TPE(new Date()),s=addDays(t,-13),h={};((r&&r.dates)||[]).forEach(x=>h[x]=1);return Array.from({length:14},(_,i)=>h[addDays(s,i)]?1:0)};
const label=(s,r)=>r.err?'抓不到':r.st[1];
/* ---- 街上的十個入口 ---- */
$('lane').innerHTML=SYS.map(s=>`<a class="lot" id="l-${s.id}" href="${s.site}" target="_blank" rel="noreferrer" style="--c:${HEX[s.id]}" data-id="${s.id}"><b>${E(s.name)}</b><span class="vh2" id="ls-${s.id}">讀取中</span></a>`).join('');
const pick=id=>{sel=id;SYS.forEach(s=>$('l-'+s.id).classList.toggle('on',s.id===id));street&&street.hot(SYS.findIndex(s=>s.id===id));cap()};
const touch=matchMedia('(hover:none)').matches;
document.querySelectorAll('.lot').forEach(a=>{const id=a.dataset.id;
 a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')pick(id)});a.addEventListener('focus',()=>pick(id));
 a.addEventListener('click',e=>{if(touch&&sel!==id){e.preventDefault();pick(id)}})});
$('view').addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!$('view').contains(document.activeElement))pick(null)});
function cap(){const s=SYS.find(x=>x.id===sel),c=$('cap');
 if(!s){const t=scrub==null?null:SYS.filter(x=>AT[x.id]!=null&&AT[x.id]<=scrub).length,dn=SYS.filter(x=>AT[x.id]!=null).length;
  c.innerHTML=scrub==null?`<p class="cl">一棟樓是一個站。<br class="mb">14 扇窗是近 14 天，亮燈代表那天有更新。</p>`:`<p class="cl">${hm(scrub)}，每天更新的 ${dn} 站裡，${t===dn?'全部更新完':t?`有 ${t} 站更新了`:'還沒有站更新'}。</p>`;return}
 const r=R[s.id];c.innerHTML=`<p class="cn"><i style="background:${HEX[s.id]}"></i><b>${E(s.name)}</b><span>${E(s.cad)}</span><span>${r?E(label(s,r)):'讀取中'}</span></p><p class="ch">${r?E(r.err?'讀不到這一站的索引：'+r.msg:r.head):''}</p>${touch?`<a class="go" href="${s.site}" target="_blank" rel="noreferrer">打開${/^[A-Za-z]/.test(s.name)?' ':''}${E(s.name)}</a>`:''}`}
/* ---- 色帶 ---- */
$('bands').innerHTML=SYS.map(s=>`<article class="b" id="b-${s.id}" style="--c:${HEX[s.id]}"><div class="bi"><h3><a href="${s.site}" target="_blank" rel="noreferrer">${E(s.name)}</a></h3><div class="bt"><p class="bh">讀取中</p><p class="bm"></p><details hidden><summary>看摘要</summary><div class="bd"></div></details></div><div class="bs"><b>讀取中</b><span>${E(s.cad)}</span><div class="dots" aria-hidden="true"></div></div></div></article>`).join('');
function band(s){const r=R[s.id],b=$('b-'+s.id),q=x=>b.querySelector(x);b.classList.toggle('late',!r.err&&r.st[0]==='warn');b.classList.toggle('bad',!!r.err);
 q('.bh').textContent=r.err?'讀不到這一站的索引。先按重新整理；還是不行，就點站名看原站有沒有更新。':r.head||'這一期沒有標題';
 q('.bh').classList.toggle('long',(r.head||'').length>70);
 q('.bm').innerHTML=(r.err?[r.msg]:(r.meta||'').split(' · ').filter(Boolean)).map(x=>`<span>${E(x)}</span>`).join('');
 const d=q('details'),tg=(r.tags||[]).filter(Boolean),x=(tg.length?sec('主題',chips(tg)):'')+(r.detail||'');d.hidden=!x||!!r.err;q('.bd').innerHTML=x;
 q('.bs b').textContent=label(s,r);q('.bs span').textContent=r.date?`${+r.date.slice(5,7)} 月 ${+r.date.slice(8)} 日`:s.cad;
 q('.dots').innerHTML=days(r).map(v=>`<i class="${v?'on':''}"></i>`).join('');$('ls-'+s.id).textContent=label(s,r)+'。'+(r.head||'')}
/* ---- 總結 ---- */
function verdict(){const d=SYS.filter(s=>R[s.id]),n=SYS.length,late=d.filter(s=>!R[s.id].err&&R[s.id].st[0]==='warn'),bad=d.filter(s=>R[s.id].err);
 $('verdict').textContent=d.length<n?`已讀到 ${d.length} 站，共 ${n} 站`:!late.length&&!bad.length?`${cn(n)}站都是最新的`:[`${n-late.length-bad.length} 站正常`,...late.map(s=>`${s.name}${R[s.id].st[1]}`),...bad.map(s=>`${s.name}抓不到`)].join('，')}
function kpi(){const t=KPI.thermo,b=KPI.bubble,w=KPI.tw,L=[];
 if(b){L.push(['泡沫綜合分數',num(b.v),b.zone]);if(b.regime)L.push(['泡沫象限',b.regime.split('（')[0],(b.regime.split('（')[1]||'').replace('）','')]);L.push(['泡沫觸發器亮燈',`${b.lit}／${b.tot}`,''])}
 if(w)L.push(['台股熱度',num(w.v),`匯流週報第 ${w.issue} 期`]);
 $('kpi').innerHTML=L.map(x=>`<div><dt>${E(x[0])}</dt><dd>${E(x[1])}</dd><small>${E(x[2]||'')}</small></div>`).join('')}
/* ---- 晨報 ---- */
async function brief(){try{const d=await J(BRIEF.site+'data/index.json'),e=(d.days||[])[0];if(!e)throw new Error('索引裡沒有任何一天');
  const h=T(e.headline||''),k=h.search(/[：:]/),st=state(BRIEF,e.date);R.brief={date:e.date,dates:dates(d.days),st};
  $('h1').innerHTML=k>5&&k<26?`<span>${E(h.slice(0,k))}</span><span class="h2nd">${E(h.slice(k+1))}</span>`:`<span class="${h.length>24?'h2nd':''}">${E(h)}</span>`;
  $('bdate').textContent=`${+e.date.slice(5,7)} 月 ${+e.date.slice(8)} 日晨報`+(st[0]==='ok'?'':`，${st[1]}`);
  const v=tv(e.thermo),p=tv(((d.days||[])[1]||{}).thermo);if(v!=null){$('tv').textContent=v;$('tfill').style.height=clamp(v)+'%';$('tnote').textContent='0 最冷，100 最熱。'+(p!=null?(v===p?'和前一期相同。':`前一期是 ${p}，這期${v>p?'升':'降'}了 ${Math.abs(v-p)}。`):'')}
  $('js').innerHTML=(e.judgments||[]).map(j=>{const s=JST[j.status]||[j.status,''];return`<li class="${E(s[1])}"><span>${E(j.short)}</span><em>${E(s[0])}</em></li>`}).join('')||'<li><span>這一期沒有判斷</span></li>'}
 catch(x){R.brief={err:true};$('h1').innerHTML='<span class="h2nd">晨報讀不到，先看街上的十個站</span>';$('bdate').textContent=String(x&&x.message||x);$('js').innerHTML='<li><span>晨報的索引讀不到，請按重新整理。</span></li>'}}
/* ---- 開關與窗 ---- */
const OPEN={ok:1,due:.5,warn:0};
function doors(){if(!street)return;SYS.forEach(s=>{const r=R[s.id];let o=!r||r.err?0:OPEN[r.st[0]],w=r?days(r):null;if(scrub!=null&&r&&!r.err&&AT[s.id]!=null){const up=scrub>=AT[s.id];o=up?1:.42;w=w.slice();w[13]=up?1:0}street.state(s.id,{open:o,days:w})})}
async function one(s){try{const r=await s.load();r.st=state(s,r.date);R[s.id]=r}catch(x){R[s.id]={err:true,msg:x instanceof TypeError?'連線失敗，或瀏覽器擋掉了讀取。':String(x&&x.message||x),dates:[]}}band(s);verdict();kpi();doors();if(sel===s.id)cap()}
async function all(){KPI={};SYS.forEach(s=>delete R[s.id]);verdict();$('rf').disabled=true;await Promise.all([brief().then(()=>street&&street.size()),...SYS.map(one)]);$('rf').disabled=false;$('read').textContent=`${hm(now())} 讀取`}
/* ---- 時間軸 ---- */
const G={};[['brief','三庫合一晨報'],...SYS.map(s=>[s.id,s.name])].forEach(([i,n])=>{if(AT[i]!=null)(G[AT[i]]=G[AT[i]]||[]).push([i,n])});
$('ticks').innerHTML=Object.keys(G).map(h=>`<span style="left:${h/24*100}%" title="${hm(+h)} ${G[h].map(x=>E(x[1])).join('、')}">${G[h].map(x=>`<i style="background:${HEX[x[0]]}"></i>`).join('')}</span>`).join('');
const rg=$('rg');function clock(){const h=scrub==null?now():scrub;$('ck').textContent=scrub==null?`週${wd()} ${hm(h)}`:hm(h);rg.value=h;rg.setAttribute('aria-valuetext',hm(h));document.querySelector('.tl').style.setProperty('--p',h/24*100+'%');$('back').hidden=scrub==null;street&&street.time(h);if(!street)css(null)}
rg.addEventListener('input',()=>{scrub=+rg.value;clock();doors();cap()});$('back').addEventListener('click',()=>{scrub=null;clock();doors();cap()});
setInterval(()=>{if(scrub==null)clock()},30000);
const root=document.documentElement;function css(k){if(!k)return;const s=root.style;s.setProperty('--sky0',k.sky0);s.setProperty('--sky1',k.sky1);s.setProperty('--ink',k.ink);root.classList.toggle('night',k.dark)}
/* ---- 啟動 ---- */
$('rf').addEventListener('click',all);let hid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)hid=Date.now();else{clock();if(hid&&Date.now()-hid>6e5)all()}});
const start=()=>{try{if(!window.THREE)throw 0;street=Street($('gl'),SYS.map(s=>({id:s.id,name:s.name,col:HEX[s.id]})),{onLook:css,margins(){const v=$('view').getBoundingClientRect();return[document.querySelector('.lead').getBoundingClientRect().bottom-v.top,document.querySelector('.tl').offsetHeight+(innerWidth<900?$('cap').offsetHeight:0)+14]},onSize(z){const L=$('lane'),w=$('scroll');L.style.width=Math.max(z.width,w.clientWidth)+'px';root.style.setProperty('--base',z.base+'px');z.b.forEach((b,i)=>{const a=L.children[i];a.style.left=b.x+'px';a.style.width=b.w+'px';a.style.height=b.h+'px'})}});window.__st=street;$('scroll').addEventListener('scroll',()=>street.pan($('scroll').scrollLeft),{passive:true})}
 catch(x){root.classList.add('nogl')}clock();doors();cap()};
all();const F=document.fonts;Promise.race([Promise.all([F.load('90px "WDXL Lubrifont TC"',SYS.map(s=>s.name).join('')),F.ready]),new Promise(r=>setTimeout(r,3500))]).then(start,start);
}
