/* 各站索引的讀取規則。改資料來源改這裡，版面在 app.js。 */
"use strict";
var E=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){
  return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});};
var T=function(s){return String(s==null?"":s).replace(/<[^>]*>/g,"");};
var TPE=function(d){return new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Taipei",
  year:"numeric",month:"2-digit",day:"2-digit"}).format(d);};
var CLK=function(d){return new Intl.DateTimeFormat("zh-TW",{timeZone:"Asia/Taipei",
  month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit",hour12:false}).format(d);};
var gap=function(a,b){return Math.round((Date.parse(b+"T00:00:00Z")-Date.parse(a+"T00:00:00Z"))/864e5);};
var addDays=function(s,n){var d=new Date(Date.parse(s+"T00:00:00Z")+n*864e5);return d.toISOString().slice(0,10);};
async function J(u){
  if(window.KB_SNAPSHOT&&window.KB_SNAPSHOT[u]) return window.KB_SNAPSHOT[u];
  var r=await fetch(u+(u.indexOf("?")<0?"?":"&")+"t="+Date.now(),{cache:"no-store"});
  if(!r.ok) throw new Error("HTTP "+r.status);
  return r.json();
}
function chips(a){
  if(!a||!a.length) return "";
  return '<div class="chips">'+a.map(function(x){return '<span class="tag">'+E(x)+"</span>";}).join("")+"</div>";
}
function sec(label,html){ return html? '<div><div class="lab">'+E(label)+"</div>"+html+"</div>" : ""; }
function num(v,d){ return (v==null||v==="")?"—":(typeof v==="number"?v.toFixed(d==null?1:d):E(v)); }
function arrow(d){
  var m={up:"▲",down:"▼",flat:"—",rise:"▲",fall:"▼","+":"▲","-":"▼","1":"▲","-1":"▼","0":"—"};
  var k=String(d==null?"":d).toLowerCase();
  return m[k]!=null? m[k] : E(d);
}
function pct(v){
  if(v==null||v==="") return "—";
  var n=Number(v); if(isNaN(n)) return E(v);
  return '<span class="'+(n>0?"up":n<0?"down":"")+'">'+(n>0?"+":"")+n.toFixed(2)+"%</span>";
}
function dates(a){ return (a||[]).map(function(x){return x.date;}).filter(Boolean); }

var KPI={};
var KINDS={timeseries:"走勢圖",grouped_bar:"長條圖",scatter:"散點圖",heatmap:"熱力圖",waterfall:"瀑布圖",range_area:"區間圖",gauge:"儀表圖"},DIMS={L1:"市場與情緒",L2:"資金與信用",L3:"基本面兌現"};
var SYS=[
 { id:"advisory", name:"星圖", en:"Asterism", full:"財經新聞日報", cad:"每日 07:30", cadence:"daily",
   site:"https://gundamnboy.github.io/advisory-rewrite/",
   load:async function(){
     var d=await J("https://gundamnboy.github.io/advisory-rewrite/data/index.json");
     var e=(d.days||[])[0]; if(!e) throw new Error("索引裡沒有任何一天");
     if(e.thermo!=null) KPI.thermo={v:e.thermo,prev:((d.days||[])[1]||{}).thermo};
     var m=[]; if(e.thermo!=null)m.push("溫度 "+e.thermo); if(e.cards!=null)m.push(e.cards+" 張卡");
     if(e.stamp)m.push(e.stamp);
     var snap=(e.snap||[]).length? "<table>"+(e.snap||[]).map(function(s){
       return "<tr><td>"+E(s.k)+'</td><td class="n">'+E(s.num)+'</td><td class="n">'+pct(s.chgPct)+"</td></tr>";}).join("")+"</table>":"";
     var pulse=(e.pulse||[]).length? "<table>"+(e.pulse||[]).map(function(p){
       return "<tr><td>"+E(p.k)+'</td><td class="n">'+arrow(p.dir)+"</td></tr>";}).join("")+"</table>":"";
     var watch=(e.watch||[]).length? '<ul class="list">'+(e.watch||[]).map(function(w){
       return "<li><b>"+E(w.d)+"</b>"+E(w.t)+"</li>";}).join("")+"</ul>":"";
     return {date:e.date, dates:dates(d.days), head:T(e.headline), meta:m.join(" · "), tags:e.threads,
       detail: sec("脈動",pulse)+sec("快照",snap)+sec("行事曆",watch)};
   }},
 { id:"chart", name:"顯影", en:"Exposure", full:"市場圖表日報", cad:"每日 11:30", cadence:"daily",
   site:"https://gundamnboy.github.io/chart-of-the-day/",
   load:async function(){
     var d=await J("https://gundamnboy.github.io/chart-of-the-day/data/index.json");
     var e=(d.days||[])[0]; if(!e) throw new Error("索引裡沒有任何一天");
     var m=[]; if(e.charts!=null)m.push(e.charts+" 張圖"); if(d.updatedLabel)m.push(d.updatedLabel);
     return {date:e.date, dates:dates(d.days), head:T(e.headline), meta:m.join(" · "), tags:e.themes,
       detail: sec("圖種",chips((e.kinds||[]).map(function(k){return KINDS[k]||k;})))};
   }},
 { id:"podcast", name:"弦外", en:"Overtone", full:"財經節目日報", cad:"每日 03:00", cadence:"daily",
   site:"https://gundamnboy.github.io/podcast-knowledge-digest/",
   load:async function(){
     var d=await J("https://gundamnboy.github.io/podcast-knowledge-digest/data/index.json");
     var e=(d.days||[])[0]; if(!e) throw new Error("索引裡沒有任何一天");
     var sh=e.shows||[];
     return {date:e.date, dates:dates(d.days),
       head:(e.episodeCount!=null?e.episodeCount+" 集："+sh.join("、"):T(e.label||"")),
       meta:[e.label, d.updatedLabel].filter(Boolean).join(" · "), tags:null, detail:""};
   }},
 { id:"bubble", name:"張力", en:"Tension", full:"AI 泡沫監測", cad:"每日", cadence:"daily",
   site:"https://gundamnboy.github.io/ai-bubble-monitor/",
   load:async function(){
     var d=await J("https://gundamnboy.github.io/ai-bubble-monitor/data.json");
     var built=(d.meta||{}).built; if(!built) throw new Error("data.json 沒有 meta.built");
     var zone=""; var zs=d.zones||[];
     for(var i=0;i<zs.length;i++){ if(d.composite<=zs[i].max){ zone=zs[i].label; break; } }
     if(!zone&&zs.length) zone=zs[zs.length-1].label;
     var dm=d.dimMeta||{}, dims=d.dims||{};
     var dt=Object.keys(dims).length? "<table>"+Object.keys(dims).map(function(k){
       return "<tr><td>"+E((dm[k]&&dm[k].name)||k)+'</td><td class="n">'+num(dims[k])+"</td></tr>";}).join("")+"</table>":"";
     var q=d.quadrant||{}, st=d.stage||{};
     var qt="<table>"+
       "<tr><td>熱度</td><td class=\"n\">"+num(q.heat)+"</td></tr>"+
       "<tr><td>支撐</td><td class=\"n\">"+num(q.support)+"</td></tr>"+
       (q.regime?"<tr><td>狀態</td><td class=\"n\">"+E(q.regime)+"</td></tr>":"")+"</table>";
     var trs=d.triggers||[], lit=trs.filter(function(t){return Number(t.state)>=1;}).length;
     var h=d.history||[];
     KPI.bubble={v:d.composite,zone:zone,prev:(h.length>1?h[h.length-2].composite:null),regime:q.regime,lit:lit,tot:trs.length};
     return {date:built, dates:dates(h), head:T(st.label||""), meta:["綜合 "+num(d.composite),zone].filter(Boolean).join(" · "), tags:null,
       detail: sec("構面",dt)+sec("象限",qt)+(trs.length?sec("觸發器",'<div class="sk">'+lit+" / "+trs.length+" 個亮燈</div>"):"")};
   }},
 { id:"convergence", name:"合流", en:"Confluence", full:"主題匯流週報", cad:"每週一 16:00", cadence:"weekly",
   site:"https://gundamnboy.github.io/convergence-weekly/",
   load:async function(){
     var d=await J("https://gundamnboy.github.io/convergence-weekly/data/index.json");
     var arr=d.issues||d.days||[], e=arr[0]; if(!e) throw new Error("索引裡沒有任何一期");
     var dims=e.dims||{};
     var dt=Object.keys(dims).length? "<table>"+Object.keys(dims).map(function(k){
       return "<tr><td>"+E(DIMS[k]||k)+'</td><td class="n">'+num(dims[k])+"</td></tr>";}).join("")+"</table>":"";
     var q=e.quadrant||{};
     var qt="<table>"+
       "<tr><td>台股熱度</td><td class=\"n\">"+num(e.twHeat)+"</td></tr>"+
       "<tr><td>階段</td><td class=\"n\">"+num(e.stage)+"</td></tr>"+
       "<tr><td>象限熱度</td><td class=\"n\">"+num(q.heat)+"</td></tr>"+
       "<tr><td>象限支撐</td><td class=\"n\">"+num(q.support)+"</td></tr>"+
       (e.trigLit!=null?"<tr><td>觸發點亮</td><td class=\"n\">"+E(e.trigLit)+"</td></tr>":"")+"</table>";
     if(e.twHeat!=null) KPI.tw={v:e.twHeat,issue:e.issue};
     return {date:e.date, dates:dates(arr), head:T(e.headline),
       meta:[(e.issue!=null?"第 "+e.issue+" 期":null),(e.composite!=null?"綜合 "+num(e.composite):null)].filter(Boolean).join(" · "), tags:null,
       detail: sec("構面",dt)+sec("量化",qt)};
   }},
 { id:"research", name:"層理", en:"Strata", full:"外資報告週報", cad:"每週日 23:00", cadence:"weekly",
   site:"https://gundamnboy.github.io/broker-research-digest/",
   load:async function(){
     var d=await J("https://gundamnboy.github.io/broker-research-digest/data/index.json");
     var e=(d.days||[])[0]; if(!e) throw new Error("索引裡沒有任何一期");
     var bk=e.brokers||{};
     var bt=Object.keys(bk).length? "<table>"+Object.keys(bk).map(function(k){
       return "<tr><td>"+E(k)+'</td><td class="n">'+E(bk[k])+"</td></tr>";}).join("")+"</table>":"";
     var it=(e.items||[]).length? '<ul class="list">'+(e.items||[]).map(function(x){
       return "<li><b>"+E(x.broker)+"</b>"+E(x.headline||x.title||x.slug)+"</li>";}).join("")+"</ul>":"";
     var rg=(e.range||[]).length===2? e.range[0]+" – "+e.range[1] : "";
     var first=(e.items||[])[0];
     return {date:e.date, dates:dates(d.days), head:first?T(first.headline||first.title):(rg?"涵蓋 "+rg:""),
       meta:[e.week,rg,(e.reports!=null?e.reports+" 份":null),
         (Object.keys(bk).length?Object.keys(bk).length+" 家":null)].filter(Boolean).join(" · "), tags:null,
       detail: sec("券商",bt)+sec("標籤",chips(e.tags))+sec("報告",it)};
   }},
 { id:"equity", name:"水準", en:"Benchmark", full:"美日個股研究", cad:"每日 07:30", cadence:"daily",
   site:"https://gundamnboy.github.io/equity-desk-site/",
   load:async function(){
     var d=await J("https://gundamnboy.github.io/equity-desk-site/data/index.json");
     var L=d.latest||{}; if(!d.checked) throw new Error("索引裡沒有 checked（每日監控日期）");
     var c=L.counts||{}, R=["買進","加碼","中立","減碼","賣出"];
     var ct="<table>"+R.map(function(k){return "<tr><td>"+E(k)+'</td><td class="n">'+E(c[k]==null?"—":c[k])+"</td></tr>";}).join("")+"</table>";
     var rc=(L.recent||[]).length? '<ul class="list">'+(L.recent||[]).map(function(x){
       return "<li><b>"+E(x.date)+" · "+E(x.kind)+"</b>"+E(x.t)+" "+E(x.rating)+(x.prev&&x.prev!==x.rating?"（原 "+E(x.prev)+"）":"")+(x.action?"："+E(x.action):"")+"</li>";}).join("")+"</ul>":"";
     var ev=(L.events||[]).length? '<ul class="list">'+(L.events||[]).map(function(x){
       return "<li><b>"+E(x.date)+"</b>"+E(x.t)+" "+E(x.label)+"</li>";}).join("")+"</ul>":"";
     return {date:d.checked, dates:dates(d.days), head:T(L.headline||""),
       meta:["美股 "+E(L.us)+" · 日股 "+E(L.jp), (d.updated?"最新報告 "+d.updated:null)].filter(Boolean).join(" · "), tags:null,
       detail: sec("評等分布",ct)+sec("最近一週",rc)+sec("重大事件待重新評估",ev)};
   }},
 { id:"fear", name:"測深", en:"Fathom", full:"市場壓力監測", cad:"週二到六 06:45", cadence:"weekday",
   site:"https://gundamnboy.github.io/fear-panel/",
   load:async function(){
     var d=await J("https://gundamnboy.github.io/fear-panel/data/index.json");
     var e=(d.days||[])[0]; if(!e) throw new Error("索引裡沒有任何一天");
     if(!d.checked) throw new Error("索引裡沒有 checked（每日更新日期）");
     var f=function(v){return (v==null||v==="")?"—":Number(v).toFixed(1)+"%";};
     var mk=function(n,x){x=x||{};return n+" "+f(x.dd)+(x.stress?"（壓力區）":"");};
     var qt="<table>"+[["台股",e.tw],["美股",e.us]].map(function(r){var x=r[1]||{};
       return "<tr><td>"+r[0]+'</td><td class="n">'+f(x.dd)+'</td><td class="n">一半 '+f(x.q50)+'</td><td class="n">一成 '+f(x.q10)+'</td><td class="n">部位 '+(x.risk==null?"—":x.risk)+"</td></tr>";}).join("")+"</table>";
     return {date:d.checked, dates:dates(d.days), head:T(e.headline||""),
       meta:[mk("台股",e.tw),mk("美股",e.us)].join(" · "), tags:e.stress,
       detail: sec("今天的變化",(e.alerts||[]).length?'<ul class="list">'+e.alerts.map(function(a){return "<li>"+E(a)+"</li>";}).join("")+"</ul>":'<div class="sk">沒有新的警示。</div>')+sec("距一年高點、再跌幅與等風險部位",qt)+sec("怎麼讀",'<div class="sk">一半、一成：20 個交易日內，有一半或一成機率跌得比這個數字更深。部位：美股放 100 時，震盪比較接近的金額。不是買賣訊號。</div>')};
   }},
 { id:"gauge", name:"稜線", en:"Ridgeline", full:"台灣景氣監測", cad:"每日 18:20", cadence:"daily",
   site:"https://gundamnboy.github.io/taiwan-gauge/",
   load:async function(){
     var d=await J("https://gundamnboy.github.io/taiwan-gauge/data/index.json");
     if(!d.updated) throw new Error("索引裡沒有 updated（更新時間）");
     var f=function(v){return (v==null||v==="")?"—":Number(v).toFixed(2)+"%";};
     var bad=(d.sources||0)-(d.sources_ok||0);
     var z=function(v){return v==null?"—":(v>=0?"+":"−")+Math.abs(v).toFixed(2);};
     var tb="<table>"+[["AI 活動指數",z(d.ai)],["非 AI 活動指數",z(d.non)],["GDP 估計"+(d.gdp_q?"（"+d.gdp_q+"）":""),d.gdp==null?"—":Number(d.gdp).toFixed(1)+"%"],["失業率",f(d.u)],["金融壓力指數"+(d.stress_level?"（"+d.stress_level+"）":""),d.stress==null?"—":Math.round(d.stress)+" / 100"],["金融情勢指數（正值偏緊）",z(d.fci)],[(d.risk_year||"明年 ")+"GDP 八成區間",d.risk_lo==null?"—":Number(d.risk_lo).toFixed(1)+"–"+Number(d.risk_hi).toFixed(1)+"%"],["有效利率（重貼現率 "+(d.rate==null?"—":d.rate)+"%）",f(d.rate_eff)],["下次理監事會再升半碼",d.hike_p==null?"—":"約 "+Math.round(d.hike_p)+"%"],["一年內景氣開始收縮",d.rec_year==null?"—":"約 "+Math.round(d.rec_year)+"%"],["CPI 年增率",f(d.cpi)],[(d.cpi_now_m?+d.cpi_now_m.slice(5)+" 月":"")+" CPI 即時預測",d.cpi_now==null?"—":f(d.cpi_now)],["截尾平均",f(d.trim)],["黏性物價",f(d.sticky)],["漲價廣度",d.wide==null?"—":Math.round(d.wide)+"%"]].map(function(r){
       return "<tr><td>"+r[0]+'</td><td class="n">'+r[1]+"</td></tr>";}).join("")+"</table>";
     return {date:d.updated.slice(0,10), dates:dates(d.days), head:T(d.headline||""),
       meta:["景氣 "+(d.growth_month||"—"), "物價 "+(d.month||"—"), bad>0?bad+" 個來源異常":"來源正常"].join(" · "), tags:null,
       detail: sec("重點",'<div class="sk">'+E(d.summary||"")+"</div>")+sec("主要讀數",tb)};
   }},
 { id:"horizon", name:"海天線", en:"Horizon", full:"台海風險監測", cad:"每日 10:43", cadence:"daily",
   site:"https://gundamnboy.github.io/horizon/",
   load:async function(){
     var d=await J("https://gundamnboy.github.io/horizon/data/index.json");
     if(!d.updated) throw new Error("索引裡沒有 updated（更新時間）");
     var bad=(d.sources||0)-(d.sources_ok||0), lit=d.lit||[];
     var f=function(v,n){return v==null?"—":Number(v).toFixed(n);};
     var pr=function(k,a,n,t){a=a||[];return "<tr><td>"+k+'</td><td class="n">'+f(a[0],n)+'</td><td class="n">'+t+" "+f(a[1],n)+"</td></tr>";};
     var tb="<table>"+pr("共機，架次／日",d.air,1,"去年")+pr("共艦與公務船，艘／日",d.ship,1,"去年")+pr("台灣海峽商船，艘／日",d.ts,0,"去年")+pr("呂宋海峽商船，艘／日",d.ls,0,"去年")+pr("美元兌台幣",d.twd,2,"警戒")+pr("美國高收益債利差，%",d.hy,2,"警戒")+pr("沒有回報位置的船，%",d.dark,0,"平均")+"</table>";
     var left=d.truce?gap(TPE(new Date()),d.truce):null;
     return {date:d.updated.slice(0,10), dates:dates(d.days), head:d.headline?"過去一年，"+T(d.headline):"",
       meta:["警戒線亮 "+lit.length+" / "+(d.lines||6), "執法第 "+(d.stage||"—")+" 階（共 5 階）", bad>0?bad+" 個來源沿用舊值":"來源正常"].join(" · "), tags:lit,
       detail: sec("主要讀數（海空活動是近 28 日平均）",tb)+sec("定位干擾",'<div class="sk">'+(d.gps?"台灣周邊有 "+E(d.gps)+" 格受到干擾。":"台灣周邊沒有受到干擾的格子。")+"</div>")+(left!=null&&left>=0?sec("倒數",'<div class="sk">美中貿易休兵還有 '+left+" 天到期。</div>"):"")};
   }},
 { id:"pulse", name:"地勢", en:"Relief", full:"台股成交地圖", cad:"週二到六 05:45", cadence:"weekday",
   site:"https://gundamnboy.github.io/tw-pulse/",
   load:async function(){
     var d=await J("https://gundamnboy.github.io/tw-pulse/data/public/index.json");
     var e=(d.days||[])[0], h=d.hero||{}; if(!e||!d.updated) throw new Error("索引裡沒有任何一天");
     var c=function(v){return v==null?"—":Number(v).toLocaleString("en-US");};
     var p=function(v){return v==null?"—":(v>0?"+":v<0?"−":"")+Math.abs(v).toFixed(1)+"%";};
     var md=function(s){return +s.slice(5,7)+" 月 "+(+s.slice(8,10))+" 日";};
     var tb=h.up==null?"":"<table>"+[["全市場成交",h.total>=1e4?(h.total/1e4).toFixed(1)+" 兆元":c(Math.round(h.total))+" 億元"],["上漲",c(h.up)+" 家"],["下跌",c(h.dn)+" 家"],["最強："+E(h.best.name),p(h.best.chg)],["最弱："+E(h.worst.name),p(h.worst.chg)],["前二十大成交占比",h.top20+"%"]].map(function(r){
       return "<tr><td>"+r[0]+'</td><td class="n">'+r[1]+"</td></tr>";}).join("")+"</table>";
     return {date:TPE(new Date(d.updated)), dates:dates(d.days), head:T(h.headline||e.headline||""),
       meta:[md(h.date||e.date)+"收盤", h.up==null?null:"漲 "+c(h.up)+" 家，跌 "+c(h.dn)+" 家"].filter(Boolean).join(" · "), tags:null,
       detail:sec("當天行情",tb)+sec("上櫃法人",'<div class="sk">'+E(e.summary||"")+"</div>")+((e.missing||[]).length?sec("還沒接上的資料",'<div class="sk">'+E(e.missing.join("、"))+"。</div>"):"")};
   }},
 { id:"tidemark", name:"潮信", en:"Tidemark", full:"資金景氣預測", cad:"每天 08:00", cadence:"daily",
   site:"https://gundamnboy.github.io/tidemark/",
   load:async function(){
     var d=await J("https://gundamnboy.github.io/tidemark/data/index.json");
     var h=d.hero; if(!h||!d.updated) throw new Error("索引裡沒有首屏資料");
     var p=function(v,n){return Number(v).toFixed(n==null?0:n).replace("-","−")+"%";};
     var mo=function(s){return s.slice(0,4)+" 年 "+(+s.slice(5,7))+" 月";};
     var tb="<table>"+[["台灣出口年增，現在",p(h.export.now)],[mo(h.export.target)+"估計",p(h.export.est)],["估計範圍",p(h.export.low)+" ～ "+p(h.export.high)],["聯準會利率，現在",p(h.fed.now,2)],[mo(h.fed.target)+"估計",p(h.fed.est,2)],[mo(h.cpi.target)+"美國 CPI 月增估計",p(h.cpi.est,1)]].map(function(r){
       return "<tr><td>"+r[0]+'</td><td class="n">'+r[1]+"</td></tr>";}).join("")+"</table>";
     return {date:d.updated.slice(0,10), dates:dates(d.days), head:T(h.title),
       meta:["資金"+d.funding_state,"聯準會"+d.fed_state,"市場震盪"+d.vol_state,d.sources_ok?null:"部分資料待補"].filter(Boolean).join(" · "), tags:null,
       detail:sec("重點",'<div class="sk">'+E(h.copy)+"</div>")+sec("預測",tb)};
   }}
];

/* 門面與主畫面版共用：各站顏色、依更新時刻排的順序 */
var HEX={advisory:'#4fb3e8',chart:'#ff7a1a',podcast:'#9b7cf0',bubble:'#ff8fab',convergence:'#ffd23f',research:'#17c284',equity:'#b8e04a',fear:'#ff4438',gauge:'#6f97ff',horizon:'#cfc4ea',pulse:'#fff6e4',tidemark:'#dfb584'};
var WALK=['podcast','pulse','fear','advisory','equity','tidemark','horizon','bubble','chart','convergence','gauge','research'];
var BRIEF={id:"brief",name:"初光",en:"First Light",full:"市場重點晨報",cadence:"daily",site:"https://gundamnboy.github.io/morning-brief/"};
var JST={up:["加強","up"],turn:["轉向","turn"],div:["背離","div"],new:["新增","new"],down:["減弱","down"]};
var clamp=function(x){x=Number(x);return isNaN(x)?0:Math.max(0,Math.min(100,x));};
var tv=function(t){return (t&&typeof t==="object")?t.v:t;};
function state(sys,date){
  var g=gap(date,TPE(new Date()));
  if(sys.cadence==="daily"){
    if(g<=0) return ["ok","今天"];
    if(g===1) return ["due","昨天的"];
    return ["warn","落後 "+g+" 天"];
  }
  if(sys.cadence==="weekday"){
    if(g<=0) return ["ok","今天"];
    var bd=0,x=date,k=0;
    while(x<TPE(new Date())&&k++<60){x=addDays(x,1);var w=new Date(x+"T00:00:00Z").getUTCDay();if(w>1)bd++;}
    if(bd<=0) return ["ok","最新"];
    if(bd===1) return ["due","前一交易日"];
    return ["warn","落後 "+bd+" 個交易日"];
  }
  if(g<=7) return ["ok","本期"];
  if(g<=10) return ["due","落後 "+g+" 天"];
  return ["warn","落後 "+g+" 天"];
}

