// GEO STUDY 本体
{
const $=id=>document.getElementById(id);
// 国旗の画像：flags.js にまとめたものを使う（読めなかったときだけファイルを使う）
const flagCache={};
const flagURL=a=>{const s=window.FLAGS&&window.FLAGS[a];if(s)return flagCache[a]||(flagCache[a]="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s));return (a<"kr"?"flags1/":"flags2/")+a+".svg"};
const ROUND=10, DAILY=5;
const PD=window.PlateDraw;
const C=window.COUNTRIES.map(([a,id,ja,reg,drive,tip])=>({a,id,ja,reg,drive,tip}));
const byA=new Map(C.map(c=>[c.a,c]));
const WB=window.WORLDC.by; // 収録国以外も入った、世界の国の一覧
const byNum=new Map(C.filter(c=>c.id).map(c=>[c.id,c.a]));
// 小さい国・島は点で表示（タップしやすくする）
const TINY=new Set(["ad","mc","sm","li","mt","sg","hk","mo","gi","cx","cc","je","im","cw","vi","gu","mp","as","st","lu","mu","re","bm","pm","mq","sj","ax"]);
const PTS={gi:[-5.35,36.14],cx:[105.63,-10.49],cc:[96.83,-12.17],re:[55.53,-21.12],mq:[-61.02,14.64],sj:[15.65,78.22],mu:[57.55,-20.25],bm:[-64.75,32.3],pm:[-56.2,46.9],ax:[19.95,60.2]};
// 収録外で、国名を出さない地域
const NOLABEL=new Set(["Siachen Glacier","Indian Ocean Ter.","Heard I. and McDonald Is.","Fr. S. Antarctic Lands","Br. Indian Ocean Ter."]);

// ナンバー編の問題一覧（国×型）。見た目が同じ組み合わせはどれを選んでも正解
const PQ=[];
for(const c of C){(window.PLATES[c.a]||[]).forEach((v,i)=>{
  const front=v.f==="same"?v.r:v.f;
  PQ.push({m:"plate",a:c.a,i,v,front,key:PD.lookKey(v.r)+"|"+PD.lookKey(front)});
})}
const sameLook=new Map();
for(const q of PQ){if(!sameLook.has(q.key))sameLook.set(q.key,new Set());sameLook.get(q.key).add(q.a)}
const FQ=C.map(c=>({m:"flag",a:c.a}));
// 国旗が同じ国（例：モナコとインドネシア）は、国旗編ではどれを選んでも正解
const sameFlag=new Map();{const g=new Map();for(const c of C){const k=(window.FLAGS&&window.FLAGS[c.a])||c.a;if(!g.has(k))g.set(k,new Set());g.get(k).add(c.a)}for(const grp of [["no","sj"],["mc","id"],["fr","re","pm"]]){const ks=grp.filter(a=>byA.has(a)).map(a=>(window.FLAGS&&window.FLAGS[a])||a);const u=new Set(grp.filter(a=>byA.has(a)));for(const k of ks){for(const a of g.get(k)||[])u.add(a);g.set(k,u)}}
  for(const s of g.values())for(const a of s)sameFlag.set(a,s)}
const flagSet=a=>sameFlag.get(a)||new Set([a]);
// ボラード・道路・標識・電柱編（feat.js）。10か国そろうまでは準備中
const FEATM=Object.keys(window.FEAT_ED||{}),FEAT_MIN=10,FT={};
for(const m of FEATM)FT[m]=[];
(window.FEAT||[]).forEach((f,i)=>{if(FT[f.m]&&(f.ok||window.FEAT_ED[f.m].text))FT[f.m].push( /* 写真で確認済みの図だけ出題する */{m:f.m,a:f.a,set:new Set(f.set),id:f.m+"|"+f.a+"|"+i,svg:f.svg,img:f.img,text:f.text,expl:f.expl,memo:f.memo})});
const isFeat=m=>FEATM.includes(m);
// 地域・首都編（capitals.js）
const CQ=[];for(const c of C)(window.CAPS&&window.CAPS[c.a]||[]).forEach(([nm,kind,ex],i)=>CQ.push({m:"cap",a:c.a,set:new Set([c.a]),text:nm,expl:`${nm}（${kind}）：${ex}`,id:"cap|"+c.a+"|"+i}));
const featReady=m=>FT[m].length>=FEAT_MIN; // 10問そろったら遊べる

const MODES={flag:{name:"国旗編",q:"どこの国？",total:C.length},plate:{name:"ナンバー編",q:"どこの国のナンバー？",total:C.filter(c=>window.PLATES[c.a]).length},lang:{name:"文字編",q:"どこの国の文字？",total:0,unit:"問"}};
MODES.cap={name:"地域・首都編",q:"どこの国？",total:new Set(CQ.map(q=>q.a)).size,unit:"問"};
for(const m of FEATM)MODES[m]={name:window.FEAT_ED[m].name,q:window.FEAT_ED[m].q,total:new Set(FT[m].flatMap(q=>[...q.set])).size,unit:"問"};

// 文字・言語編：選んだときだけデータを読み込む
let LQ=null;
const LANG_FILES=["chars.js?v=1.8.4"];
function loadLang(){
  if(LQ)return Promise.resolve();
  if(loadLang.p)return loadLang.p;
  // 読み込む順番を固定する（順番が変わると、対戦で人によって問題がずれるため）
  window.LANG=[];
  loadLang.p=LANG_FILES.reduce((pr,f)=>pr.then(()=>new Promise((res,rej)=>{const sc=document.createElement("script");sc.src=f;sc.onload=res;sc.onerror=rej;document.head.append(sc)})),Promise.resolve())
    .then(()=>{
      LQ=[];
      for(const l of window.LANG||[])for(const [kind,text,expl,ov] of l.items){
        const set=new Set((ov||l.set).filter(a=>byA.has(a)));
        LQ.push({m:"lang",id:l.name+"|"+text,a:[...set][0],set,kind,text,expl,lang:l.name});
      }
      MODES.lang.total=new Set(LQ.flatMap(q=>[...q.set])).size;
    });
  loadLang.p.catch(()=>{loadLang.p=null});
  return loadLang.p;
}
const missKey=q=>q.m==="lang"||q.m==="cap"||isFeat(q.m)?q.id:q.a;

// 記録（このブラウザの中だけに保存）
let store={col:{flag:[],plate:[]},best:{flag:{combo:0,score:0},plate:{combo:0,score:0}},miss:{flag:{},plate:{}},daily:{}};
try{
  const s=JSON.parse(localStorage.getItem("kuniate-v2")||"null");
  if(s)store=Object.assign(store,s);
  else{const o=JSON.parse(localStorage.getItem("kuniate-flag-v1")||"null");
    if(o){store.col.flag=o.got||[];store.best.flag={combo:o.bestCombo||0,score:o.bestScore||0}}}
}catch(e){}
store.miss=store.miss||{};
for(const m of Object.keys(MODES)){store.col[m]=store.col[m]||[];store.best[m]=store.best[m]||{combo:0,score:0};store.miss[m]=store.miss[m]||{}}
store.daily=store.daily||{};
// プロフィール用の成績
store.prof=Object.assign({n:0,ok:0,plays:0,wins:0,combo:0,c:{}},store.prof||{});
const PF=store.prof;
// 連勝：r＝誰かと（rm＝最高）、f＝フレンド（fm＝最高）、p＝とちゅうの試合（にげたら負けにする）、t＝最後に変わった時刻
store.ws=Object.assign({r:0,rm:0,f:0,fm:0,p:null,t:0},store.ws||{});
const WS=store.ws;
function wsSet(k,won){if(won===null)return;const m=k+"m";WS[k]=won?WS[k]+1:0;WS[m]=Math.max(WS[m],WS[k]);WS.t=Date.now()}
function wsBegin(k,code){if(WS.p&&WS.p.code!==code)wsSet(WS.p.k,false);WS.p={k,code};save()}
function wsFinish(won){if(!WS.p)return;wsSet(WS.p.k,won);WS.p=null;save()} // won：勝ち true・負け false・相打ち null
if(!store.icon)store.icon="🌏";
function addHist(k,r,ok){store.hist=(store.hist||[]);const d=new Date();store.hist.unshift({k,r,ok:!!ok,d:`${d.getMonth()+1}/${d.getDate()}`});store.hist.length=Math.min(store.hist.length,5);save()}
function recAns(a,ok){if(!a||!byA.has(a)||isReg(mode))return;PF.n++;if(ok)PF.ok++;const c=PF.c[a]||(PF.c[a]=[0,0]);c[0]++;if(ok)c[1]++}
// 豆知識：1か国に3つあるうちの1つ
// 覚え方：国旗は国ごと、日本編は問題ごと、ほかの図は図ごと
const memoOf=(q,a)=>q.m==="flag"?window.MEMO.flag[a||q.a]||"":q.m==="jreg"?window.MEMO.jreg[+String(q.id).split("|")[1]]||"":q.m==="cap"?window.MEMO.cap[q.a]||"":q.m==="lang"?window.MEMO.lang[q.lang]||"":q.memo||"";
function setMemo(t){const m=$("rmemo");m.hidden=!t;m.querySelector("span").textContent=t}
const trv=a=>{const t=window.TRIVIA&&window.TRIVIA[a];return t?"💡 豆知識："+t[Math.random()*t.length|0]:""};
const save=()=>{try{localStorage.setItem("kuniate-v2",JSON.stringify(store))}catch(e){}if(window.GSX&&GSX.saved)GSX.saved()};
const gev=(k,o)=>{try{if(window.GSX&&GSX.ev)GSX.ev(k,o)}catch(e){console.error(e)}};
const weak=m=>Object.keys(store.miss[m]).filter(a=>store.miss[m][a]>=2);
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};

let MAPFX=""; // ハプニング「地図がへん」：flip＝左右反転、up＝逆さま
let mode="flag";
const svg=d3.select("#map"),root=svg.append("g");
let feats=[],featByA=new Map(),proj,path,W=0,H=0,K=1,coastMesh=null;
// 動かしている間は位置だけ変える。指を離したら線の太さ・国名・地図の細かさ・画面外の国を整える
let zEndT=0;
const zoom=d3.zoom().scaleExtent([1,40]).on("zoom",e=>{root.attr("transform",e.transform);K=e.transform.k}).on("end",()=>{clearTimeout(zEndT);zEndT=setTimeout(settle,30)});
function settle(){
  const t=d3.zoomTransform(svg.node());K=t.k;
  root.style("--iz",1/K);
  setLOD(K<2.2?0:1);cull(t);sizeMarkers();placeLabels();
  root.select(".grat").style("display",K>=3?"none":null); // 経緯線は拡大時にとても重くなるので隠す
}
// 地図の細かさ：0＝粗い（世界全体）、1＝細かい（拡大時）
let LOD=-1;
function setLOD(l){if(l===LOD)return;LOD=l;for(const n of landNodes)n.setAttribute("d",l?n.__hi:n.__lo)}
// 画面の外の国は描かない（大きく拡大したときだけ）
function cull(t){
  const mw=W/t.k,mh=H/t.k; // 動かしても切れないよう、画面1枚分の余白をとる
  const x0=-t.x/t.k-mw,y0=-t.y/t.k-mh,x1=(W-t.x)/t.k+mw,y1=(H-t.y)/t.k+mh,on=t.k>=2.2;
  for(const n of landNodes){const b=n.__bb,vis=!on||!(b[1][0]<x0||b[0][0]>x1||b[1][1]<y0||b[0][1]>y1);if(vis!==n.__vis){n.__vis=vis;n.style.display=vis?"":"none"}}
}
// 点をまびいて粗い地図を作る（画面上で tol ピクセルより近い点は省く）
function thinPath(tol){
  const t2=tol*tol;
  return d3.geoPath({stream:s=>proj.stream({
    point(x,y){if(this.f||(x-this.x)*(x-this.x)+(y-this.y)*(y-this.y)>=t2){this.f=0;this.x=x;this.y=y;s.point(x,y)}},
    lineStart(){this.f=1;s.lineStart()},lineEnd(){s.lineEnd()},
    polygonStart(){s.polygonStart()},polygonEnd(){s.polygonEnd()},sphere(){s.sphere()}})});
}
let landNodes=[];
svg.call(zoom).on("dblclick.zoom",null);

let st={playing:false,locked:false,kind:"normal",base:"flag",qs:[],i:0,score:0,combo:0,max:0,news:0,res:[]};

function largestPart(f){
  if(f.geometry.type!=="MultiPolygon")return f;
  let best=null,ba=-1;
  for(const p of f.geometry.coordinates){const g={type:"Polygon",coordinates:p};const a=d3.geoArea(g);if(a>ba){ba=a;best=g}}
  return {type:"Feature",geometry:best};
}

// ---- 地図の図法：メルカトル（本家の右下の地図と同じ見え方） ----
// 北と南は、上下にどこまでも伸びるので約85度で切る（世界全体がほぼ正方形になる）。南極は、いちばん下の帯
const MLAT=85.0511;
// 世界の横幅を w にそろえた図法。(cx,cy) が経度0・赤道の場所
const merc=(w,cx,cy)=>d3.geoMercator().scale(w/(2*Math.PI)).translate([cx,cy]);
// 国の中心。南極は重心が南極点（地図の外）になるので、帯の中ほどにする
const geoCen=f=>f.id==="010"?[20,-78]:d3.geoCentroid(largestPart(f));
function draw(){
  const box=$("box");W=box.clientWidth;H=box.clientHeight;
  if(!W||!H)return; // ホーム画面では地図を隠しているので描かない
  svg.attr("viewBox",`0 0 ${W} ${H}`);
  if(isReg(mode)&&MAPS[mode])return drawJP();
  proj=merc(W-12,W/2,H/2);if(MAPFX==="flip")proj.reflectX(true);if(MAPFX==="up")proj.angle(180);
  path=d3.geoPath(proj);
  root.selectAll("*").remove();$("rgBar").innerHTML="";
  mapDefs();
  root.append("path").attr("class","sphere").attr("d",path({type:"Sphere"}));
  root.append("path").attr("class","grat").attr("d",path(d3.geoGraticule10()));
  if(false&&coastMesh)root.append("path").attr("class","coast").attr("d",path(coastMesh));
  const lo=thinPath(0.9);
  landNodes=root.append("g").attr("class","land").selectAll("path.c").data(feats).join("path")
    .attr("class",f=>byNum.get(f.id)?"c":"c out")
    .each(function(f){this.__hi=path(f);this.__lo=lo(f)||this.__hi;this.__bb=path.bounds(f);this.__vis=true})
    .attr("data-a",f=>byNum.get(f.id)||"").attr("data-f",f=>f.id||f.properties.name)
    .on("click",(e,f)=>pick(byNum.get(f.id)||null,outName(f),f.id||f.properties.name)).nodes();
  LOD=-1;
  const mk=C.filter(c=>TINY.has(c.a)).map(c=>{
    const f=featByA.get(c.a);
    const p=PTS[c.a]||geoCen(f);
    return {c,xy:proj(p)};
  });
  const g=root.selectAll("g.mk").data(mk).join("g").attr("class","mk").attr("data-a",d=>d.c.a)
    .attr("transform",d=>`translate(${d.xy[0]},${d.xy[1]})`)
    .on("click",(e,d)=>{e.stopPropagation();pick(d.c.a,null,null)});
  g.append("circle").attr("class","hit");
  g.append("circle").attr("class","dot");
  // 国名ラベル：拡大するほど、大きい国から順に表示。収録外の国は薄く
  const lb=[];
  for(const c of C){
    const f=featByA.get(c.a);
    if(TINY.has(c.a)){const p=PTS[c.a]||geoCen(f);lb.push({name:c.ja,xy:proj(p),area:0,tiny:1});continue}
    if(!f)continue;
    const part=largestPart(f);lb.push({name:c.ja,xy:proj(geoCen(f)),area:path.area(part)});
  }
  for(const f of feats){
    if(byNum.get(f.id)||NOLABEL.has(f.properties.name))continue;
    const part=largestPart(f);lb.push({name:outName(f),xy:proj(geoCen(f)),area:path.area(part),out:1});
  }
  const pri=d=>d.tiny?-1:d.area*(d.out?0.4:1);lb.sort((a,b)=>pri(b)-pri(a));
  root.append("g").attr("class","pins");root.append("g").attr("class","rings");
  lblNodes=root.selectAll("text.lbl").data(lb).join("text").attr("class",d=>d.out?"lbl out":"lbl")
    .attr("text-anchor",d=>d.tiny?"start":"middle").text(d=>d.name).nodes();
  // いちばん引くと、南極の帯まで全部入る
  const wb=path.bounds({type:"Sphere"});
  svg.call(zoom.scaleExtent([Math.min(1,(H-12)/(wb[1][1]-wb[0][1])),40]).translateExtent([[-W*.3,wb[0][1]-H*.3],[W*1.3,wb[1][1]+H*.3]]).extent([[0,0],[W,H]]));
  svg.call(zoom.transform,homeT());
  paint();settle();
}
// 詳細編：地図の読みこみと、地方の地図を描く部品
const MAPS={},JADJ={hk:["th"],th:["hk","kt","cb"],kt:["th","cb"],cb:["th","kt","kk"],kk:["cb","cg","sk"],cg:["kk","sk","ks"],sk:["kk","cg","ks"],ks:["cg","sk"]};
function jLoad(id="jreg"){if(MAPS[id])return Promise.resolve(MAPS[id]);return fetch(DETAIL[id].file+"?v=1.8.4").then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(t=>(MAPS[id]=t))}
function regGeo(id,Wd,Hd){const t=MAPS[id],R=DETAIL[id],features=topojson.feature(t,t.objects.pref).features;
  const fit={type:"FeatureCollection",features:R.flat?features.filter(f=>f.id!=="13"):features}; // 東京の遠い島々（小笠原など）は枠の外
  const pj=R.flat?d3.geoIdentity():d3.geoMercator().rotate([-d3.geoCentroid(fit)[0],0]);
  pj.fitExtent([[10,10],[Wd-10,Hd-10]],fit);const pp=d3.geoPath(pj),xy={};
  for(const r of Object.keys(R.names)){const cs=features.filter(f=>f.properties.r===r).map(f=>{ // いちばん大きい島（かたまり）に名前を置く
      const g=f.geometry,ps=g.type==="MultiPolygon"?g.coordinates.map(c=>({type:"Polygon",coordinates:c})):[g];
      const big=ps.reduce((a,b)=>pp.area(b)>pp.area(a)?b:a);return [pp.centroid(R.flat?f:big),pp.area(R.flat?f:big)]}),A=d3.sum(cs,c=>c[1]);
    xy[r]=[d3.sum(cs,c=>c[0][0]*c[1])/A,d3.sum(cs,c=>c[0][1]*c[1])/A]}
  return {features,pp,xy,border:topojson.mesh(t,t.objects.pref,(a,b)=>a!==b&&a.properties.r!==b.properties.r)}}
// 対戦用：押すとその地方を選ぶ
let JRC={};
function drawJP(){
  const R=DETAIL[mode],g=regGeo(mode,W,Math.max(240,H-150));proj=d3.geoIdentity();path=g.pp;
  root.selectAll("*").remove();mapDefs();
  root.append("rect").attr("class","sphere").attr("x",-W).attr("y",-H).attr("width",W*3).attr("height",H*3);
  landNodes=root.append("g").attr("class","land").selectAll("path.c").data(g.features).join("path").attr("class","c").attr("data-a",f=>f.properties.r)
    .each(function(f){this.__hi=this.__lo=path(f);this.__bb=path.bounds(f);this.__vis=true})
    .on("click",(e,f)=>pick(f.properties.r,null,null)).nodes();
  LOD=-1;
  root.append("path").attr("class","jpb").attr("d",path(g.border));
  $("rgBar").innerHTML=Object.entries(R.names).map(([r,n])=>`<button data-r="${r}">${escH(n)}</button>`).join("");
  for(const b of $("rgBar").children)b.onclick=()=>pick(b.dataset.r,null,null);
  JRC=g.xy;const lb=Object.keys(R.names).map(r=>({name:R.names[r],xy:g.xy[r],area:1e9}));
  root.append("g").attr("class","pins");root.append("g").attr("class","rings");
  lblNodes=root.selectAll("text.lbl").data(lb).join("text").attr("class","lbl").attr("text-anchor","middle").text(d=>d.name).nodes();
  svg.call(zoom.scaleExtent([1,40]).translateExtent([[-W*.3,-H*.3],[W*1.3,H*1.3]]).extent([[0,0],[W,H]]));
  svg.call(zoom.transform,d3.zoomIdentity);
  settle();
}
const nameOf=a=>isReg(mode)?(DETAIL[mode].names[a]||a):((byA.get(a)||{}).ja||a); // 地方のコード（th・hkなど）は国コードと重なるので、詳細編のときは地方名を使う
// 海の波模様・陸のグラデーション・光の効果
function mapDefs(){
  if(svg.select("defs").size())return;
  const d=svg.insert("defs",":first-child");
  // 海：中心が明るい紺のグラデーション（模様なしで軽く）
  const sg=d.append("radialGradient").attr("id","seaG").attr("cx","50%").attr("cy","42%").attr("r","70%");
  [["0","var(--sea1,#34557f)"],["0.6","var(--sea2m,#22395d)"],["1","var(--sea3,#172843)"]].forEach(([o,c])=>sg.append("stop").attr("offset",o).style("stop-color",c));
}
// 地図で国をえらぶ（GUESSで決定）
let sel=null;
function canPick(){
  if(RC&&RC.on)return raceCan();
  if(B&&B.on){if(B.qdone||B.me.out||B.locked.has(B.me))return false;const t=bEl();return t>=0&&t<=QT&&(B.rt?B.qs!==undefined:!!B.t0)}
  return st.playing&&!st.locked;
}
function pick(a,eng,fid){
  if(!canPick())return;
  sel={a,eng,fid};
  root.selectAll(".sel").classed("sel",false);
  for(const b of $("rgBar").children)b.className=b.dataset.r===a?"sel":"";
  if(a)root.selectAll(`[data-a="${a}"]`).classed("sel",true);else root.selectAll("path.c").filter(function(){return this.dataset.f==String(fid)}).classed("sel",true);
  const name=a?nameOf(a):(eng||"収録外の国");
  $("guessLbl").innerHTML="";const b=document.createElement("b");b.textContent=name;$("guessLbl").append("選択中：",b);
  $("guessBtn").disabled=false;FX.SFX.tap();
}
function clearSel(){sel=null;for(const b of $("rgBar").children)b.className="";root.selectAll(".sel").classed("sel",false);$("guessLbl").textContent="国をえらんでください";$("guessBtn").disabled=true}
function doGuess(){if(!sel||!canPick())return;const s=sel;clearSel();answer(s.a,s.eng,s.fid)}
// 国の地図上の位置（ピンや光の輪に使う）
function posOf(a,fid){
  if(isReg(mode))return JRC[a]||null;
  if(a){if(PTS[a])return proj(PTS[a]);const f=featByA.get(a);return f?proj(geoCen(f)):null}
  const f=feats.find(x=>String(x.id||x.properties.name)===String(fid));return f?proj(geoCen(f)):null;
}
const PINC=["#f6d98c","#6fd3c6","#ff8a8e","#a9b8ff"];
function addPin(name,a,fid,color,ok){
  const xy=posOf(a,fid);if(!xy)return;
  const g=root.select("g.pins").append("g").attr("class","pin").attr("transform",`translate(${xy[0]},${xy[1]})`);
  g.append("circle").attr("fill",ok?"#f6d98c":color);
  g.append("text").text(name+(ok?" ○":" ×"));
  sizeMarkers();
}
function clearPins(){root.select("g.pins").selectAll("*").remove()}
// 正解した国に光の輪を広げる
function pulseAt(a,mine){
  const xy=posOf(a);if(!xy)return;
  for(let i=0;i<3;i++){
    const c=root.select("g.rings").append("circle").attr("class","ring").attr("cx",xy[0]).attr("cy",xy[1]).attr("r",10/K).attr("stroke-width",2.5).style("transform-box","fill-box").style("transform-origin","center");
    c.node().animate([{transform:"scale(1)",opacity:1},{transform:"scale(7)",opacity:0}],{duration:1300,delay:i*220,easing:"cubic-bezier(.2,.6,.3,1)",fill:"forwards"}).onfinish=()=>c.remove();
  }
  try{const pt=svg.node().createSVGPoint();pt.x=xy[0];pt.y=xy[1];const sp=pt.matrixTransform(root.node().getScreenCTM());if(mine)FX.slash(sp.x,sp.y)}catch(e){}
}
function outName(f){const N=window.NAMES_OUT||{};return N[f.id]||N[f.properties.name]||f.properties.name}
// 最初の表示：人が住んでいる範囲（北緯77度〜南緯57度）が入る大きさで、横はできるだけいっぱいに
function homeT(){
  if(isReg(mode))return d3.zoomIdentity;
  const y0=proj([0,77])[1],y1=proj([0,-57])[1],h=Math.abs(y1-y0);
  const k=Math.max(zoom.scaleExtent()[0],Math.min(H>W?1.25:1,H/h));
  return d3.zoomIdentity.translate(W/2,st.playing?H*0.47:H*0.45).scale(k).translate(-W/2,-(y0+y1)/2);
}
function sizeMarkers(){
  root.selectAll("g.mk .dot").attr("r",Math.min(6,2.2*Math.sqrt(K))/K);
  root.selectAll("g.mk .hit").attr("r",9/K);
  root.selectAll("g.pin circle").attr("r",5.5/K);
  root.selectAll("g.pin text").attr("x",8/K).attr("y",4/K).attr("font-size",12/K).attr("stroke-width",3/K);
}
// 国名の配置：大きい国から順に置き、ほかの国名と重なるものは隠す
let lblNodes=[],lblRaf=0;
function sizeLabels(){if(!lblRaf)lblRaf=requestAnimationFrame(()=>{lblRaf=0;placeLabels()})}
function placeLabels(){
  const fs=12/K,pad=fs*0.25,boxes=[],t=d3.zoomTransform(svg.node());
  const vx0=-t.x/t.k-60/K,vy0=-t.y/t.k-30/K,vx1=(W-t.x)/t.k+60/K,vy1=(H-t.y)/t.k+30/K; // 画面の外の国名は出さない
  for(const n of lblNodes){
    const d=n.__data__;
    let show=(d.tiny?K>=8:(d.area*K*K>2200||K>=11))&&d.xy[0]>vx0&&d.xy[0]<vx1&&d.xy[1]>vy0&&d.xy[1]<vy1;
    const w=d.name.length*fs*0.95,x=d.tiny?d.xy[0]+8/K:d.xy[0],y=d.xy[1]+4/K;
    const b=[d.tiny?x:x-w/2,y-fs,d.tiny?x+w:x+w/2,y+fs*0.2];
    if(show&&boxes.some(o=>b[0]<o[2]+pad&&b[2]>o[0]-pad&&b[1]<o[3]+pad&&b[3]>o[1]-pad))show=false;
    if(show)boxes.push(b);
    n.setAttribute("display",show?"inline":"none");
    if(show){n.setAttribute("font-size",fs);n.setAttribute("stroke-width",3/K);n.setAttribute("x",x);n.setAttribute("y",y)}
  }
}
function paint(){
  const got=new Set(store.col[mode]);
  root.selectAll("path.c").classed("got",function(){return got.has(this.dataset.a)});
  root.selectAll("g.mk").classed("got",d=>got.has(d.c.a));
  sizeMarkers();
}
function clearMarks(){root.selectAll(".right,.wrong").classed("right",false).classed("wrong",false)}
function mark(a,cls){root.selectAll(`[data-a="${a}"]`).classed(cls,true)}

function focus(a){
  if(isReg(mode))return;
  const f=featByA.get(a);let x,y,k;
  if(f&&!TINY.has(a)){
    const [[x0,y0],[x1,y1]]=path.bounds(largestPart(f));
    k=Math.min(8,0.55/Math.max((x1-x0)/W,(y1-y0)/H));x=(x0+x1)/2;y=(y0+y1)/2;
  }else{
    const p=PTS[a]||geoCen(f);[x,y]=proj(p);k=10;
  }
  k=Math.max(1.5,k);
  // 結果シートに隠れないよう少し上に寄せる
  const t=d3.zoomIdentity.translate(W/2,H*0.38).scale(k).translate(-x,-y);
  svg.transition().duration(700).call(zoom.transform,t);
}

function shuffle(a,rnd=Math.random){for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
// 日付から決まる乱数（同じ日はみんな同じ問題）
function seeded(str){let h=1779033703;for(const ch of str){h=Math.imul(h^ch.charCodeAt(0),3432918353);h=h<<13|h>>>19}
  return ()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return (h>>>0)/4294967296}}

// kind: normal（通常10問）/ review（苦手だけ）/ daily（今日の5問）
function start(kind,m){
  if(kind){st.kind=kind}
  if(m)st.base=m;
  if(st.kind!=="daily"&&st.base==="lang"&&!LQ){loadLang().then(()=>start(),()=>alertLoad());return}
  PF.plays++;save();
  let qs;
  if(st.kind==="daily"){qs=shuffle(FQ.concat(PQ),seeded("kuniate-"+today())).slice(0,DAILY)}
  else{
    let pool=st.base==="flag"?FQ.slice():st.base==="plate"?PQ.slice():st.base==="cap"?CQ.slice():isFeat(st.base)?FT[st.base].slice():LQ.slice();
    if(st.kind==="review"){const w=new Set(weak(st.base));pool=pool.filter(q=>w.has(missKey(q)))}
    if(st.kind==="review")qs=shuffle(pool).slice(0,ROUND);
    else{const got=new Set(store.col[st.base]||[]),isGot=q=>q.set?[...q.set].some(a=>got.has(a)):got.has(q.a);
      qs=shuffle(pool.filter(q=>!isGot(q))).concat(shuffle(pool.filter(isGot))).slice(0,ROUND);shuffle(qs)}
  }
  if(!qs.length)return home();
  Object.assign(st,{playing:true,locked:false,qs,i:0,score:0,combo:0,max:0,news:0,res:[],time:0,beg:!!store.beg&&st.kind!=="daily"});
  document.body.classList.remove("home");
  hidePanels();$("next").hidden=false;$("hud").hidden=true;$("guessBar").hidden=false;FX.bgm(true,"single");
  $("qbar").hidden=false;$("qno").hidden=false;$("combo").hidden=false;$("idkBtn").hidden=false;$("autoTg").hidden=true;
  showQ();
}
const featSVG=q=>window.withBG(q.svg,q.a,q.m,q.id||"");
function featHTML(q){if(q.m==="domain"||q.m==="phone"||q.m==="cap")return `<div class="ftile">${window.textPic(q.m,q.text)}</div>`;if(q.text)return `<div class="chartile ftext">${escH(q.text)}</div>`;return `<div class="ftile">${q.img?`<img src="${escH(q.img)}" alt="" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'fmiss',textContent:'写真がまだありません'}))">`:featSVG(q)}</div>`}
function plateBox(label,p){
  return `<div class="pl">${p?PD.drawPlate(p):`<div class="noplate">ナンバーなし</div>`}<span>${label}</span></div>`;
}
// 問題の表示（シングルと対戦で共通）
function renderQ(q){
  mode=q.m;
  $("qbar").classList.toggle("tall",mode!=="flag");
  $("qq").textContent=(MODES[mode]||XMODES[mode]).q;
  const box=$("qimg");
  if(mode==="flag"){box.className="qimg";box.innerHTML=`<img class="flag" src="${flagURL(q.a)}" alt="この国旗はどこの国？">`}
  else if(mode==="lang"){box.className="qimg";box.innerHTML=signHTML(q)}
  else if(isFeat(mode)){box.className=q.text?"qimg":"qimg one";box.innerHTML=featHTML(q)}
  else if(isReg(mode)){box.className="qimg";box.innerHTML=`<div class="jwrap">${mode==="jreg"?window.jregPic(+String(q.id).split("|")[1]):window.detPic(mode,+String(q.id).split("|")[1])}<div class="jtile">${escH(q.text)}</div></div>`}
  else if(q.text){box.className="qimg";box.innerHTML=featHTML(q)}
  else if(q.v.f==="same"){box.className="qimg one";box.innerHTML=plateBox("前・後ろ 同じ",q.v.r)}
  else{box.className="qimg";box.innerHTML=plateBox("前",q.front)+plateBox("後ろ",q.v.r)}
}
function showQ(){
  const q=st.qs[st.i];st.locked=false;clearMarks();clearSel();
  mode=q.m;
  $("ttl").textContent=(st.kind==="daily"?"今日の5問":MODES[mode].name+(st.kind==="review"?"（復習）":""))+(st.beg?" 🔰":"");
  renderQ(q);
  if(st.beg){const c=byA.get(q.a),d=document.createElement("div");d.className="bhint beg";d.textContent=`🔰 ヒント：${RGN[c&&c.reg]||"？"}の国`;$("qimg").append(d)}
  $("qno").textContent=`${st.i+1} / ${st.qs.length}`;
  $("combo").textContent=`${st.combo} コンボ`;
  $("sheet").classList.remove("on","good");
  requestAnimationFrame(()=>{draw()});st.t0=performance.now();
}
function answer(a,engName,fid){
  if(RC&&RC.on)return raceAnswer(a,fid);
  if(B&&B.on)return bAnswer(a,fid);
  if(!st.playing||st.locked)return;
  st.locked=true;st.time+=Math.min(30000,performance.now()-(st.t0||performance.now()));
  const q=st.qs[st.i];
  const set=mode==="flag"?flagSet(q.a):mode==="plate"?sameLook.get(q.key):q.set;
  const ok=!!a&&set.has(a);
  for(const c of set)mark(c,"right");
  st.res.push(ok);if(a!=="?")recAns(q.a,ok);
  let isNew=false;
  const shown=ok?a:q.a; // 正解のときは、タップした国の解説を出す
  if(ok){
    st.score++;st.combo++;st.max=Math.max(st.max,st.combo);
    if(!store.col[mode].includes(a)){store.col[mode].push(a);isNew=true;st.news++}
    if(st.kind==="review")delete store.miss[mode][missKey(q)]; // 復習で正解したら苦手リストから外す
    const cb=$("combo");cb.classList.remove("bump");void cb.offsetWidth;cb.classList.add("bump");
    FX.SFX.hit2(st.combo);FX.hitFx();
    if(st.combo>=2)setTimeout(()=>streakFx(st.combo),550);
    if(st.combo===5||st.combo===10)confetti(st.combo===10);
  }else{
    st.combo=0;if(a&&a!=="?")mark(a,"wrong");
    // 初心者モードだけ：同じ地域の国なら +0.5点
    st.near=!!(st.beg&&a&&byA.has(a)&&[...set].some(x=>byA.get(x)&&byA.get(x).reg===byA.get(a).reg));if(st.near)st.score+=.5;
    FX.SFX.wrong();FX.flash();FX.shake($("app"),1.2);
    store.miss[mode][missKey(q)]=(store.miss[mode][missKey(q)]||0)+1;
  }
  if(st.kind==="normal"&&!st.beg){const b=store.best[mode];b.combo=Math.max(b.combo,st.max)}
  if(!st.beg)PF.combo=Math.max(PF.combo,st.max); // 初心者モードのコンボは、記録と称号に入れない
  gev("ans",{mode,ok,combo:st.combo,kind:st.kind,isNew});
  save();
  $("combo").textContent=`${st.combo} コンボ`;FX.level(st.combo);
  const c=byA.get(shown);
  $("mark").textContent=ok?"○":st.near?"△":"×";$("mark").className="mark "+(ok?"o":st.near?"x near":"x");if(ok)st.near=false;
  $("rflag").src=flagURL(shown);$("rflag").style.visibility="";
  $("rname").textContent=c.ja;
  if(isNew){const s=document.createElement("span");s.className="new";s.textContent="NEW";$("rname").append(s)}
  $("rdrive").textContent=c.drive==="L"?"左側通行":"右側通行";
  const memo=$("rmemo");
  if(mode==="flag"){
    $("rtip").textContent=c.tip.replace(/^(左|右)側通行。/,"");setMemo(memoOf(q,shown));$("rsame").textContent=sameFlagMsg(shown);
  }else if(mode==="lang"||mode==="cap"||isFeat(mode)){
    $("rtip").textContent=q.expl;setMemo(memoOf(q,shown));
    const others=[...set].filter(x=>x!==shown).map(x=>byA.get(x).ja);
    $("rsame").textContent=others.length?`ほかに正解の国：${others.join("、")}`:"";
  }else{
    // 解説は出題した型で書く（見た目は同じ）
    const v=q.v;
    let d="後ろ："+PD.describe(v.r);
    d+=v.f==="same"?"（前も同じ）":v.f===null?"／前：ナンバーなし":"／前："+PD.describe(v.f);
    $("rtip").textContent=d;
    memo.hidden=false;memo.querySelector("span").textContent=v.m||"";
    if(v.u){const u=document.createElement("span");u.className="unsure";u.textContent="※情報確認中";memo.querySelector("span").append(u)}
    const others=[...set].filter(x=>x!==shown).map(x=>byA.get(x).ja);
    $("rsame").textContent=others.length?`同じ見た目の国（どれでも正解）：${others.join("、")}`:"";
  }
  const yours=a==="?"?"わからない":a?(byA.get(a)?.ja||engName||"収録外の国"):(engName?engName+"（収録外）":"収録外の国");
  $("ryours").textContent=ok?"":`あなたの答え：${yours}`+(st.near?"　おしい！同じ地域で +0.5点":"");
  $("rtrv").textContent=trv(shown);
  $("next").disabled=false;$("next").textContent=st.i+1>=st.qs.length?"結果を見る":"次へ";
  $("sheet").classList.add("on");$("sheet").classList.toggle("good",ok);
  focus(shown); // 表示している国とズームする国をそろえる
  if(ok)setTimeout(()=>pulseAt(shown,true),760);
  setTimeout(paint,50);
}
function next(){
  st.i++;
  if(st.i>=st.qs.length)return finish();
  FX.SFX.reload();showQ();
}
function shareText(r,date){return `GEO STUDY 今日の5問 ${date.replaceAll("-","/")}\n${r.filter(Boolean).length}/${r.length} ${r.map(x=>x?"🟩":"🟥").join("")}`}
function finish(){
  st.playing=false;$("sheet").classList.remove("on");clearMarks();FX.bgm(false);
  const n=st.qs.length;let rec=false;
  if(st.kind==="normal"&&!st.beg){const b=store.best[mode];rec=st.score>b.score;b.score=Math.max(b.score,st.score)}
  const sh=$("share");sh.hidden=true;
  if(st.kind==="daily"){
    const d=today();
    if(!store.daily[d])store.daily[d]=st.res.slice(); // 共有するのは、その日の最初の結果
    $("shareTxt").textContent=shareText(store.daily[d],d);$("copyBtn").textContent="結果をコピー";sh.hidden=false;
  }
  let rk=null;
  if(st.kind==="daily"&&!store.dailyRk?.[today()]){store.dailyRk={[today()]:1};rk={p:"d/"+today().replace(/-/g,"")}}
  if(st.kind==="normal"&&n===10&&!st.beg){const R2=(store.rk2=store.rk2||{}),M=(R2[mon()]=R2[mon()]||{}),b=M[mode];if(!b||st.score>b.s||(st.score===b.s&&st.time<b.t)){M[mode]={s:st.score,t:Math.round(st.time)};rk={p:"e/"+mode+"/"+mon()}}}
  if(rk)rankSubmit(rk.p,st.score,Math.round(st.time));
  st.lastRk=st.kind==="daily"?"d":mode;
  if(window.STAT)STAT.bump("sg");
  gev("fin",{mode,kind:st.kind,score:st.score,n,time:st.time,max:st.max,col:store.col[mode].length,total:MODES[mode]&&MODES[mode].total,beg:st.beg});
  save();$("idkBtn").hidden=true;
  addHist((st.kind==="daily"?"今日の5問":st.kind==="review"?MODES[mode].name+"・復習":MODES[mode].name)+(st.beg?"🔰":""),`${st.score}/${n}`,st.score>=Math.ceil(n*.7));
  $("eScore").textContent=`${st.score} / ${n}`;
  $("eRec").textContent=st.beg?"🔰 初心者モード（ランキング・ベスト得点には入りません）":rec?"ベスト得点 更新！":(st.kind==="review"?(weak(st.base).length?`苦手な国 あと${weak(st.base).length}か国`:"苦手な国 ぜんぶ克服！"):(st.max>=5?"ナイスコンボ！":""));
  $("eCombo").textContent=st.max;$("eNew").textContent=st.news;$("eGot").textContent=`${store.col[mode].length}`;
  $("againBtn").textContent=st.kind==="daily"?"もう一回（記録は最初の1回）":"もう一回";
  $("againBtn").hidden=st.kind==="review"&&!weak(st.base).length;
  $("qbar").hidden=true;$("guessBar").hidden=true;$("end").hidden=false;
  requestAnimationFrame(()=>{draw()});
}
function hidePanels(){for(const id of ["menu","title","end","online","bend","docs","guide","jreg","dsel","awd","usage","setp","mini","mgp","links","cmap","adm","fbk"])$(id).hidden=true}
function toHome(panel){
  st.playing=false;mode="flag";leaveLobby();stopRematch();FX.level(0);VS.hide();$("qimg").style.visibility="";hapOff();if(window.MINI)MINI.left(panel);
  hidePanels();$(panel).hidden=false;$("qbar").hidden=true;$("guessBar").hidden=true;$("hud").hidden=true;$("qno").hidden=true;$("combo").hidden=true;$("sheet").classList.remove("on");$("idkBtn").hidden=true;
  $("ttl").textContent="";
  document.body.classList.add("home");
  renderTitle();renderProf();setTimeout(adRefresh,0);
}
// トップのプロフィール
function renderProf(){
  $("pfIcon").innerHTML=LOOK.ic(store.icon);{const b=LOOK.BN.find(x=>x.id===store.bn),n=$("pfName");n.style.background=b?b.bg:"";n.style.color=b?b.co:"";n.classList.toggle("bn",!!b)}
  const hc=store.home&&WB.get(store.home);$("pfHome").innerHTML=hc?`<img src="${flagURL(hc.a)}" alt="">${escH(hc.ja)}`:"🏳 出身国をえらぶ";
  if(window.GSX&&GSX.renderProf)GSX.renderProf();
  if(document.activeElement!==$("pfName"))$("pfName").value=store.name||"";fitName();
  $("pfRate").textContent=PF.n?Math.round(PF.ok/PF.n*100)+"%":"—";
  $("pfPlays").textContent=PF.plays;$("pfCombo").textContent=PF.combo;$("pfWins").textContent=PF.wins;
  const el=Object.entries(PF.c).filter(([a,c])=>c[0]>=3&&byA.get(a)).map(([a,c])=>({a,n:c[0],r:c[1]/c[0]}));
  const good=el.slice().sort((x,y)=>y.r-x.r||y.n-x.n).slice(0,3);
  const bad=el.filter(x=>!good.includes(x)).sort((x,y)=>x.r-y.r||y.n-x.n).slice(0,3);
  const row=x=>`<div class="pc1"><img src="${flagURL(x.a)}" alt=""><span>${escH(byA.get(x.a).ja)}</span><b>${Math.round(x.r*100)}%</b></div>`;
  const none='<div class="pfnone">データ集め中<br><small>3回以上出た国が表示されます</small></div>';
  $("pfGood").innerHTML=good.length?good.map(row).join(""):none;
  $("pfBad").innerHTML=bad.length?bad.map(row).join(""):none;
  const RC=store.rec||{},RN={friend:"フレンド",rand:"誰かと",cpu:"CPU"};
  $("pfRec").innerHTML=Object.keys(RN).map(k=>{const r=RC[k];return `<span><b>${RN[k]}</b> ${r?`${r.w}勝${r.l}敗・最高${r.b}位`:"—"}${k==="rand"&&WS.r?` <em>🔥${WS.r}連勝中</em>`:k==="friend"&&WS.f?` <em>🔥${WS.f}連勝中</em>`:""}</span>`}).join("")+(window.GSX&&GSX.wsBadge?GSX.wsBadge():"");
  const dr=store.daily[today()];
  $("hDailyS").textContent=dr?`今日の結果 ${dr.filter(Boolean).length}/${dr.length} ${dr.map(x=>x?"🟩":"🟥").join("")}`:"国旗とナンバーから毎日5問。まだ挑戦していません";
  if(window.GSX&&GSX.calHTML)$("hCal").innerHTML=GSX.calHTML();
  const H=store.hist||[];
  $("hHist").innerHTML=H.length?H.map(h=>`<div class="hi"><span class="hd">${escH(h.d)}</span><span class="hk">${escH(h.k)}</span><span class="hr${h.ok?" ok":""}">${escH(h.r)}</span></div>`).join(""):'<div class="hnone">まだ記録がありません。遊ぶとここに直近5回が出ます</div>';
}
// 名前が全部見えるように、枠に入らないときは字を小さくする
const fitC=document.createElement("canvas").getContext("2d");
function fitName(){const n=$("pfName");n.style.fontSize="";const w=n.clientWidth;if(!w)return;const cs=getComputedStyle(n),s=parseFloat(cs.fontSize),in_=w-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)-4;
  fitC.font=`${cs.fontWeight} ${s}px ${cs.fontFamily}`;const tw=fitC.measureText(n.value||"").width;if(tw>in_)n.style.fontSize=Math.max(11,Math.floor(s*in_/tw*2)/2)+"px"}
$("pfName").addEventListener("input",fitName);addEventListener("resize",fitName);if(document.fonts)document.fonts.ready.then(fitName);
$("pfName").onchange=$("pfName").onblur=()=>{const v=okName($("pfName").value);if(v){store.name=v;save()}else $("pfName").value=store.name||""};
// アイコン・バナーをえらぶ窓は set.js
$("icClose").onclick=()=>{$("iconPick").hidden=true};
// 出身国をえらぶ
function ctyRender(){const q=($("ctyQ").value||"").trim();
  $("ctyGrid").innerHTML=window.WORLDC.L.filter(c=>!q||c.ja.includes(q)).sort((x,y)=>x.ja.localeCompare(y.ja,"ja")).map(c=>`<button class="cty${c.a===store.home?" on":""}" data-a="${c.a}"><img src="${flagURL(c.a)}" alt=""><span>${escH(c.ja)}</span></button>`).join("")}
$("pfHome").onclick=()=>{FX.SFX.tap();$("ctyQ").value="";ctyRender();$("ctyPick").hidden=false};
$("ctyQ").oninput=ctyRender;
$("ctyGrid").onclick=e=>{const b=e.target.closest(".cty");if(!b)return;store.home=b.dataset.a;save();$("ctyPick").hidden=true;renderProf();if(window.STAT)STAT.home();if(window.SETP)SETP.render();if(window.GSX&&GSX.sync)GSX.sync()};
$("ctyClose").onclick=()=>{$("ctyPick").hidden=true};
// 集めた国のリセット（称号は残る）
$("rsetBtn").onclick=()=>{const m=$("rsetEd").value;
  if(m==="*"){const ms=Object.keys(MODES).filter(k=>store.col[k]&&store.col[k].length);if(!ms.length)return;
    if(!confirm(`すべての編の集めた国（${ms.reduce((t,k)=>t+store.col[k].length,0)}か国分）をリセットします。称号やランキングは残ります。よろしいですか？`))return;
    for(const k of ms){(store.resets=store.resets||{})[k]=(store.resets[k]||0)+1;store.col[k]=[]}save();FX.SFX.tap();renderTitle();if(window.GSX&&GSX.sync)GSX.sync();return}
  if(!m||!MODES[m])return;
  if(!confirm(`「${MODES[m].name}」の集めた国（${store.col[m].length}か国）をリセットします。称号やランキングは残ります。よろしいですか？`))return;
  (store.resets=store.resets||{})[m]=(store.resets[m]||0)+1;store.col[m]=[];save();FX.SFX.tap();renderTitle();if(window.GSX&&GSX.sync)GSX.sync()};
function home(){toHome("title")}
function menu(){FX.bgm(false);toHome("menu");try{history.replaceState(null,"",location.pathname)}catch(e){}}
function renderTitle(){
  if(!$("eds-feat")){const w=document.createElement("div");w.id="eds-feat";w.className="eds-feat";document.querySelector("#title .eds").append(w);
    w.innerHTML=FEATM.map(m=>`<div class="edw"><button class="ed" data-mode="${m}"><span class="en">${window.FEAT_ED[m].name}<i>10問</i></span><span class="es" id="s-${m}"></span><span class="es">${window.FEAT_ED[m].sub}</span><span class="bar"><i id="b-${m}" style="width:0"></i></span></button><button class="rv" id="r-${m}" data-mode="${m}" hidden></button></div>`).join("");
    w.querySelectorAll(".ed").forEach(b=>b.onclick=()=>{if(!featReady(b.dataset.mode))return;FX.SFX.tap();start("normal",b.dataset.mode)});
    w.querySelectorAll(".rv").forEach(b=>b.onclick=()=>{FX.SFX.tap();start("review",b.dataset.mode)});}
  for(const m of FEATM){const ok=featReady(m);document.querySelector(`#eds-feat .ed[data-mode="${m}"]`).classList.toggle("lock",!ok)}
  for(const m of Object.keys(MODES)){
    if(isFeat(m)&&!featReady(m)){$("s-"+m).textContent=`準備中（いま${FT[m].length}問／${FEAT_MIN}問で遊べます）`;$("b-"+m).style.width=(FT[m].length/FEAT_MIN*100)+"%";$("r-"+m).hidden=true;continue}
    const n=store.col[m].length,t=MODES[m].total,b=store.best[m],w=weak(m).length;
    $("s-"+m).textContent=`集めた国 ${n}${t?"/"+t:""}・ベスト ${b.score}/${ROUND}・最大コンボ ${b.combo}`;
    $("b-"+m).style.width=(t?n/t*100:0)+"%";
    const rv=$("r-"+m);rv.hidden=!w;rv.textContent=`苦手だけ復習（${w}${MODES[m].unit||"か国"}）`;
  }
  const d=today(),r=store.daily[d];
  $("s-daily").textContent=r?`今日の結果 ${r.filter(Boolean).length}/${r.length} ${r.map(x=>x?"🟩":"🟥").join("")}`:"国旗とナンバーから毎日5問。まだ挑戦していません";
  $("sTotal").textContent=C.length;
  const rs=$("rsetEd"),cur=rs.value;rs.innerHTML=Object.keys(MODES).filter(m=>store.col[m]&&store.col[m].length).map(m=>`<option value="${m}">${MODES[m].name}（${store.col[m].length}か国）</option>`).join("");rs.innerHTML=rs.innerHTML?`<option value="*">すべての編</option>`+rs.innerHTML:'<option value="">まだ集めた国がありません</option>';if(cur)rs.value=cur;
  $("begTg").textContent=`🔰 初心者モード ${store.beg?"ON":"OFF"}`;$("begTg").classList.toggle("on",!!store.beg);
  if(window.GSX&&GSX.renderTitle)GSX.renderTitle();
}
$("begTg").onclick=()=>{store.beg=!store.beg;save();FX.SFX.tap();renderTitle()};
// 地域の名前（ヒント・初心者モード）
const RGN={eu:"ヨーロッパ",as:"アジア",af:"アフリカ",na:"北アメリカ・中米",sa:"南アメリカ",oc:"オセアニア"};
// 国旗が同じ国の注意書き
function sameFlagMsg(a){const o=[...flagSet(a)].filter(x=>x!==a&&byA.has(x)).map(x=>byA.get(x).ja);return o.length?`⚠️ ${o.join("・")}と同じ国旗（どちらを選んでも正解）`:""}
document.querySelectorAll("[data-back]").forEach(b=>b.onclick=menu);
const muteLbl=()=>{$("muteBtn").textContent=FX.isMuted()?"音 OFF":"音 ON";$("muteBtn").classList.toggle("off",FX.isMuted())};
$("muteBtn").onclick=()=>{FX.setMute(!FX.isMuted());muteLbl()};muteLbl();
$("goSingle").onclick=home;
// ---- 資料：国ごとの図鑑（国旗・見分け方・ナンバー・文字） ----
const DREG=[["","すべて"],["eu","ヨーロッパ"],["as","アジア"],["af","アフリカ"],["na","北米"],["oc","オセアニア"],["sa","南米"]];
let dReg="";
function renderDocs(){
  $("dReg").innerHTML=DREG.map(([k,v])=>`<button data-k="${k}"${k===dReg?' class="on"':""}>${v}</button>`).join("");
  document.querySelectorAll("#dReg button").forEach(b=>b.onclick=()=>{dReg=b.dataset.k;FX.SFX.tap();renderDocs()});
  const qy=($("dSearch").value||"").trim();
  const list=C.filter(c=>(!dReg||c.reg===dReg)&&(!qy||c.ja.includes(qy))).sort((x,y)=>x.ja.localeCompare(y.ja,"ja"));
  $("dGrid").innerHTML=list.length?list.map(c=>`<button class="dc" data-a="${c.a}"><img src="${flagURL(c.a)}" alt=""><span>${escH(c.ja)}</span></button>`).join(""):'<div class="hnone">見つかりませんでした</div>';
  document.querySelectorAll("#dGrid .dc").forEach(b=>b.onclick=()=>{FX.SFX.tap();openDoc(b.dataset.a)});
}
function openDoc(a){
  const c=byA.get(a);$("dDetail").hidden=false;
  $("ddFlag").src=flagURL(a);$("ddName").textContent=c.ja;
  const sm=sameFlagMsg(a);$("ddSame").hidden=!sm;$("ddSame").textContent=sm;
  $("dDetail").querySelector(".dcardx").scrollTop=0;
  requestAnimationFrame(()=>drawDocMap(a));
  $("ddSub").textContent=(c.drive==="L"?"左側通行":"右側通行")+"・"+DREG.find(r=>r[0]===c.reg)[1];
  $("ddTip").textContent=c.tip;$("ddTrv").innerHTML=(window.TRIVIA&&window.TRIVIA[a]||[]).map(t=>`<li>${escH(t)}</li>`).join("");
  const P=window.PLATES[a]||[];$("ddPlateW").hidden=!P.length;
  $("ddPlate").innerHTML=P.map(v=>`<div class="dpl">${v.f==="same"?plateBox("前・後ろ 同じ",v.r):plateBox("前",v.f)+plateBox("後ろ",v.r)}</div><p class="dpm">${escH(v.m||"")}</p>`).join("");
  const FE=(window.FEAT||[]).filter(f=>f.a===a||(f.set||[]).includes(a));$("ddFeatW").hidden=!FE.length;
  $("ddFeat").innerHTML=FE.map(f=>`<div class="dft">${f.text?`<b class="ftx">${escH(f.text)}</b>`:`<div class="ftile sm">${f.img?`<img src="${escH(f.img)}" alt="">`:featSVG({svg:f.svg,a:f.a,m:f.m})}</div>`}<span><b>${escH(window.FEAT_ED[f.m].name.replace("編",""))}${!f.ok&&!window.FEAT_ED[f.m].text?' <i class="unv">確認中</i>':""}</b>${escH(f.expl)}</span></div>`).join("");
  $("ddCharW").hidden=true;
  loadLang().then(()=>{if($("dDetail").hidden)return;const L=LQ.filter(q=>q.set.has(a));$("ddCharW").hidden=!L.length;
    $("ddChar").innerHTML=L.map(q=>`<div class="dch"><b>${escH(q.text)}</b><span>${escH(q.expl)}</span></div>`).join("")}).catch(()=>{});
}
// 資料の地図：選んだ国を拡大して、まわりの国も見えるように。指やマウスで動かせる
const ddZoom=d3.zoom().scaleExtent([.4,12]).on("zoom",e=>{d3.select("#ddMap g.z").attr("transform",e.transform)});
function drawDocMap(a){
  const w=$("ddMapW"),sv=d3.select("#ddMap");sv.selectAll("*").remove();
  if(!feats.length){setTimeout(()=>{if(!$("dDetail").hidden)drawDocMap(a)},400);return}
  const Wd=w.clientWidth||400,Hd=w.clientHeight||230;sv.attr("viewBox",`0 0 ${Wd} ${Hd}`);
  const f=featByA.get(a),pt=PTS[a]||(f?geoCen(f):null);if(!pt)return;
  const pj=d3.geoMercator().rotate([-pt[0],0]),cos=Math.cos(pt[1]*Math.PI/180); // メルカトルは北や南ほど大きくなる（1/cos倍）ので、その分をもどして実際の距離で大きさを決める
  if(f&&!TINY.has(a))pj.fitExtent([[Wd*.28,Hd*.28],[Wd*.72,Hd*.72]],largestPart(f));else pj.scale(Wd*6371/700*cos).translate([Wd/2,Hd/2]);
  const smax=Wd*6371/900*cos;if(pj.scale()>smax)pj.scale(smax);
  const c0=pj(pt),tr=pj.translate();pj.translate([tr[0]+Wd/2-c0[0],tr[1]+Hd/2-c0[1]]);
  const yT=pj([pt[0],MLAT])[1],yB=pj([pt[0],-MLAT])[1];pj.clipExtent([[-Wd,Math.max(-Hd,yT)],[Wd*2,Math.min(Hd*2,yB)]]);const pp=d3.geoPath(pj);
  const g=sv.append("g").attr("class","z");
  g.append("g").selectAll("path").data(feats).join("path").attr("class",x=>"c"+(byNum.get(x.id)===a?" me":"")).attr("d",pp);
  const lb=[];
  const me0=pj(pt);
  for(const x of feats){const xa=byNum.get(x.id);if(xa===a||NOLABEL.has(x.properties.name))continue;const part=largestPart(x),cc=pj(geoCen(x));
    if(!cc||cc[0]<10||cc[0]>Wd-10||cc[1]<10||cc[1]>Hd-10||pp.area(part)<1800)continue;lb.push({t:xa?byA.get(xa).ja:outName(x),xy:cc,s:pp.area(part)})}
  lb.sort((p,q)=>q.s-p.s);const box=[];
  for(const l of lb.slice(0,14)){const ww=l.t.length*12;const b=[l.xy[0]-ww/2,l.xy[1]-10,l.xy[0]+ww/2,l.xy[1]+4];if(Math.abs(l.xy[0]-me0[0])<70&&Math.abs(l.xy[1]-me0[1])<26)continue;if(box.some(o=>b[0]<o[2]&&b[2]>o[0]&&b[1]<o[3]&&b[3]>o[1]))continue;box.push(b);g.append("text").attr("x",l.xy[0]).attr("y",l.xy[1]).attr("text-anchor","middle").attr("opacity",.7).text(l.t)}
  const xy=pj(pt);if(TINY.has(a)||!f)g.append("circle").attr("class","me").attr("cx",xy[0]).attr("cy",xy[1]).attr("r",7);
  g.append("text").attr("x",xy[0]).attr("y",xy[1]-(TINY.has(a)||!f?12:0)).attr("text-anchor","middle").style("font-size","15px").text(byA.get(a).ja);
  sv.call(ddZoom).call(ddZoom.transform,d3.zoomIdentity);
}
$("ddzi").onclick=()=>d3.select("#ddMap").transition().duration(250).call(ddZoom.scaleBy,1.6);
$("ddzo").onclick=()=>d3.select("#ddMap").transition().duration(250).call(ddZoom.scaleBy,1/1.6);
// ---- 初心者ガイド（読むだけ） ----
const GUIDE=[
["ジオゲッサーとは",`<h2>ジオゲッサーとは</h2>
<p>ストリートビューの景色だけを見て、そこが世界のどこかを当てるゲームです。答えは右下の小さな地図にピンを置いて決めます。</p>
<h3>点数のしくみ</h3><ul><li>1ラウンド最高5,000点で、5ラウンドで1ゲーム。</li><li>正解から遠いほど、点数はどんどん減っていきます（近いほど一気に高くなる）。</li><li>まずは「大陸を外さない」ことが一番の近道です。</li></ul>
<div class="pt">右下の地図は北や南の端ほど大きく引きのばされています。北欧やカナダの距離は、見た目より短いです。</div>`],
["操作のしかた",`<h2>操作のしかた（PC）</h2><ul>
<li><span class="kbd">A</span><span class="kbd">D</span>・矢印キー：まわりを見る</li>
<li><span class="kbd">W</span><span class="kbd">S</span>：前後に進む</li>
<li><span class="kbd">R</span>：スタート地点にもどる　<span class="kbd">Z</span>：1つ前にもどる　<span class="kbd">C</span>：チェックポイント</li>
<li><span class="kbd">N</span>を2回：真北を向く</li>
<li><span class="kbd">Space</span>：ピンを確定</li></ul>
<h3>画面の見かた</h3><p>左下に方位磁石、右上にラウンドと点数、右下に地図があります。画面の下に映る白い車の屋根は撮影車で、これも国を見分ける手がかりになります。</p>`],
["見る順番",`<h2>見る順番</h2><p>迷ったら、大きな手がかりから小さな手がかりへ、次の順番で見ていきます。</p>
<ul><li><b>① 太陽と影</b>：北半球か南半球か</li><li><b>② 気候と植物</b>：暑い・乾いている・寒い</li><li><b>③ 道路</b>：通行方向、線の色、標識、ボラード</li><li><b>④ 文字と言葉</b></li><li><b>⑤ 建物</b></li><li><b>⑥ 地名</b>・通りの名前</li></ul>
<div class="pt">大きなことで地域をしぼって、細かいことで国を決める、が基本です。</div>`],
["太陽と植物",`<h2>太陽と影・植物</h2>
<h3>太陽と影</h3><p>太陽はいつも赤道のある側に見えます。影はその反対に伸びるので、太陽が北にあれば南半球、南にあれば北半球です。</p>
<h3>気候と植物</h3><ul>
<li><b>熱帯</b>：ヤシの木、高床の家、強い日差し → 東南アジア、南米、アフリカ中部など</li>
<li><b>乾燥</b>：岩や砂、低い草 → 中東、中央アジア、オーストラリア内陸など</li>
<li><b>寒い地域</b>：針葉樹の森と平らな土地 → 北欧、ロシア、カナダなど</li>
<li><b>畑</b>：田んぼはアジア、広い麦・トウモロコシ畑は北米やヨーロッパ</li>
<li><b>土の色</b>：赤い土はブラジル内陸などで見られる</li></ul>`],
["道路を見る",`<h2>道路を見る</h2>
<h3>通行方向</h3><p>左側通行の国は少数派です。日本、タイ、インドネシア、マレーシア、オーストラリア、イギリス、南アフリカ、インドなどが左側通行です。</p>
<h3>止まれの標識</h3><p>ほとんどの国は赤い八角形で、書いてある言葉が国によって違います。日本だけは赤い逆三角形に「止まれ」です。</p>
<h3>道路の線</h3><p>センターラインは、アメリカ大陸では黄色、ヨーロッパでは白が多いです。路肩の黄色い線は、南部アフリカや中東で見られます。</p>
<h3>ボラード</h3><p>道路わきの白い杭（ボラード）は国ごとに形と色が違い、ほかの国とかぶることが少ない強い手がかりです。</p>`],
["文字で地域をしぼる",`<h2>文字で地域をしぼる</h2><ul>
<li><b>ラテン文字</b>：アクセント記号で国が分かる（例：ő・ű ならハンガリー、ã・ç ならポルトガルかブラジル）</li>
<li><b>キリル文字</b>：ロシア、ウクライナ、ブルガリア、中央アジアなど</li>
<li><b>ギリシャ文字</b>：ギリシャ、キプロス</li>
<li><b>アラビア文字</b>（右から左）：中東、北アフリカ</li>
<li><b>デーヴァナーガリー</b>（上に横線がつながる）：インド北部、ネパール</li>
<li><b>タイ文字・ハングル・漢字とかな</b>：タイ、韓国、日本</li></ul>
<div class="pt">このサイトの「文字編」で、よく出る文字をまとめて練習できます。</div>`],
["このサイトでの練習",`<h2>このサイトでの練習のしかた</h2><ul>
<li><b>まずは国旗編</b>：国の名前と場所を覚える</li>
<li><b>次に文字編</b>：看板の文字で地域をしぼれるようにする</li>
<li><b>ナンバー編</b>：車のナンバーで国を決める</li>
<li><b>苦手だけ復習</b>：まちがえた国だけをもう一度</li>
<li><b>今日の5問</b>：毎日ちょっとずつ。全国ランキングもあります</li>
<li><b>資料</b>：国ごとの特徴をまとめて見られます</li></ul>
<div class="pt">本家で1ラウンド遊んだら、その国の資料を読む。これをくり返すのが上達の近道です。</div>`],
];
let gI=0;
function renderGuide(){
  $("gTabs").innerHTML=GUIDE.map((g,i)=>`<button data-i="${i}"${i===gI?' class="on"':""}>${i+1}. ${g[0]}</button>`).join("");
  document.querySelectorAll("#gTabs button").forEach(b=>b.onclick=()=>{gI=+b.dataset.i;FX.SFX.tap();renderGuide()});
  $("gBody").innerHTML=GUIDE[gI][1];$("gNo").textContent=`${gI+1} / ${GUIDE.length}`;
  $("gPrev").disabled=gI===0;$("gNext").textContent=gI===GUIDE.length-1?"シングルで練習する →":"つぎ →";
  $("guide").querySelector(".pcard").scrollTop=0;
}
$("goGuide").onclick=()=>{FX.SFX.tap();gI=0;toHome("guide");renderGuide()};
$("gPrev").onclick=()=>{if(gI>0){gI--;FX.SFX.tap();renderGuide()}};
$("gNext").onclick=()=>{FX.SFX.tap();if(gI<GUIDE.length-1){gI++;renderGuide()}else home()};
$("gBack").onclick=()=>{FX.SFX.tap();menu()};
// ---- 詳細編（シングル） ----
const J={id:"jreg"};
let dCont="all";
const jMiss=id=>{const R=DETAIL[id],m=new Set((store.jmiss||{})[id]||[]);return R.q.filter(q=>m.has(q[0]))}; // まだ復習していない、間違えた問題
function dList(){ // 大陸ごとの国の一覧
  const box=$("dselList");box.innerHTML="";
  const word=$("dselQ").value.trim().toLowerCase();let hit=0;
  for(const b of $("dselTabs").children)b.classList.toggle("on",b.dataset.c===dCont);
  for(const [k,nm] of Object.entries(DCONT)){
    if(dCont!=="all"&&!word&&dCont!==k)continue; // 国名でさがすときは、全部の大陸から
    const ids=Object.keys(DETAIL).filter(id=>DETAIL[id].cont===k&&(!word||DETAIL[id].short.toLowerCase().includes(word)));if(!ids.length)continue;
    const h=document.createElement("h3");h.className="oh";h.textContent=nm;
    const w=document.createElement("div");w.className="eds";
    for(const id of ids){hit++;
      const d=document.createElement("div");d.className="edw";const rec=(store.jrec||{})[id],miss=jMiss(id).length;
      const b=document.createElement("button");b.className="ed";b.innerHTML=`<span class="en">${escH(DETAIL[id].short)}<i>${Math.min(ROUND,DETAIL[id].q.length)}問</i></span><span class="es">手がかりから、${escH(DETAIL[id].short)}のどの地方かを当てる</span>${rec?`<span class="es">最高 ${rec.b} / ${rec.m}</span>`:""}`;b.onclick=()=>jStart(id);d.append(b);
      if(miss){const r=document.createElement("button");r.className="rv";r.textContent=`間違えた問題を復習（${miss}問）`;r.onclick=()=>jStart(id,true);d.append(r)}
      w.append(d)}
    box.append(h,w);
  }
  if(!hit)box.innerHTML='<p class="lead">見つかりませんでした。</p>';
}
$("dselTabs").innerHTML=[["all","ぜんぶ"]].concat(Object.entries(DCONT).map(([k,v])=>[k,k==="na"?"北中米":k==="sa"?"南米":v])).map(([k,v])=>`<button data-c="${k}">${v}</button>`).join("");
$("dselTabs").onclick=e=>{const b=e.target.closest("button");if(!b)return;FX.SFX.tap();dCont=b.dataset.c;$("dselQ").value="";dList()};
$("dselQ").oninput=()=>dList();
function jStart(id,review){
  FX.SFX.tap();J.id=id;const R=DETAIL[id];
  jLoad(id).then(()=>{
    toHome("jreg");document.body.classList.add("home");FX.bgm(true,"single");
    const miss=review?jMiss(id):[];
    Object.assign(J,{review:!!miss.length,qs:shuffle((miss.length?miss:R.q).slice()).slice(0,ROUND),i:0,score:0,sel:null,done:false,end:false,beg:!!store.beg});
    $("jName").textContent=R.name+(J.review?"・復習":"");
    const svg=d3.select("#jMap");svg.selectAll("*").remove();
    const Wd=600,Hd=600;svg.attr("viewBox",`0 0 ${Wd} ${Hd}`);
    const g=regGeo(id,Wd,Hd);
    J.adj=id==="jreg"?JADJ:{};
    if(id!=="jreg"){const fs=MAPS[id].objects.pref.geometries,nb=topojson.neighbors(fs);fs.forEach((f,i)=>J.adj[f.properties.r]=nb[i].map(n=>fs[n].properties.r))}
    // 区画ごとに描いて、同じ地方は同じ色にする（どこを押しても、その地方を選ぶ）
    svg.append("g").selectAll("path").data(g.features.map(f=>({r:f.properties.r,f}))).join("path").attr("class","rg").attr("data-r",d=>d.r).attr("d",d=>g.pp(d.f))
      .on("click",(e,d)=>jPick(d.r));
    svg.append("path").attr("class","pf").attr("d",g.pp(g.border));
    svg.append("g").selectAll("text").data(Object.keys(R.names)).join("text").attr("x",r=>g.xy[r][0]).attr("y",r=>g.xy[r][1]).text(r=>R.names[r]);
    // 小さい地方でも押せるように、地方名のボタンも並べる
    $("jBtns").innerHTML=Object.entries(R.names).map(([r,n])=>`<button data-r="${r}">${escH(n)}</button>`).join("");
    for(const b of $("jBtns").children)b.onclick=()=>jPick(b.dataset.r);
    jShow();
  }).catch(()=>alertLoad());
}
function jPick(r){
  if(J.done)return;J.sel=r;FX.SFX.tap();
  d3.selectAll("#jMap .rg").classed("sel",d=>d.r===r);
  for(const b of $("jBtns").children)b.className=b.dataset.r===r?"sel":"";
  $("jGuess").disabled=false;$("jGuess").textContent=DETAIL[J.id].names[r]+" で GUESS";
}
function jShow(){
  for(const b of $("jBtns").children)b.className="";
  const q=J.qs[J.i];J.sel=null;J.done=false;
  d3.selectAll("#jMap .rg").classed("sel",false).classed("right",false).classed("wrong",false);
  $("jNo").textContent=`${J.i+1} / ${J.qs.length}`+(J.beg?" 🔰":"");$("jScore").textContent=`${J.score}点`;
  $("jPic").innerHTML=J.id==="jreg"?window.jregPic(window.JREG.q.indexOf(q)):window.detPic(J.id,DETAIL[J.id].q.indexOf(q));$("jQ").textContent=q[0];$("jRes").hidden=true;$("jGuess").hidden=false;$("jGuess").disabled=true;$("jGuess").textContent="地方をえらんで GUESS";$("jNext").hidden=true;
}
function jGuess(){
  if(!J.sel||J.done)return;J.done=true;const q=J.qs[J.i],ok=q[1].includes(J.sel),names=DETAIL[J.id].names,kind=J.id==="jreg"?"jreg":"detail";
  // 初心者モード：隣の地方なら +0.5点
  const near=!ok&&J.beg&&q[1].some(r=>(J.adj[r]||[]).includes(J.sel));
  if(ok){J.score++;FX.SFX.hit2(1)}else{if(near)J.score+=.5;FX.SFX.wrong()}
  gev("ans",{mode:J.id,ok,combo:0,kind});
  // 間違えた問題を覚えておく（正解したら一覧から外す）
  {const all=store.jmiss=store.jmiss||{},set=new Set(all[J.id]||[]);ok?set.delete(q[0]):set.add(q[0]);all[J.id]=[...set];save()}
  d3.selectAll("#jMap .rg").classed("sel",false).classed("right",d=>q[1].includes(d.r)).classed("wrong",d=>!ok&&d.r===J.sel);
  for(const b of $("jBtns").children)b.className=q[1].includes(b.dataset.r)?"right":!ok&&b.dataset.r===J.sel?"wrong":"";
  $("jRes").hidden=false;$("jRes").innerHTML=`<b class="${ok?"o":"x"}">${ok?"○ 正解！":near?"△ おしい！隣の地方 +0.5点":"× ざんねん"}</b>　正解：${q[1].map(r=>names[r]).join("・")}<br>${escH(q[2])}${J.id==="jreg"?`<br>🧠 覚え方：${escH(window.MEMO.jreg[window.JREG.q.indexOf(q)]||"")}`:""}`;
  $("jScore").textContent=`${J.score}点`;$("jGuess").hidden=true;$("jNext").hidden=false;$("jNext").textContent=J.i+1>=J.qs.length?"結果を見る":"次へ";
}
function jNext(){FX.SFX.tap();if(J.end){jStart(J.id,true);return}if(J.i+1<J.qs.length){J.i++;jShow();return}
  const kind=J.id==="jreg"?"jreg":"detail";
  if(!J.review){ // 復習は、記録やバッジに入れない
    if(window.STAT)STAT.bump("sg");
    gev("fin",{mode:J.id,kind,score:J.score,n:J.qs.length,time:0,max:0,beg:J.beg});
    if(!J.beg){const all=store.jrec=store.jrec||{},r=all[J.id];if(!r||J.score/J.qs.length>r.b/r.m)all[J.id]={b:J.score,m:J.qs.length};save()}
  }
  const left=jMiss(J.id).length;
  $("jPic").innerHTML="";for(const b of $("jBtns").children)b.className="";$("jQ").textContent=`結果：${J.score} / ${J.qs.length}`;$("jRes").hidden=false;$("jRes").innerHTML="おつかれさま！もう一度遊ぶと、ちがう問題が出ます。";
  $("jNext").hidden=!left;$("jNext").textContent=`間違えた問題を復習（${left}問）`;$("jGuess").hidden=false;$("jGuess").disabled=false;$("jGuess").textContent="もう一回";J.done=true;J.end=true;if(!J.review)addHist(DETAIL[J.id].name,`${J.score}/${J.qs.length}`,J.score>=7)}
$("goJreg").onclick=()=>{FX.SFX.tap();toHome("dsel");dList()};
$("dselBack").onclick=()=>{FX.SFX.tap();home()};
$("jGuess").onclick=()=>{if(J.end){jStart(J.id);return}jGuess()};
$("jNext").onclick=jNext;
$("jBack").onclick=()=>{FX.SFX.tap();FX.bgm(false);home()};
// ---- 資料：左側通行の国マップ ----
function drawLeft(){
  const svg=d3.select("#dLeftMap");if(!feats.length){setTimeout(drawLeft,400);return}
  svg.selectAll("*").remove();const Wd=960,Hd=960;svg.attr("viewBox",`0 0 ${Wd} ${Hd}`);
  const ff=feats;
  const pj=merc(Wd-8,Wd/2,Hd/2),pp=d3.geoPath(pj);
  const L=new Set(C.filter(c=>c.drive==="L").map(c=>c.a));
  svg.append("g").selectAll("path").data(ff).join("path").attr("class",f=>"c"+(L.has(byNum.get(f.id))&&!TINY.has(byNum.get(f.id))?" l":"")).attr("d",pp);
  const dots=C.filter(c=>c.drive==="L"&&TINY.has(c.a)).map(c=>{const f=featByA.get(c.a);const p=PTS[c.a]||(f?geoCen(f):null);return p?pj(p):null}).filter(Boolean);
  svg.append("g").selectAll("circle").data(dots).join("circle").attr("class","dot").attr("r",4).attr("cx",d=>d[0]).attr("cy",d=>d[1]);
}
$("dLeft").onclick=()=>{FX.SFX.tap();const w=$("dLeftW");w.hidden=!w.hidden;if(!w.hidden)drawLeft()};
$("goDocs").onclick=()=>{FX.SFX.tap();toHome("docs");renderDocs()};
$("dSearch").oninput=()=>renderDocs();
$("dBack").onclick=()=>{FX.SFX.tap();menu()};
$("ddClose").onclick=()=>{FX.SFX.tap();$("dDetail").hidden=true};

// 文字・言語編の出題：文字はカード、文や単語は看板（国が分からない共通デザイン）
const escH=t=>String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function signHTML(q){
  if(q.kind==="c"||q.kind==="s"||q.kind==="a")return `<div class="ftile">${window.textPic("lang",q.text)}</div>`;
  let h=0;for(const ch of q.text)h=(h*31+ch.charCodeAt(0))>>>0;
  const type=["shop","street","notice","guide"][h%4];
  return `<div class="sign sg-${type}"><span>${escH(q.text)}</span></div>`;
}
function alertLoad(){$("s-lang").textContent="読み込めませんでした。通信を確認して、もう一度押してください"}
// 紙吹雪（5コンボ・10コンボ）
function confetti(big){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const cv=document.createElement("canvas");cv.className="confetti";document.body.append(cv);
  const dpr=devicePixelRatio||1,w=innerWidth,h=innerHeight;cv.width=w*dpr;cv.height=h*dpr;
  const x=cv.getContext("2d");x.scale(dpr,dpr);
  const cols=["#ffd23f","#2fb9a5","#ff6b5b","#5aa9e6","#ffffff"];
  const ps=Array.from({length:big?160:90},()=>({x:w/2+(Math.random()-.5)*w*.3,y:h*.25,vx:(Math.random()-.5)*9,vy:-Math.random()*9-3,r:Math.random()*6+4,a:Math.random()*6,va:(Math.random()-.5)*.3,c:cols[Math.random()*cols.length|0]}));
  const t0=performance.now();
  (function f(t){
    const e=t-t0;x.clearRect(0,0,w,h);
    for(const p of ps){p.vy+=.25;p.x+=p.vx;p.y+=p.vy;p.a+=p.va;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.globalAlpha=Math.max(0,1-e/1800);x.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);x.restore()}
    if(e<1800)requestAnimationFrame(f);else cv.remove();
  })(t0);
}

// ===================== 対戦 =====================
// 削り合いの早押し：持ち点100、1問10秒。先に正解した人が「残り秒数×連続ボーナス」をほかの全員に与える
let HP0=100,QT=10,SHOW=10000;const MISS=5,GRACE=700; // 体力と制限時間は部屋の設定で変わる
// 対戦のモード。max：入れる人数
const BMODES={battle:{nm:"バトル",max:4,d:"早く正解すると、ほかの全員にダメージ。最後まで残った人の勝ち（4人まで）"},race:{nm:"レース",max:10,d:"同じ10問を、自分のペースで解いて先にゴールした順（10人まで）"},royale:{nm:"バトロワ",max:10,d:"答えるまでの秒数が、自分へのダメージ。だんだんきつくなる（10人まで）"},team:{nm:"チーム",max:4,d:"2対2や1対3。チームで体力を分け合う（4人まで）"}};
const TM={a:"赤チーム",b:"青チーム"};
// チームの体力は1つ。units は体力バーに出すかたまり（ふつうは1人ずつ、チームなら2チーム）
const mates=p=>B.md==="team"?B.players.filter(q=>q.tm===p.tm):[p];
const foes=p=>B.players.filter(q=>!q.out&&(B.md==="team"?q.tm!==p.tm:q!==p));
const hurt=(p,d)=>{for(const x of mates(p))x.hp=Math.max(0,x.hp-d)};
const setStreak=(p,n)=>{for(const x of mates(p))x.streak=n};
const sidesLeft=()=>new Set(B.players.filter(p=>!p.out).map(p=>B.md==="team"?p.tm:p)).size;
function setUnits(){B.units=B.md==="team"?["a","b"].map(t=>{const mem=B.players.filter(p=>p.tm===t);return {tm:t,mem,me:mem.some(p=>p.me),name:TM[t]+"："+mem.map(p=>p.me?"あなた":p.name).join("・"),hp0:mem[0]?mem[0].hp0:HP0}}):null}
// バトロワのダメージ：正解＝かかった秒数、まちがい・時間切れ＝10。問題が進むごとに倍率 +0.2
const royMult=k=>1+.2*k;
function royDmg(p,v,k){const h=p.hc||"";return (v&&v.ok===1?v.t/1000:v&&v.ok===2?5:10)*royMult(k)*(h.includes("w")?1.5:1)}
function royApply(ps,k,get){const al=ps.filter(p=>!p.out),ds=new Map();for(const p of al){const d=royDmg(p,get(p),k);ds.set(p,d);p.raw=(p.raw==null?p.hp:p.raw)-d;p.hp=Math.max(0,p.raw)}
  // 全員が同時に0になったら、いちばん多く残っていた人の勝ち
  if(al.length&&!al.some(p=>p.raw>0)){const mx=Math.max(...al.map(p=>p.raw)),top=al.filter(p=>p.raw>mx-1e-6);if(top.length===1)top[0].raw=top[0].hp=.01}
  for(const p of al)if(p.hp<=0){p.out=true;p.outAt=k}return ds}
// バトロワの大逆転チャンス：いちばん負けている人が正解していたら回復
function royHeal(h,ls,get){if(h==="rev")for(const p of ls){const v=get(p);if(!p.out&&v&&v.ok===1){p.hp=Math.min(p.hp0||HP0,p.hp+HEAL);p.raw=p.hp}}}
const CPUS=[{name:"CPU・やさしい",p:.55,mu:6.2,ic:"@1210101",bn:"b12",tt:"見習いコンピューター"},{name:"CPU・ふつう",p:.7,mu:4.8,ic:"@0423220",bn:"b02",tt:"地図好きコンピューター"},{name:"CPU・つよい",p:.85,mu:3.4,ic:"@245b627",bn:"b03",tt:"本気のコンピューター"}];
const LEAD=6600,VST=2500; // 対戦が始まるまでの時間（VS演出・編の発表・3、2、1）
const EDS={flag:"国旗",cap:"地域・首都",lang:"文字",plate:"ナンバー",domain:"ドメイン",phone:"電話番号",mix:"ミックス",jreg:"日本（8地方）"};
const XMODES={jreg:{name:"日本（8地方）",q:"日本のどの地方？"}};
const DQ={};
for(const [id,R] of Object.entries(DETAIL)){EDS[id]=R.name;XMODES[id]={name:R.name,q:`${R.short}のどの地方？`};DQ[id]=R.q.map((x,i)=>({m:id,a:x[1][0],set:new Set(x[1]),text:x[0],expl:x[2],id:id+"|"+i}))}
let B=null;
// ---- 名前：NGワードをはじく。配信者モードでは、相手の名前をかくす ----
const NGW=["死ね","殺す","ころす","きちがい","ガイジ","がいじ","まんこ","ちんこ","ちんぽ","せっくす","れいぷ","おっぱい","ふぇら","うんこ","きんたま","くそがき","やりまん","土人","fuck","shit","bitch","nigger","nigga","faggot","penis","vagina","pussy","cunt","hitler","nazi"].map(normN);
function normN(t){return String(t).normalize("NFKC").toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[\s\-_.,・*ー〜~!！?？'"|/\\]/g,"")}
const isNG=t=>{const n=normN(t);return n==="しね"||NGW.some(w=>n.includes(w))};
function okName(v){v=String(v||"").trim().slice(0,10);if(!v)return "";if(isNG(v)){if(window.GSX)GSX.toast("その名前は使えません","🚫");return ""}return v}
const shN=n=>isNG(n||"")?"ななし":n||"ななし";           // ほかの人の名前を出すとき
const who=(n,i)=>store.strm?"プレイヤー"+(i+1):shN(n);   // 対戦相手の名前
const codeH=c=>store.strm?'<button class="code hid" data-code="'+escH(c)+'">タップで合言葉を表示</button>':'<div class="code">'+escH(c)+'</div>';
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".code.hid");if(b){const on=b.classList.toggle("show");b.textContent=on?b.dataset.code:"タップで合言葉を表示"}});
// ---- ハプニング：1問あたり約10%。負けている人に有利にはたらく ----
const HAPS={x3:["💥","ボーナス問題","この問題だけ、ダメージ3倍"],rev:["🔄","大逆転チャンス","負けている人が正解すると、体力が回復"],hint:["🎁","ヒントの宝箱","負けている人にだけ、ヒントが出る"],map:["🙃","地図がへん","地図がひっくり返る（負けている人はふつう）"]};
const losers=ps=>{const al=ps.filter(p=>!p.out),mn=Math.min(...al.map(p=>p.hp)),mx=Math.max(...al.map(p=>p.hp));return mx-mn<.01?[]:al.filter(p=>p.hp<mn+.01)};
// 問題kで起きること。全員の画面で同じになるよう、問題の種（seed）とその時の体力だけで決める
function hapAt(k){
  if(!B||B.noHap||k<1)return "";const al=B.players.filter(p=>!p.out),r=seeded("hap-"+B.seed+"-"+k);
  const gap=al.length?(Math.max(...al.map(p=>p.hp))-Math.min(...al.map(p=>p.hp)))/(al[0].hp0||HP0):0;
  if(r()>=.08+.07*Math.min(1,gap))return "";
  const q=B.seq[k%B.seq.length],L=losers(B.players).length;
  let c=B.md==="royale"?[]:["x3","x3"];if(L)c.push("rev","rev");if(!isReg(q.m)){if(L)c.push("hint");c.push("map")}
  return c.length?c[r()*c.length|0]:"";
}
const HEAL=20;
function hapWin(h,win,ls,d){if(h==="x3")d*=3;if(h==="rev"&&ls.includes(win))for(const x of mates(win))x.hp=Math.min(x.hp0||HP0,x.hp+HEAL);return d}
// ハプニングの発表
function hapShow(){const h=B.hap;hapOff();MAPFX="";if(!h)return;const [ic,nm,ds]=HAPS[h],L=losers(B.players),lose=L.includes(B.me);
  if(h==="map"&&!lose)MAPFX=seeded("mp-"+B.seed+"-"+B.k)()<.5?"flip":"up";
  const el=document.createElement("div");el.className="hapc";el.id="hapc";el.innerHTML='<i>'+ic+'</i><b>'+nm+'</b><span>'+(h==="map"?(lose?"相手の地図だけ、ひっくり返っている":MAPFX==="flip"?"地図が左右反転":"地図が逆さま"):ds)+'</span>';$("qbar").append(el);
  setTimeout(()=>{if(B&&B.on&&!B.qdone){FX.SND.hap();FX.big(ic+" "+nm+"！","hapf",1500)}},650);
  if(h==="hint"&&lose&&!isReg(B.q.m)){const c=byA.get(B.q.a),d=document.createElement("div");d.className="bhint";d.textContent="🎁 ヒント："+(RGN[c&&c.reg]||"？")+"の「"+(c.ja[0])+"」から始まる国";$("qimg").append(d)}}
function hapOff(){const e=$("hapc");if(e)e.remove()}
const f2=n=>n.toFixed(2);
// 世界地図の編（ランダム対戦で混ぜる）。日本編・詳細編は入れない
const WORLD=()=>["flag","cap","lang","plate"].concat(FEATM.filter(featReady));
const edList=ed=>String(ed||"mix").split("+").filter(Boolean);
const edName=ed=>ed==="all"?"全編":edList(ed).map(e=>EDS[e]||(MODES[e]&&MODES[e].name.replace("編",""))||e).join("＋");
// ランダム対戦の編：単発3%・2編23%・3編50%・4編以上22%・全編2%
function randEd(){const W=shuffle(WORLD().slice()),r=Math.random();
  const n=r<.03?1:r<.26?2:r<.76?3:r<.98?Math.min(W.length-1,4+Math.floor(Math.random()*Math.max(1,W.length-4))):W.length;
  return W.slice(0,Math.max(1,Math.min(n,W.length))).join("+")}
function poolFor(ed){return ed==="cap"?CQ:ed==="flag"?FQ:ed==="plate"?PQ:ed==="lang"?LQ:isReg(ed)?DQ[ed]:FT[ed]?FT[ed]:FQ.concat(PQ,LQ)}
function setFor(q){return q.m==="flag"?flagSet(q.a):q.m==="plate"?sameLook.get(q.key):q.set}
const needLang=ed=>edList(ed).some(e=>e==="lang"||e==="mix")&&!LQ;
// 編が複数のときは、1問ごとにどの編から出すかを決める（全員同じ順番になる）
function makeSeq(ed,seed){
  const L=edList(ed);if(L.length<2)return shuffle(poolFor(L[0]||ed).slice(),seeded("b-"+ed+"-"+seed));
  const P=L.map(e=>shuffle(poolFor(e).slice(),seeded("b-"+e+"-"+seed))).map((p,i)=>({p,i:0})).filter(x=>x.p.length),rnd=seeded("m-"+ed+"-"+seed),out=[];
  for(let k=0;k<300&&P.length;k++){const x=P[Math.floor(rnd()*P.length)];out.push(x.p[x.i++%x.p.length])}
  return out}
// 記録：1問ごとに「ミリ秒×2＋正解なら1」、答えていなければ -1
const encRec=r=>r.map(v=>v==null?-1:v).join(",");
const decRec=s=>String(s||"").split(",").filter(x=>x!=="").map(Number);
function recStats(r){const a=r.filter(v=>v>=0);if(!a.length)return {p:.5,mu:6};return {p:a.filter(v=>v%2).length/a.length,mu:a.reduce((s,v)=>s+Math.floor(v/2)/1000,0)/a.length}}
function cpuEv(c){if(Math.random()<.1)return null;const s=QT/10;return {t:Math.min(9.6*s,Math.max(1.1*s,(c.mu+(Math.random()-.5)*3)*s)),ok:Math.random()<c.p}}
function oppEv(p){
  const s=p.src;
  if(s.rec){const r=s.recA||(s.recA=decRec(s.rec));
    if(B.k<r.length){const v=r[B.k];return v<0?null:{t:Math.floor(v/2)/1000,ok:v%2===1}}
    return cpuEv(s.st||(s.st=recStats(r)));} // 記録が終わったあとは、その人の正解率と速さで続ける
  return cpuEv(s.cpu);
}
const chipEl=p=>document.querySelectorAll("#hpRow .pc")[B.units?B.units.findIndex(u=>u===p||u.mem.includes(p)):B.players.indexOf(p)];
const newPlayer=(name,extra)=>Object.assign({name,hp:HP0,streak:0,out:false},extra||{});
function battleUI(){
  st.playing=true;document.body.classList.remove("home");
  hidePanels();$("qno").hidden=true;$("combo").hidden=true;$("next").hidden=true;
  $("hud").hidden=false;$("qbar").hidden=false;$("bSkip").hidden=true;$("guessBar").hidden=false;$("idkBtn").hidden=true;autoLbl();
  PF.plays++;save();
  FX.bgm(true);
}
// ---- ローカル対戦（CPU・ゴースト）----
async function startBattle(cfg){
  if(needLang(cfg.ed))await loadLang();
  if(isReg(cfg.ed))await jLoad(cfg.ed);
  HP0=cfg.hp||100;QT=cfg.qt||10;SHOW=10000;
  const me=newPlayer(store.name||"あなた",Object.assign({me:true,ic:store.icon,tm:"a"},rkLook()));
  B=Object.assign({},cfg,{on:true,k:0,seq:makeSeq(cfg.ed,cfg.seed),rec:[],timers:[],me,
    players:[me].concat(cfg.opps.slice(0,9).map((o,i)=>newPlayer(o.cpu?o.name:who(o.name,i+1),{src:o,tm:o.tm,ic:o.ic||o.cpu&&o.cpu.ic||"👻",bn:o.bn||o.cpu&&o.cpu.bn||"",tt:o.tt||o.cpu&&o.cpu.tt||"",lv:o.lv||0,c:o.c||""})))});for(const p of B.players)p.hp0=HP0;setUnits();
  battleUI();showQuestion();$("qimg").style.visibility="hidden";$("ttl").textContent=`${B.label}・まもなく開始`;const X=B,it=VS.show(B.players,B.md==="team",cfg.ann?edCards(cfg.ed):"");
  B.timers.push(setTimeout(()=>{if(B===X&&B.on){bCountIn();B.timers.push(setTimeout(bNext,CD))}},it));
}
function bClear(){for(const t of B.timers)clearTimeout(t);B.timers=[];clearInterval(B.tick)}
function showQuestion(){
  const q=B.seq[B.k%B.seq.length];
  Object.assign(B,{q,qdone:false,locked:new Set(),cd:4,hideOut:null,hap:""});hapOff();MAPFX="";for(const p of B.players)p.ans=null;
  $("qimg").style.visibility="";clearMarks();clearSel();clearPins();renderQ(q);$("ttl").textContent=`${B.label}・第${B.k+1}問`;
  const hc=B.me&&B.me.hc||"";
  if(hc.includes("f")&&q.m!=="flag"&&!isReg(q.m)){const d=document.createElement("div");d.className="bhint";d.innerHTML=`答えの国旗 <img src="${flagURL(q.a)}" alt="">`;$("qimg").append(d)}
  if(hc.includes("t")&&!isReg(q.m)){const RG={eu:"ヨーロッパ",as:"アジア",af:"アフリカ",na:"北アメリカ・中米",sa:"南アメリカ",oc:"オセアニア"},c=byA.get(q.a);
    B.timers.push(setTimeout(()=>{if(!B||B.q!==q||B.qdone)return;const d=document.createElement("div");d.className="bhint";d.textContent=`ヒント：${RG[c&&c.reg]||"？"}の国`;$("qimg").append(d)},4000))}
  $("sheet").classList.remove("on","good");$("next").hidden=true;$("btoast").textContent="";$("tbar").style.width="100%";
  renderHud();
}
function bNext(){
  bClear();showQuestion();$("qimg").style.visibility="";goFx();B.hap=hapAt(B.k);hapShow();
  requestAnimationFrame(()=>{draw();
    B.t0=performance.now();
    for(const p of B.players){if(p.me||p.out)continue;const ev=oppEv(p);if(ev)B.timers.push(setTimeout(()=>bOpp(p,ev.ok),ev.t*1000))}
    B.tick=setInterval(bTick,50);
  });
}
const bEl=()=>B.rt?(srvNow()-B.qs)/1000:(B.t0?(performance.now()-B.t0)/1000:0);
function bTick(){
  const e=bEl();
  $("tbar").style.width=Math.max(0,Math.min(1,1-e/QT))*100+"%";
  $("tbar").classList.toggle("hurry",e>=QT-3);
  const r=Math.ceil(QT-e);
  if(e>=0&&r<=3&&r>0&&r<B.cd&&!B.qdone){B.cd=r;FX.SFX.beep(r===1);FX.big(String(r),"cd hurry",650);FX.edgePulse()}
  // 時間切れ：最後にえらんでいた国で自動的にGUESS
  if(e>=QT&&sel&&!B.qdone&&!B.me.out&&!B.locked.has(B.me)){const s=sel;clearSel();bAnswer(s.a,s.fid,QT)}
  if(B.rt)return rtTick(e);
  if(e>=QT)bTimeUp();
}
// リアクション（スタンプ）
let rxLast=0;
function showRx(p,e){const el=chipEl(p);if(!el)return;const r=el.getBoundingClientRect(),n=document.createElement("div");n.className="fx-rx";n.textContent=e;
  n.style.left=(r.left+r.width/2-17)+"px";n.style.top=(r.top)+"px";(document.getElementById("fxl")||document.body).append(n);
  n.animate([{transform:"translateY(0) scale(.4)",opacity:0},{transform:"translateY(-18px) scale(1.25)",opacity:1,offset:.2},{transform:"translateY(-46px) scale(1)",opacity:0}],{duration:1500,easing:"ease-out"}).onfinish=()=>n.remove()}
function sendRx(e){if(!B||!B.on)return;const now=Date.now();if(now-rxLast<700)return;rxLast=now;FX.SFX.tap();showRx(B.me,e);
  if(B.rt)B.rt.ref.child("rx").push({u:B.rt.uid,e,t:TS()}).catch(()=>{})}
document.querySelectorAll("#rxBar button").forEach(b=>b.onclick=()=>sendRx(b.dataset.e));
let toastT=0;function bToast(t){const el=$("btoast");el.textContent=t;clearTimeout(toastT);toastT=setTimeout(()=>{el.textContent=""},1200)}
function fxMiss(p){
  FX.popNum(chipEl(p),"−"+f2(MISS),"miss");
  if(p.me){FX.SFX.wrong();FX.shake($("app"));FX.flash()}else bToast(`${p.name} ミス −${f2(MISS)}pt`);
}
function bAnswer(a,fid,tf){
  const me=B.me;
  if(B.qdone||me.out||B.locked.has(me))return;
  const t=tf!=null?tf:bEl();if(!(t>=0)||t>QT||(!B.rt&&!B.t0))return;
  const ok=setFor(B.q).has(a);
  gev("bans",{ok,t});
  (B.pick||(B.pick={}))[B.k]=a||"";
  B.rec[B.k]=Math.round(t*1000)*2+(ok?1:0);
  recAns(B.q.a,ok);save();
  if(B.md==="royale"&&!B.rt){me.ans={t:t*1000,ok:ok?1:0,a};B.locked.add(me);royMine(ok,t,a);return royAll()}
  if(B.rt)return rtSend(a,t,ok?1:(B.me.hc&&B.me.hc.includes("r")&&!isReg(mode)&&nearKm(a,setFor(B.q))<1500?2:0),fid);
  if(ok)return bResolve(me,t);
  bMiss(me);if(a)mark(a,"wrong");
}
// バトロワ：自分が答えたとき（ほかの人の答えは、その問題が終わるまで見せない）
function royMine(ok,t,a){if(ok)FX.SFX.hit2(1);else{FX.SFX.wrong();if(a)mark(a,"wrong")}$("guessLbl").textContent=ok?`${f2(t)}秒で正解！ ほかの人を待っています…`:"まちがい… ほかの人を待っています…"}
function royAll(){if(B.players.every(x=>x.out||B.locked.has(x)))bResolve(null,bEl())}
function bOpp(p,ok){
  if(!B||!B.on||B.qdone||p.out||B.locked.has(p))return;
  const t=bEl();
  if(B.md==="royale"){const S0=setFor(B.q),pool=isReg(mode)?Object.keys(DETAIL[mode].names).filter(r=>!S0.has(r)):C.filter(c=>!S0.has(c.a)).map(c=>c.a);p.ans={t:t*1000,ok:ok?1:0,a:ok?[...S0][0]:pool[Math.random()*pool.length|0]};B.locked.add(p);bToast(`${p.name} が回答`);return royAll()}
  // 相手がえらんだ国を地図に出す（CPUのまちがいは、正解以外の国からえらぶ）
  const set=setFor(B.q),ci=B.players.indexOf(p);
  if(ok)addPin(p.name,[...set][0],null,PINC[ci%4],true);
  else if(p.src&&p.src.cpu){const pool=isReg(mode)?Object.keys(DETAIL[mode].names).filter(r=>!set.has(r)):C.filter(c=>!set.has(c.a)).map(c=>c.a);addPin(p.name,pool[Math.random()*pool.length|0],null,PINC[ci%4],false)}
  if(ok)return bResolve(p,t);
  bMiss(p);
}
function bMiss(p){
  hurt(p,MISS);setStreak(p,0);B.locked.add(p);renderHud();fxMiss(p);
  // 残っている全員がミスしたら、その問題はおしまい
  if(B.players.every(x=>x.out||B.locked.has(x)))bResolve(null,0);
}
function bTimeUp(){bResolve(null,QT)}
function bResolve(win,t){
  if(B.qdone)return;B.qdone=true;bClear();
  if(B.rec[B.k]==null)B.rec[B.k]=null;
  let dmg=0,mult=1;const penal=[],targets=[];
  if(B.md==="royale"){const was=B.players.filter(p=>!p.out),ls=losers(B.players),roy=royApply(B.players,B.k,p=>p.ans);royHeal(B.hap,ls,p=>p.ans);bShow({roy,ans:p=>p.ans,targets,penal,outs:was.filter(p=>p.out)});B.timers.push(setTimeout(bAfter,SHOW));return}
  if(win){
    setStreak(win,win.streak+1);mult=1+0.2*(win.streak-1);dmg=hapWin(B.hap,win,losers(B.players),Math.max(0,QT-t)*mult);
    targets.push(...foes(win));for(const p of B.md==="team"?targets.slice(0,1):targets)hurt(p,dmg);for(const p of targets)p.streak=0;
  }else{
    for(const p of B.players)if(!p.out&&!B.locked.has(p)){hurt(p,MISS);setStreak(p,0);penal.push(p)}
  }
  const outs=[];for(const p of B.players)if(p.hp<=0&&!p.out){p.out=true;p.outAt=B.k;outs.push(p)}
  bShow({win,t,dmg,mult,targets,penal,outs,allMiss:!win&&t<QT});
  B.timers.push(setTimeout(bAfter,SHOW));
}
// 1問の結果を表示（ローカル・リアルタイム共通）。HPはすでに計算済み
function bShow({win,t,dmg,mult,targets,penal,outs,allMiss,roy,ans}){
  clearSel();svg.interrupt();
  const set=setFor(B.q);for(const c of set)mark(c,"right");
  const hpNow=B.players.map(p=>p.hp);
  let head,sub="";
  if(roy){
    const me=B.me,v=ans(me),d=roy.get(me),ok=!!(v&&v.ok===1);const by=new Map();B.players.forEach((p,i)=>{const a=ans(p);if(p.me||!a||!roy.has(p))return;const k=a.ok===1?B.q.a:a.a||a.f||"",o=by.get(k);if(o)o.n++;else by.set(k,{p,a,i,n:0})});by.forEach(({p,a,i,n},k)=>addPin(p.name+(n?` ほか${n}人`:""),a.ok===1?k:a.a||null,a.f||null,PINC[i%4],a.ok===1)); // 同じ国の人は1本のピンにまとめる
    head=d==null?"観戦中":ok?`${f2(v.t/1000)}秒で正解！`:v&&v.ok===2?"おしい！（同じ地方）":v?"まちがい":"時間切れ";
    sub=d==null?`この問題の倍率 ×${royMult(B.k).toFixed(1)}`:`あなたに −${f2(d)}pt（倍率 ×${royMult(B.k).toFixed(1)}）`;
    $("mark").textContent=ok?"○":"×";$("mark").className="mark "+(ok?"o":"x");$("sheet").classList.toggle("good",ok);
    renderHud();roy.forEach((x,p)=>FX.popNum(chipEl(p),"−"+f2(x),ans(p)&&ans(p).ok===1?"dmg":"miss"));if(ok)FX.hitFx();else if(d!=null){FX.flash();FX.shake($("app"))}
    setTimeout(()=>pulseAt(B.q.a,ok),760);
  }else if(win){
    head=win.partial?`${win.me?"あなた":win.name}が おしい！（同じ地方で半分の攻撃）`:`${win.me?"あなた":win.name}が ${f2(t)}秒で正解！`;
    sub=`${B.md==="team"?TM[win.tm==="a"?"b":"a"]:"ほかの全員"}に −${f2(dmg)}pt`+(mult>1?`（連続 ×${mult.toFixed(1)}）`:"")+(B.hap==="x3"?"（ボーナス ×3）":"")+(B.hap==="rev"?"（大逆転チャンス）":"");
    $("mark").textContent=win.me?"○":"×";$("mark").className="mark "+(win.me?"o":"x");
    $("sheet").classList.toggle("good",!!win.me);setTimeout(()=>pulseAt(B.q.a,!!win.me),760);
    // 攻撃の演出：数字は当たったときに減らす
    targets.forEach(p=>{p.hp=Math.min(p.hp0||HP0,p.hp+dmg)});B.hideOut=new Set(outs);
    renderHud();
    if(win.me){FX.SFX.hit2(win.streak);FX.hitFx()}else FX.SFX.tap();
    FX.SFX.attack();FX.shoot(chipEl(win),(B.units?targets.slice(0,1):targets).map(chipEl),win.me?"#ffd23f":"#ff6b5b");
    setTimeout(()=>{
      B.players.forEach((p,i)=>{p.hp=hpNow[i]});B.hideOut=null;renderHud();
      FX.SFX.hit();(B.units?targets.slice(0,1):targets).forEach(p=>{FX.popNum(chipEl(p),"−"+f2(dmg),"dmg");FX.shards(chipEl(p),win.me?"#ffd23f":"#ff6b5b",Math.min(26,8+dmg*1.5|0))});
      if(targets.includes(B.me)){FX.shake($("app"),1.6);FX.flash();FX.bullets(3);FX.SFX.gun(3)}
    },430);
    if(win.me&&win.streak>=2)setTimeout(()=>streakFx(win.streak),650);
    if(!win.me&&win.streak>=2)setTimeout(()=>FX.chipText(chipEl(win),win.streak+" STREAK!"),500);
    if(!win.me&&win.src&&win.src.cpu&&Math.random()<.35)setTimeout(()=>showRx(win,["😂","🔥","👏"][Math.random()*3|0]),900);
  }else{
    head=allMiss?"全員ミス":"時間切れ";sub=penal.length?`答えなかった人は −${f2(MISS)}pt`:"";
    $("mark").textContent="−";$("mark").className="mark x";
    renderHud();penal.forEach(p=>FX.popNum(chipEl(p),"−"+f2(MISS),"miss"));
    if(penal.includes(B.me)){FX.SFX.wrong();FX.flash()}
  }
  if(outs.length)setTimeout(()=>{FX.SFX.ko();FX.big(outs.some(p=>p.me)?"KO…":outs.length>1?outs.length+"人 KO":outs[0].name+" KO","ko",1300);FX.flash("rgba(255,255,255,.6)");FX.shake($("app"),2.2);outs.forEach(p=>FX.shards(chipEl(p),"#ff5a5f",30))},900);
  FX.level(B.me.out?0:B.me.streak);
  $("bSkip").hidden=!B.me.out;
  const q=B.q,c=byA.get(q.a);
  // 振り返り用の記録
  const others={};if(B.rt){const A=rtAns(B.k);B.players.forEach(p=>{if(!p.me&&A[p.id])others[p.name]={a:A[p.id].a,ok:!!A[p.id].ok}})}
  (B.log||(B.log=[]))[B.k]={q,set:[...set],win:win?(win.me?"あなた":win.name):null,t:win?t:null,mine:(B.pick||{})[B.k],others};
  const hasF=!isReg(mode)&&byA.has(q.a);$("rflag").src=hasF?flagURL(q.a):"";$("rflag").style.visibility=hasF?"":"hidden";$("rname").textContent=head;$("rdrive").textContent=sub;
  let tip;
  if(q.m==="flag")tip=`${c.ja}：${c.tip.replace(/^(左|右)側通行。/,"")}`;
  else if(q.m==="plate")tip=`${[...set].map(nameOf).join("・")}：${q.v.m||""}`;
  else tip=`${q.expl}　正解：${[...set].map(nameOf).join("・")}`;
  $("rtip").textContent=tip;$("rtrv").textContent=!isReg(mode)?trv(q.a):"";setMemo(q.m==="plate"?q.v.m||"":memoOf(q));$("rsame").textContent=q.m==="flag"?sameFlagMsg(q.a):"";$("ryours").textContent="";
  $("sheet").classList.add("on");
  $("next").hidden=false;$("next").disabled=false;$("next").textContent=B.rt?"次へ（全員が押すとスキップ）":"次へ";
  focus(q.a);setTimeout(paint,50);
  $("autoTg").hidden=B.me.out;autoArm();
}
// 解説の自動スキップ（対戦中に切り替えられる）
function autoLbl(){$("autoTg").textContent=`自動スキップ ${store.autoSkip?"ON":"OFF"}`;$("autoTg").classList.toggle("on",!!store.autoSkip)}
function autoArm(){if(store.autoSkip&&B&&B.on&&!B.me.out)B.timers.push(setTimeout(()=>{if(store.autoSkip&&B&&B.on&&B.qdone&&!$("next").hidden&&!$("next").disabled)bSkipPress()},2500))}
$("autoTg").onclick=()=>{store.autoSkip=!store.autoSkip;save();FX.SFX.tap();autoLbl();if(store.autoSkip&&B&&B.on&&B.qdone)autoArm()};
// 解説のスキップ：ローカルはすぐ次へ。リアルタイムは、残っている全員が押したら次へ
function bSkipPress(){
  if(!B||!B.on||!B.qdone)return;
  if(!B.rt){bClear();return bAfter()}
  B.rt.ref.child(`sk/${B.k}/${B.rt.uid}`).set(1).catch(()=>{});
  $("next").disabled=true;$("next").textContent="ほかの人を待っています…";
}
function quitBattle(){
  if(RC&&RC.on)return quitRace();
  if(!B||!B.on)return;if(B.rt)wsFinish(false); // とちゅうでやめたら負けあつかい
  try{localStorage.removeItem("geo-rt")}catch(e){}
  bClear();B.on=false;if(B.rt)rtStop();FX.bgm(false);st.playing=false;VS.hide();hapOff();MAPFX="";
  $("sheet").classList.remove("on");$("hud").hidden=true;$("guessBar").hidden=true;
}
function bAfter(){
  if(sidesLeft()<=1)return bEnd(); // 自分が脱落しても、決着まで観戦できる
  bClear();B.k++;bCountIn();
  B.timers.push(setTimeout(bNext,CD));
}
// 次の問題の前の 3・2・1
const CD=3000;
function bCountIn(at0){
  $("sheet").classList.remove("on","good");$("next").hidden=true;$("qimg").style.visibility="hidden";
  $("ttl").textContent=`${B.label}・第${B.k+1}問`;
  [3,2,1].forEach((n,i)=>{const at=(at0||0)+i*1000;const f=()=>{if(B&&B.on)countFx(n)};at>0?B.timers.push(setTimeout(f,at)):f()});
}
// 連続正解の演出（ボイスの代わりに効果音で）
function streakFx(n){const ace=n>=5;
  if(ace){FX.big(n+" STREAK!","streak ace",2000);setTimeout(()=>{FX.flash("rgba(255,240,200,.55)");FX.shake($("app"),2);FX.shock(innerWidth/2,innerHeight*.45,"#fff3c4")},570)}
  else{FX.big(n+" STREAK!","streak",1500)}FX.flash("rgba(255,190,80,.4)");FX.shake($("app"),1.2);FX.stars(innerWidth/2,innerHeight*.45,18+Math.min(n,6)*4);FX.rays(innerWidth/2,innerHeight*.45)}
function countFx(n){if(n===3)FX.SFX.reload();FX.SFX.count(n);FX.big(String(n),"cd",900);FX.shock(innerWidth/2,innerHeight*.55,"#f6d98c")}
function goFx(){FX.SFX.go();FX.big("GO!","gofx",700);FX.flash("rgba(255,235,170,.35)");FX.shock(innerWidth/2,innerHeight*.5,"#fff")}
// 体力バー：減った分は赤い残像が少し遅れて縮む
function pinchCheck(){ // 残っている全員が体力20以下になったらピンチ用BGM
  if(!B||!B.on||B.pinch)return;const al=(B.units||B.players).filter(p=>!p.out);
  if(al.length>=2&&al.every(p=>p.hp<=20)){B.pinch=1;FX.bgm(true,"pinch")}}
function renderHud(){
  if(B.units)for(const u of B.units){const m=u.mem[0];if(m)Object.assign(u,{hp:m.hp,hp0:m.hp0,out:m.out,streak:m.streak})}
  const UN=B.units||B.players;$("hpRow").className="hp"+(UN.length>4?" many":"")+(B.units?" duo":"");pinchCheck();
  const hpCls=h=>h<=25?"cr":h<=50?"lo":"";
  $("hpRow").innerHTML=UN.map(p0=>{
    const p=B.hideOut&&(B.hideOut.has(p0)||p0.mem&&p0.mem.some(m=>B.hideOut.has(m)))?Object.assign(Object.create(p0),{out:false}):p0; // 攻撃が当たるまでは脱落を見せない
    const prev=p.shown==null?p.hp:p.shown;
    return `<div class="pc${p.tm&&B.units?" tm-"+p.tm:""}${p.me?" me":""}${p.out?" out":""}${p.streak>0&&!p.out?" aura a"+Math.min(p.streak,4):""}${p.hp<prev-.001?" hit":""}"><div class="nm2">${p.c&&WB.has(p.c)?`<img class="hpf" src="${flagURL(p.c)}" alt="">`:""}${p.ic?`<i class="lic">${LOOK.ic(p.ic)}</i>`:""}${p.mem?escH(p.name):LOOK.nm(p.me?"あなた":p.name,p.bn)}${p.hc?'<span class="hcm">🔰</span>':""}${p.streak>0&&!p.out?`<span class="sk">×${(1+0.2*p.streak).toFixed(1)}</span>`:""}</div><div class="v">${p.out?"脱落":f2(p.hp)}</div><div class="gb"><b style="width:${prev/(p.hp0||HP0)*100}%"></b><i class="${hpCls(prev)}" style="width:${prev/(p.hp0||HP0)*100}%"></i></div></div>`}).join("");
  requestAnimationFrame(()=>{
    const els=document.querySelectorAll("#hpRow .pc");
    UN.forEach((p,i)=>{const e=els[i];if(!e)return;const w=p.hp/(p.hp0||HP0)*100+"%";e.querySelector(".gb i").style.width=w;e.querySelector(".gb i").className=hpCls(p.hp);e.querySelector(".gb b").style.width=w;p.shown=p.hp});
  });
}
function qLabel(q){
  if(q.m==="flag")return `<img src="${flagURL(q.a)}" alt="">国旗`;
  if(q.m==="plate")return `<span class="rq">ナンバー</span>`;
  if(q.text)return `<span class="rq">${escH(q.text)}</span>`;
  return `<span class="rq">${escH((MODES[q.m]||XMODES[q.m]||{name:""}).name)}</span>`;
}
function showReview(){
  const L=(B&&B.log||[]).filter(Boolean);
  $("rvList").innerHTML=L.length?L.map((e,i)=>{const set=new Set(e.set),mine=e.mine;
    const my=mine==null?"未回答":mine===""?"収録外の国":nameOf(mine);
    const ot=Object.entries(e.others||{}).map(([n,v])=>`${escH(n)}：${v.a?escH(nameOf(v.a)):"収録外の国"}${v.ok?"○":"×"}`).join("　");
    return `<div class="rvi"><div class="rh">第${i+1}問 ${qLabel(e.q)}</div>正解：<b>${escH(e.set.map(nameOf).join("・"))}</b><br>
    ${e.win?`${escH(e.win)}が ${f2(e.t)}秒で正解`:"だれも正解できず"}<br>あなた：<span class="${mine&&set.has(mine)?"ro":"rx"}">${escH(my)}${mine&&set.has(mine)?" ○":mine==null?"":" ×"}</span>${ot?"<br>"+ot:""}</div>`}).join(""):'<div class="hnone">記録がありません</div>';
  $("review").hidden=false;
}
$("bReview").onclick=()=>{FX.SFX.tap();showReview()};
$("rvClose").onclick=()=>{FX.SFX.tap();$("review").hidden=true};
// 試合の後かたづけ（全部のモードで共通）：記録・連勝・本日最強・試合数
function matchEnd({rank,n,won,draw,hp,hp0,kind,ed,label,rt,team}){
  if(rt)wsFinish(won?true:draw?null:false);
  gev("bend",{rank,n,hp,hp0,kind,ed});
  $("ttl").textContent="";$("bSkip").hidden=true;$("guessBar").hidden=true;$("autoTg").hidden=true;
  $("hud").hidden=true;$("qbar").hidden=true;hidePanels();$("bend").hidden=false;$("bNote").textContent="";$("bAgain").disabled=false;$("bStreak").textContent="";
  if(won)PF.wins++;
  // 戦績：モードごとの勝ち・負け・最高順位
  const key=rt?(rt.mode==="rand"?"rand":"friend"):(/^CPU/.test(label)?"cpu":"rand"),r=(store.rec=store.rec||{})[key]||(store.rec[key]={w:0,l:0,b:0});
  if(won)r.w++;else r.l++;r.b=r.b?Math.min(r.b,rank):rank;
  addHist(label,team?(won?"勝ち":draw?"引き分け":"負け"):`${rank}位/${n}人`,won);
  if(rt){const w=rt.mode==="rand"?WS.r:WS.f;if(w>=2)$("bStreak").textContent=`🔥 ${w}連勝中！`;if(won&&rt.mode==="rand")topWin()}
  if(window.STAT&&(!rt||rt.host===rt.uid))STAT.bump(rt?"on":"cpu");
  save();
}
// 本日最強（誰かとの対戦で、今日勝った数）
function topWin(){fb().then(({db,uid})=>db.ref("top/"+today().replace(/-/g,"")+"/"+uid).transaction(cur=>Object.assign({n:(store.name||"ななし").slice(0,10),i:store.icon||"🌏",w:(cur&&cur.w||0)+1,ts:TS()},rkLook()))).catch(()=>{})}
function bEnd(){
  if(!B||!B.on)return;
  try{localStorage.removeItem("geo-rt")}catch(e){}
  bClear();B.on=false;st.playing=false;$("sheet").classList.remove("on");clearMarks();FX.bgm(false);
  if(B.rt)rtStop();
  const team=B.md==="team",me=B.me,alive=B.players.filter(p=>!p.out),n=team?2:B.players.length;
  const myOut=me.out?me.outAt:Infinity;
  // 順位：自分より長く残った人の数＋1（同じ問題で脱落したら同順位）
  const rank=team?(me.out&&foes(me).length?2:1):1+B.players.filter(p=>p!==me&&(!p.out||p.outAt>myOut||(B.md==="royale"&&me.out&&p.outAt===myOut&&p.raw>me.raw+1e-6))).length;
  hapOff();MAPFX="";const last=me.out?me.outAt:B.k;
  const rec=[];for(let i=0;i<=last;i++)rec.push(B.rec[i]==null?null:B.rec[i]);
  const res={rank,n,q:last+1,hp:me.hp,rec:encRec(rec)};
  const won=rank===1&&!me.out;
  matchEnd({rank,n,won,draw:rank===1&&me.out,hp:me.hp,hp0:me.hp0||HP0,kind:B.rt?B.rt.mode:"cpu",ed:B.rt?B.rt.ed:B.ed,label:B.label,rt:B.rt,team});
  $("bTitle").textContent=won?"勝利！":me.out&&alive.length===0?"相打ち":"結果";
  $("bRank").textContent=team?(won?"チームの勝ち":me.out&&!alive.length?"引き分け":"チームの負け"):`${rank}位 / ${n}人`;
  $("bSub").textContent=me.out?`${last+1}問目で脱落`:`${B.k+1}問で決着・残り ${f2(me.hp)}pt`;
  $("bList").innerHTML=(B.units||B.players).slice().sort((a,b)=>((b.out?b.outAt||0:1e9)-(a.out?a.outAt||0:1e9))||(b.hp-a.hp)||((b.raw||0)-(a.raw||0))).map(p=>`<div class="bl"><b>${p.mem?escH(p.name):LOOK.nm(p.me?"あなた":p.name,p.bn)}</b><span>${p.out?"脱落":f2(p.hp)+"pt"}</span></div>`).join("");
  if(won){FX.SFX.win();FX.big("WIN!","win",1800);confetti(true)}else FX.big(rank===1?"DRAW":"LOSE","lose",1500);
  $("bAgain").onclick=B.again;$("bAgain").textContent="もう一回";$("bBack").onclick=B.back||menu;
  $("bBack").textContent=B.backLabel||"メニューへ";
  if(B.rt&&B.rt.mode==="friend")setupRematch(B.rt);
  requestAnimationFrame(()=>{draw()});
  if(B.onEnd)B.onEnd(res);
}

// ===================== レース（10人まで） =====================
// 全員同じ10問を、それぞれのペースで解く。1問10秒・回答権3回・まちがえると少し止まる。先にゴールした順
let RC=null;
const RACE_N=10,RQT=10,REXP=5000,RLIMIT=215000;
const rcNow=()=>RC.rt?srvNow():Date.now();
// CPUの走り方を、先に全部決めておく（何秒後に何問目が終わるか）
function cpuRun(c,lives,fz){const ev=[];let t=0;for(let k=0;k<RACE_N;k++){let q=0,ok=false;for(let i=0;i<lives&&!ok;i++){q+=i?1+Math.random()*2+fz:Math.max(1.3,c.mu+(Math.random()-.5)*3);if(q>=RQT)break;ok=Math.random()<c.p}if(!ok)q=RQT;t+=q*1000;ev.push({t,ok});t+=REXP+CD}return ev}
async function raceStart(o){
  if(needLang(o.ed))await loadLang();if(isReg(o.ed))await jLoad(o.ed);
  if(B)B.on=false;
  RC=Object.assign({on:true,timers:[],k:0,log:[],lives:3,freeze:1},o);RC.me=RC.players.find(p=>p.me);RC.seq=makeSeq(o.ed,o.seed);RC.S=o.S||Date.now()+3000+VST+200;
  for(const p of RC.players){Object.assign(p,{i:p.i||0,c:p.c||0,f:p.f||0,t:p.t||RC.S});if(p.src)p.run=cpuRun(p.src,RC.lives,RC.freeze)}
  st.playing=true;document.body.classList.remove("home");document.body.classList.add("racing");hidePanels();
  for(const id of ["qno","combo","next","bSkip","idkBtn","autoTg"])$(id).hidden=true;for(const id of ["hud","qbar","guessBar"])$(id).hidden=false;
  $("sheet").classList.remove("on","good");$("btoast").textContent="";$("tbar").style.width="100%";PF.plays++;save();FX.bgm(true);
  renderQ(RC.seq[RC.k]);$("qimg").style.visibility="hidden";$("ttl").textContent=`${RC.label}・まもなくスタート`;clearMarks();clearSel();clearPins();lanes();
  requestAnimationFrame(()=>draw());
  RC.tick=setInterval(raceTick,100);
  if(o.resume){if(RC.me.f)raceGoal();else raceQ(RC.me.i);bToast("レースにもどりました");return}
  VS.show(RC.players,false,o.rt?edCards(o.ed):"");
  for(const n of [3,2,1]){const at=RC.S-n*1000-rcNow();if(at>0)RC.timers.push(setTimeout(()=>countFx(n),at))}
  RC.timers.push(setTimeout(()=>{goFx();raceQ(0)},Math.max(0,RC.S-rcNow())));
}
function raceQ(k){
  if(!RC||!RC.on)return;const q=RC.q=RC.seq[k%RC.seq.length],hc=RC.me.hc||"";
  Object.assign(RC,{k,phase:"q",tries:RC.lives+(hc.includes("h")?1:0),fz:0,q0:Date.now(),beep:4});
  clearMarks();clearSel();clearPins();renderQ(q);$("qimg").style.visibility="";$("ttl").textContent=`${RC.label}・第${k+1}問`;
  if(hc.includes("f")&&q.m!=="flag"&&!isReg(q.m)){const d=document.createElement("div");d.className="bhint";d.innerHTML=`答えの国旗 <img src="${flagURL(q.a)}" alt="">`;$("qimg").append(d)}
  if(hc.includes("t")&&!isReg(q.m))RC.timers.push(setTimeout(()=>{if(!RC||!RC.on||RC.q!==q||RC.phase!=="q")return;const c=byA.get(q.a),d=document.createElement("div");d.className="bhint";d.textContent=`ヒント：${RGN[c&&c.reg]||"？"}の国`;$("qimg").append(d)},4000));
  $("sheet").classList.remove("on","good");$("guessBar").hidden=false;raceLbl();requestAnimationFrame(()=>draw());
}
const rcFrozen=()=>Date.now()<RC.fz;
const raceCan=()=>RC.phase==="q"&&!rcFrozen();
function raceLbl(){if(!RC||sel)return;$("guessLbl").textContent=RC.phase==="wait"?"残り時間を待っています…":rcFrozen()?"フリーズ中…":`国をえらぶ（あと${RC.tries}回）`}
function raceAnswer(a,fid){
  if(!raceCan())return;const q=RC.q,set=setFor(q),near=(RC.me.hc||"").includes("r")&&!isReg(mode)&&!set.has(a)&&nearKm(a,set)<1500;
  if(set.has(a)||near)return raceExp(true,near);
  RC.tries--;if(a)mark(a,"wrong");FX.SFX.wrong();FX.flash();FX.shake($("app"));
  if(RC.tries<=0)RC.phase="wait"; // 回答権がなくなったら、残り時間を待つ（わざとまちがえて進むのを防ぐ）
  else{const s=RC.freeze+((RC.me.hc||"").includes("w")?1:0);RC.fz=Date.now()+s*1000;RC.timers.push(setTimeout(()=>{if(RC&&RC.on)raceLbl()},s*1000+20))}
  raceLbl();
}
function raceExp(ok,near){
  const q=RC.q,k=RC.k,me=RC.me,set=setFor(q),t=Math.min(RQT,(Date.now()-RC.q0)/1000);RC.phase="exp";
  recAns(q.a,ok);gev("bans",{ok,t});for(const c of set)mark(c,"right");clearSel();svg.interrupt();
  RC.log[k]={q,set:[...set],win:ok?"あなた":null,t,mine:ok?q.a:"",others:{}};
  me.i=k+1;if(ok)me.c++;me.t=rcNow();
  if(ok){FX.SFX.hit2(1);FX.hitFx()}else FX.SFX.tap();
  if(k+1>=RACE_N){me.f=Math.max(1,Math.round(rcNow()-RC.S));racePush();save();RC.timers.push(setTimeout(raceGoal,900));lanes();return}
  racePush();save();lanes();
  const c=byA.get(q.a),has=!isReg(mode)&&c;
  $("mark").textContent=ok?"○":"×";$("mark").className="mark "+(ok?"o":"x");$("sheet").classList.toggle("good",ok);
  $("rflag").src=has?flagURL(q.a):"";$("rflag").style.visibility=has?"":"hidden";
  $("rname").textContent=ok?(near?"おしい！ 同じ地方なので正解":`${t.toFixed(2)}秒で正解！`):"正解できませんでした";$("rdrive").textContent=`正解：${[...set].map(nameOf).join("・")}`;
  $("rtip").textContent=q.m==="flag"?c.tip.replace(/^(左|右)側通行。/,""):q.m==="plate"?(q.v.m||""):q.expl;
  $("rtrv").textContent="";setMemo(q.m==="plate"?"":memoOf(q));$("rsame").textContent=q.m==="flag"?sameFlagMsg(q.a):"";$("ryours").textContent="";$("next").hidden=true;$("autoTg").hidden=true;
  $("sheet").classList.add("on");focus(q.a);
  // 解説5秒 → 3・2・1 → 次の問題
  [3,2,1].forEach((n,i)=>RC.timers.push(setTimeout(()=>{if(!RC||!RC.on)return;if(!i){$("sheet").classList.remove("on","good");$("qimg").style.visibility="hidden"}countFx(n)},REXP+i*1000)));
  RC.timers.push(setTimeout(()=>{if(RC&&RC.on){goFx();raceQ(k+1)}},REXP+CD));
}
function raceGoal(){
  if(!RC||!RC.on)return;RC.phase="goal";clearMarks();clearSel();$("sheet").classList.remove("on","good");$("guessBar").hidden=true;$("qimg").style.visibility="";
  $("qbar").classList.remove("tall");$("qimg").className="qimg";$("qimg").innerHTML='<div class="goalf">🏁</div>';$("qq").textContent="ゴール！";$("ttl").textContent=`${RC.label}・ほかの人を待っています`;
  if(!RC.gfx){RC.gfx=1;FX.SFX.win();FX.big("GOAL!","win",1500)}lanes();
}
// 今の順位：ゴールした順 → 進んでいる順 → 先にそこへ着いた順
const racePl=()=>RC.players.slice().sort((a,b)=>(a.f||1e12)-(b.f||1e12)||b.i-a.i||a.t-b.t);
const raceGone=p=>!!RC.rt&&!p.me&&!p.f&&rcNow()-Math.max(p.t||0,RC.S)>30000; // 30秒動きがない人は、いなくなったとみなす
function lanes(){if(!RC)return;const o=racePl();
  $("hpRow").className="hp lanes";
  $("hpRow").innerHTML=o.map((p,i)=>`<div class="lane${p.me?" me":""}${raceGone(p)?" gone":""}"><b>${i+1}</b><span class="lnm">${p.ic?`<i class="lic">${LOOK.ic(p.ic)}</i>`:""}${p.me?"あなた":LOOK.nm(p.name,p.bn)}</span><span class="ltr"><i style="width:${p.i/RACE_N*100}%"></i></span><em>${p.f?"🏁"+(p.f/1000).toFixed(1):p.i+"/"+RACE_N}</em></div>`).join("")}
function raceTick(){
  if(!RC||!RC.on)return;
  const el=rcNow()-RC.S;let ch=false;
  for(const p of RC.players)if(p.run){const i=p.run.filter(e=>e.t<=el).length;if(i!==p.i){p.i=i;p.c=p.run.slice(0,i).filter(e=>e.ok).length;p.t=RC.S+p.run[i-1].t;if(i>=RACE_N)p.f=Math.round(p.run[RACE_N-1].t);ch=true}}
  if(ch||(RC.n=(RC.n||0)+1)%20===0)lanes();
  if(RC.phase==="q"||RC.phase==="wait"){const e=(Date.now()-RC.q0)/1000,r=Math.ceil(RQT-e);$("tbar").style.width=Math.max(0,1-e/RQT)*100+"%";$("tbar").classList.toggle("hurry",e>=RQT-3);
    if(r<=3&&r>0&&r<RC.beep&&RC.phase==="q"){RC.beep=r;FX.SFX.beep(r===1)}
    if(e>=RQT){if(sel&&raceCan()){const s=sel;clearSel();raceAnswer(s.a,s.fid)}if(RC.phase!=="exp")raceExp(false)}}
  if((RC.phase==="goal"&&RC.players.every(p=>p.f||raceGone(p)))||el>RLIMIT){if(!RC.endT)RC.endT=setTimeout(raceEnd,1200)}
}
function racePush(){if(RC.rt)RC.rt.ref.child("rc/"+RC.rt.uid).set({i:RC.me.i,c:RC.me.c,f:RC.me.f||0,t:TS()}).catch(()=>{})}
function raceStop(){RC.on=false;clearInterval(RC.tick);clearTimeout(RC.endT);RC.timers.forEach(clearTimeout);document.body.classList.remove("racing");$("hpRow").className="hp";FX.bgm(false);st.playing=false;try{localStorage.removeItem("geo-rt")}catch(e){}
  if(RC.rt){netFree("rt");RC.rt.ref.child("rc").off()}$("sheet").classList.remove("on","good");for(const id of ["hud","guessBar","qbar"])$(id).hidden=true}
function quitRace(){if(!RC||!RC.on)return;VS.hide();raceStop();if(RC.rt)wsFinish(false)}
function raceEnd(){
  if(!RC||!RC.on)return;raceStop();clearMarks();
  const o=racePl(),me=RC.me,rank=o.indexOf(me)+1,n=o.length,won=rank===1&&!!me.f;
  matchEnd({rank,n,won,draw:false,hp:0,hp0:1,kind:RC.rt?"friend":"cpu",ed:RC.ed,label:RC.label,rt:RC.rt});
  $("bTitle").textContent=won?"勝利！":"結果";$("bRank").textContent=`${rank}位 / ${n}人`;$("bSub").textContent=`${me.f?`${(me.f/1000).toFixed(2)}秒でゴール`:`${me.i}問目まで`}、${me.c}問正解`;
  $("bList").innerHTML=o.map((p,i)=>`<div class="bl"><b>${i+1}位　${p.me?"あなた":LOOK.nm(p.name,p.bn)}</b><span>${p.f?(p.f/1000).toFixed(2)+"秒":p.i+"問まで"}（${p.c}問正解）</span></div>`).join("");
  if(won){FX.SFX.win();FX.big("WIN!","win",1800);confetti(true)}else FX.big(rank+"位","lose",1500);
  $("bAgain").onclick=RC.again;$("bAgain").textContent="もう一回";$("bBack").onclick=RC.back||menu;$("bBack").textContent=RC.backLabel||"メニューへ";
  B={on:false,log:RC.log,back:RC.back,players:[]};if(RC.rt)setupRematch(RC.rt);requestAnimationFrame(()=>draw());
}
// フレンドの部屋のレース
async function raceRt(code,room,uid,db,resume){
  const ref=db.ref("rt/"+code),cf=room.cfg||{};netHold("rt");
  try{history.replaceState(history.state,"",location.pathname)}catch(e){}
  try{localStorage.setItem("geo-rt",JSON.stringify({code,t:Date.now()}))}catch(e){}
  wsBegin("f",code);
  const got=resume?((await ref.child("rc").once("value")).val()||{}):{};
  const players=room.order.map((u,i)=>{const p=room.players&&room.players[u]||{},g=got[u]||{};return {id:u,me:u===uid,tt:p.tt||"",lv:p.lv||0,name:who(p.name,i),ic:p.ic||"",bn:p.bn||"",hc:String((cf.hc||{})[u]||""),i:g.i||0,c:g.c||0,f:g.f||0,t:g.t||0}});
  await raceStart({players,seed:room.seed,ed:room.ed,lives:cf.rl||3,freeze:cf.rf==null?1:cf.rf,S:room.S+LEAD,resume,label:"レース",rt:{ref,uid,code,host:room.host,ed:room.ed,cfg:room.cfg||null,mode:"friend"},back:()=>openFriend(),backLabel:"もどる",again:()=>openFriend()});
  const R=RC;ref.child("rc").on("value",s=>{if(RC!==R||!R.on)return;const v=s.val()||{};for(const p of R.players){const g=v[p.id];if(!g||p.me)continue;Object.assign(p,{i:g.i||0,c:g.c||0,f:g.f||0,t:typeof g.t==="number"?g.t:rcNow()})}lanes()});
}

// ---------- オンライン（Firebase） ----------
const FBCFG={apiKey:"AIzaSyC026k2hTIH9tkYktQMN5pj1sbqULiKJoE",authDomain:"geostudy-d1e09.firebaseapp.com",databaseURL:"https://geostudy-d1e09-default-rtdb.asia-southeast1.firebasedatabase.app",projectId:"geostudy-d1e09",storageBucket:"geostudy-d1e09.firebasestorage.app",messagingSenderId:"890754391447",appId:"1:890754391447:web:e7a336211dc0f2f1a1b8d2"};
let fbP=null,SRV=0;
const srvNow=()=>Date.now()+SRV;
function loadScript(src){return new Promise((res,rej)=>{const sc=document.createElement("script");sc.src=src;sc.onload=res;sc.onerror=rej;document.head.append(sc)})}
// ---- つなぎ方：使うときだけFirebaseにつなぐ（同時接続100人の枠を節約） ----
const NET={h:new Set(),t:0,last:Date.now(),db:null};
function netHold(k){NET.h.add(k);if(NET.db)NET.db.goOnline();clearTimeout(NET.t)}
function netFree(k){NET.h.delete(k);netIdle()}
function netIdle(){clearTimeout(NET.t);NET.t=setTimeout(()=>{if(!NET.h.size&&NET.db)NET.db.goOffline()},20000)}
for(const ev of ["pointerdown","keydown"])addEventListener(ev,()=>{NET.last=Date.now()},{passive:true});
// フレンドの部屋や再戦待ちで10分さわらなかったら、切断する
setInterval(()=>{if(NET.h.has("rt"))return;if((NET.h.has("lobby")||NET.h.has("rem"))&&Date.now()-NET.last>10*60*1000){NET.last=Date.now();const inLobby=NET.h.has("lobby");stopRematch();if(inLobby)openFriend("10分操作がなかったので、部屋から出ました");netMsg("しばらく操作がなかったので、オンラインから切断しました。")}},30000);
function netMsg(t){$("nmTxt").textContent=t;$("netMsg").hidden=false}
$("nmOk").onclick=()=>{$("netMsg").hidden=true};
function fb(){return fbInit().then(x=>{if(NET.db){NET.db.goOnline();if(!NET.h.size)netIdle()}return netUp().then(()=>gate(x)).then(()=>x)})}
// つながったら1回だけ：出入り禁止でないか、管理者が直した名前がないかを見る。名簿（管理者だけが読める）に名前を書く
let gateP=null,gateU="";
// Googleログイン中の人は、Googleのアカウントの番号（メールアドレスではない）でも見る。記録を消して新しいIDになっても、同じGoogleなら止まる
function googleId(){const u=firebase.auth().currentUser,p=u&&(u.providerData||[]).find(x=>x&&x.providerId==="google.com");return p&&/^[0-9A-Za-z_-]{1,64}$/.test(p.uid||"")?p.uid:""}
async function gateG(db,uid,banned){const g=googleId();if(!g)return banned;
  try{
    if(!(await db.ref("gl/"+uid).once("value")).exists())await db.ref("gl/"+uid).set(g); // 管理者が、Googleのアカウントごと止められるように
    const gb=(await db.ref("gbans/"+g).once("value")).val()===true;
    if(gb&&!banned)await db.ref("bans/"+uid).set(true);      // 新しいIDも止める
    return banned||gb}
  catch(e){return banned}} // Firebaseのルールが古いときは、今までどおりIDだけで見る
function gate({db,uid}){const key=uid+"|"+googleId();if(gateP&&gateU===key)return gateP;gateU=key;gateP=Promise.all(["bans","names","testers"].map(k=>db.ref(k+"/"+uid).once("value"))).then(async([b,n,t])=>{
    if(t.val()===true&&!store.tester){store.tester=1;save();setTimeout(()=>{if(window.GSX){GSX.ev("inst",{});renderProf()}},50)}
    if(await gateG(db,uid,b.exists()))throw Object.assign(new Error("ban"),{code:"geo/ban"});
    const v=n.val();if(v&&v.n&&v.t!==store.nmT){store.nmT=v.t;store.name=String(v.n).slice(0,10);save();renderProf()}
    const key=today()+store.name+uid;if(store.name&&store.plT!==key)db.ref("pl/"+uid).set({n:store.name.slice(0,10),i:store.icon||"🌏",t:TS()}).then(()=>{store.plT=key;save()},()=>{});
  },e=>{gateP=null}).catch(e=>{if(!(e&&e.code==="geo/ban"))gateP=null;throw e});return gateP}
// ほんとうにつながるまで待つ。10秒つながらなければ「混雑しています」（無料プランの100人の枠がいっぱいのときも、ここで止まる）
function netUp(){return new Promise((ok,ng)=>{const r=NET.db.ref(".info/connected");let t=0;const f=s=>{if(s.val()){clearTimeout(t);setTimeout(()=>r.off("value",f),0);ok()}};
  t=setTimeout(()=>{r.off("value",f);ng(Object.assign(new Error("busy"),{code:"geo/busy"}))},10000);r.on("value",f)})}
function fbInit(){
  if(fbP)return fbP;
  fbP=(async()=>{
    for(const n of ["app","auth","database"])await loadScript(`https://www.gstatic.com/firebasejs/10.12.2/firebase-${n}-compat.js`);
    if(!firebase.apps.length)firebase.initializeApp(FBCFG);
    // すでにログインしていれば（Googleログインを含む）その人のまま、いなければ匿名で入る
    const au=firebase.auth();
    await new Promise(r=>{const un=au.onAuthStateChanged(()=>{un();r()})});
    if(!au.currentUser)await au.signInAnonymously();
    const db=firebase.database();NET.db=db;
    db.ref(".info/serverTimeOffset").on("value",s=>{SRV=s.val()||0});
    try{localStorage.setItem("geo-uid",au.currentUser.uid)}catch(e){} // 設定画面に出す「あなたのID」
    return {db,get uid(){return au.currentUser.uid}};
  })();
  const timeout=new Promise((_,rej)=>setTimeout(()=>rej(new Error("timeout")),12000));
  fbP=Promise.race([fbP,timeout]);
  fbP.catch(()=>{fbP=null});
  return fbP;
}
// ---- 全国ランキング（シングル）：今日の5問（毎日リセット）と各編のベスト ----
// rank/d/日付/uid ・ rank/e/編/uid = {n:名前,i:アイコン,s:正解数,t:合計ミリ秒,k:並び順}
const rkKey=(s,t)=>(100-s)*1e8+Math.min(t,99999999);
// ランキングに一緒に送る見た目（出身国・二つ名・バッジ）。2回目の称号で中身が増える
function rkLook(){const o={c:store.home||""};if(window.GSX&&GSX.look)Object.assign(o,GSX.look());return o}
function rankPut(path,v){fb().then(({db,uid})=>db.ref("rank/"+path+"/"+uid).set(Object.assign({n:(store.name||"ななし").slice(0,10),i:store.icon||"🌏",ts:firebase.database.ServerValue.TIMESTAMP},v,rkLook()))).catch(()=>{})}
const rankSubmit=(path,s,t)=>rankPut(path,{s,t,k:rkKey(s,t)});
// 月ごとのランキングのキー（例：202612）
function mon(off){const d=new Date();d.setDate(1);d.setMonth(d.getMonth()+(off||0));return `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,"0")}`}
const rkTabs=()=>[["d","今日の5問"]].concat(Object.keys(MODES).filter(m=>!isFeat(m)||featReady(m)).map(m=>[m,MODES[m].name.replace("編","")]),[["tr:all","世界一周"]]);
// 世界一周タイムアタック：rank/tr/地域/月/uid = {…,s:国の数,x:まちがいの数,t:時間（ミリ秒）,k:時間}。タブの名前は "tr:all"・"tr:eu" など
const TRR=[["all","全世界"],["eu","ヨーロッパ"],["as","アジア"],["af","アフリカ"],["na","北・中米"],["sa","南アメリカ"],["oc","オセアニア"]];
const rkPath=(ed,m)=>ed.startsWith("tr:")?`tr/${ed.slice(3)}/${m}`:`e/${ed}/${m}`;
const fmtM=ms=>`${ms/60000|0}:${(ms/1000%60).toFixed(1).padStart(4,"0")}`;
// その月の自分のいちばん速い時間だけを送る。送ったら true
function rankTour(rg,n,miss,t){const ed="tr:"+rg,m=mon(),R2=(store.rk2=store.rk2||{}),M=(R2[m]=R2[m]||{}),b=M[ed];if(b&&b.t<=t)return false;M[ed]={s:n,t};save();
  rankPut(rkPath(ed,m),{s:n,x:miss,t,k:t});return true}
let rkMon=0;
function fmtT(ms){return (ms/1000).toFixed(1)+"秒"}
function showRank(tab){
  tab=tab||"d";$("rank").hidden=false;showRank.tab=tab;
  $("rkMon").hidden=tab==="d";document.querySelectorAll("#rkMon button").forEach(b=>b.classList.toggle("on",+b.dataset.m===rkMon));
  const tr=tab.startsWith("tr:");
  $("rkTabs").innerHTML=rkTabs().map(([k,v])=>`<button data-k="${k}"${k===tab||tr&&k==="tr:all"?' class="on"':""}>${v}</button>`).join("");
  $("rkReg").hidden=!tr;$("rkReg").innerHTML=tr?TRR.map(([k,v])=>`<button data-k="tr:${k}"${"tr:"+k===tab?' class="on"':""}>${v}</button>`).join(""):"";
  document.querySelectorAll("#rkTabs button,#rkReg button").forEach(b=>b.onclick=()=>{FX.SFX.tap();showRank(b.dataset.k)});
  const mk=mon(rkMon);
  $("rkNote").textContent=tab==="d"?"今日の5問の最初の1回の記録。毎日0時にリセット":tr?`${mk.slice(0,4)}年${+mk.slice(4)}月の、世界一周タイムアタックのランキング。時間が短いほうが上（まちがい・あとまわしは3秒プラス）。1人1つ（その月の自己ベスト）。毎月1日にリセット、上位3名は二つ名とバッジ`:`${mk.slice(0,4)}年${+mk.slice(4)}月のランキング。10問の正解数、同じなら合計時間が短いほうが上。1人1つ（その月の自己ベスト）。毎月1日にリセット、上位3名は二つ名とバッジ`;
  $("rkList").innerHTML='<div class="hnone">読み込み中…</div>';$("rkNear").hidden=true;
  const path=tab==="d"?"d/"+today().replace(/-/g,""):rkPath(tab,mk);
  const TOP=50,rowH=(r,i,uid)=>`<div class="rk${r.uid===uid?" me":""}${i<3?" top"+(i+1):""}" data-u="${escH(r.uid)}"><b class="rn">${i<3?["🥇","🥈","🥉"][i]:i+1}</b><span class="ri">${LOOK.ic(r.i||"🌏")}</span><span class="rnm"><span class="rnl">${r.c&&WB.has(r.c)?`<img class="rkf" src="${flagURL(r.c)}" alt="">`:""}${LOOK.nm(shN(r.n),r.bn)}${r.ws>=2?`<em class="rws">🔥${+r.ws|0}連勝</em>`:""}</span><span class="rnt">${window.GSX&&GSX.rkTitle?GSX.rkTitle(r):""}</span></span><span class="rs">${tr?fmtM(+r.t||0):r.s+"問"}</span><span class="rt">${tr?"ミス"+(+r.x||0):fmtT(r.t||0)}</span>${r.uid===uid?"<i></i>":'<button class="rkrp" title="おかしな記録・名前を知らせる" aria-label="通報">🚩</button>'}</div>`;
  const q0=db=>db.ref("rank/"+path).orderByChild("k"),toRows=snap=>{const a=[];snap.forEach(c=>{a.push(Object.assign({uid:c.key},c.val()))});return a};
  fb().then(({db,uid})=>q0(db).limitToFirst(TOP).once("value").then(async snap=>{
    let rows=toRows(snap);
    if($("rank").hidden)return;
    const mine=rows.findIndex(r=>r.uid===uid);
    $("rkList").innerHTML=rows.length?rows.map((r,i)=>rowH(r,i,uid)).join(""):'<div class="hnone">まだ記録がありません。最初の1人になろう！</div>';
    const joined=tab==="d"?!!store.dailyRk?.[today()]:!!store.rk2?.[mk]?.[tab];let my=mine>=0?mine+1:0;
    // 50位に入っていないときは、500位まで読んで、自分の前後5人を出す
    if(mine<0&&joined&&rows.length>=TOP){const more=toRows(await q0(db).limitToFirst(500).once("value")),j=more.findIndex(r=>r.uid===uid);if($("rank").hidden||showRank.tab!==tab)return;
      if(j>=0){my=j+1;const from=Math.max(TOP,j-5),part=more.slice(from,j+6);$("rkNear").innerHTML='<h4>あなたのまわり</h4>'+part.map((r,i)=>rowH(r,from+i,uid)).join("");$("rkNear").hidden=false;rows=rows.concat(part)}}
    document.querySelectorAll("#rank .rkrp").forEach(b=>b.onclick=()=>report(b.closest(".rk").dataset.u,rows.find(r=>r.uid===b.closest(".rk").dataset.u),path));
    isAdmin().then(ad=>{if(!ad||$("rank").hidden||store.strm)return;document.querySelectorAll("#rank .rk").forEach(el=>{const r=rows.find(x=>x.uid===el.dataset.u),b=document.createElement("button");b.className="rkdel";b.textContent="✕";b.title="この記録を消す（管理者）";
      b.onclick=()=>{if(!confirm(`「${r.n||"ななし"}」の記録を消しますか？（管理者）`))return;db.ref("rank/"+path+"/"+r.uid).remove().then(()=>showRank(tab),e=>alert(fbErr(e)))};el.append(b)})});
    $("rkMe").textContent=my?`あなたは ${my}位`:joined?"あなたは500位より下":tab==="d"?"今日の5問を遊ぶと参加できます":rkMon?"先月は参加していません":tr?"世界一周タイムアタックをクリアすると参加できます":"この編を10問遊ぶと参加できます";
  })).catch(e=>{$("rkList").innerHTML=`<div class="hnone">${escH(fbErr(e))}</div>`});
}
$("rkClose").onclick=()=>{FX.SFX.tap();$("rank").hidden=true};
document.querySelectorAll("#rkMon button").forEach(b=>b.onclick=()=>{FX.SFX.tap();rkMon=+b.dataset.m;showRank(showRank.tab)});
// 管理者（Firebaseの admins/あなたのUID に true を入れた人）は、ランキングの記録を消せる
// 通報：同じ人の同じ記録へは1回だけ
function report(u,r,path){if(!r||!confirm(`「${shN(r.n)}」の記録や名前がおかしいことを、運営に知らせますか？`))return;
  fb().then(({db,uid})=>db.ref(`reports/${u}/${uid}`).set({n:String(r.n||"").slice(0,10),p:path,s:r.s||0,t:r.t||0,ts:TS()})).then(()=>GSX.toast("運営に知らせました","🚩"),e=>GSX.toast(/PERMISSION/i.test(String(e))?"この人は、もう通報ずみです":fbErr(e),"🚩"))}
let ADM=null;function isAdmin(){if(ADM)return ADM;ADM=fb().then(({db,uid})=>db.ref("admins/"+uid).once("value").then(s=>{const v=s.val()===true;if(v&&!store.adm){store.adm=1;save()}return v})).catch(()=>{ADM=null;return false});return ADM}
function fmtD(ts){const d=new Date(ts);return `${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`}
function fbErr(e){
  const c=e&&e.code||"";
  if(c==="auth/operation-not-allowed"||c==="auth/admin-restricted-operation")return "Firebaseで「匿名」ログインが有効になっていません。";
  if(/PERMISSION_DENIED/i.test(String(e&&e.message||e)))return "Firebaseのルールで読み書きが許可されていません。ルールを新しいものに更新してください。";
  if(c==="geo/ban")return "このアカウントは、オンラインの機能を使えなくなっています。";
  if(c==="geo/busy")return "ただいま混雑しています。少し待ってからもう一度ためすか、コンピューターと対戦してください。";
  return "オンラインにつながりませんでした。混雑しているか、通信が不安定です。少し待ってからもう一度ためすか、コンピューターと対戦してください。";
}
const TS=()=>firebase.database.ServerValue.TIMESTAMP;
const CODEC="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newCode=()=>Array.from({length:5},()=>CODEC[Math.random()*CODEC.length|0]).join("");
const newSeed=()=>Math.random()*1e9|0;
// 対戦の部屋に送る自分の情報（名前・出身国・二つ名・バッジ）
// 初心者ハンデ（ホストが人ごとに選ぶ）
const HCS=[["h","🔰体力1.5倍"],["r","🔰同じ地方で半分の攻撃"],["t","🔰4秒後にヒント"],["f","🔰答えの国旗"],["w","上級者：攻撃半分"]];
// ハンデの意味はモードで少し変わる
const HCM={race:{h:"🔰回答権+1回",r:"🔰同じ地方でも正解",w:"上級者：止まる+1秒"},royale:{r:"🔰同じ地方ならダメージ半分",w:"上級者：ダメージ1.5倍"}};
function pData(){return Object.assign({name:(store.name||"ななし").slice(0,10),ic:store.icon||"🌏",fs:WS.f,j:TS()},rkLook())}
function nickHTML(){return `<label class="ofield">ニックネーム（10文字まで）<input id="nick" maxlength="10" value="${escH(store.name||"")}" placeholder="ニックネーム"></label>`}
function takeNick(){const v=okName($("nick")?.value);store.name=v||store.name||("ゲスト"+(Math.random()*900+100|0));save();return store.name}
const capOf=r=>(BMODES[(r.cfg||{}).md]||BMODES.battle).max;
const mdOf=r=>BMODES[(r.cfg||{}).md]?r.cfg.md:"battle";
// チーム分け：ホストが決めていない人は、入った順に赤・青・赤・青
function teamMap(r){const t=(r.cfg||{}).tm||{},o={};Object.entries(r.players||{}).sort((a,b)=>(a[1].j||0)-(b[1].j||0)||(a[0]<b[0]?-1:1)).forEach(([u],i)=>{o[u]=t[u]||(i%2?"b":"a")});return o}
let LOBBY=null; // ロビーで待っている間のつなぎ
function leaveLobby(){netFree("lobby");if(!LOBBY)return;const L=LOBBY;LOBBY=null;clearInterval(L.tick);if(L.ref)L.ref.off();if(L.leave)L.leave()}
function showOnline(title,html){
  leaveLobby();stopRematch();$("guessBar").hidden=true;
  st.playing=false;hidePanels();$("online").hidden=false;$("qbar").hidden=true;$("hud").hidden=true;document.body.classList.add("home");FX.bgm(false);
  $("onTitle").textContent=title;$("onBody").innerHTML=html;
}
// 対戦の最初に「今回は○○編」と発表する
const EDC={flag:["🚩","#d63a31"],cap:["🏙️","#c2417a"],lang:["🔤","#7a4fc4"],plate:["🚗","#1f6fd0"],bollard:["🚧","#c96a0c"],road:["🛣️","#5d6b7c"],sign:["🛑","#1f8a4c"],pole:["🗼","#8a5a2b"],domain:["🌐","#14858b"],phone:["☎️","#a8325f"],jreg:["🗾","#c8102e"],mix:["🎲","#24395c"]};
function edCards(ed){const L=ed==="all"?WORLD():edList(ed);return `<h2>今回のもんだい</h2><div class="edc n${Math.min(6,L.length)}">${L.map(e=>{const [ic,co]=EDC[e]||EDC.mix;return `<div style="--ec:${co}"><i>${ic}</i><b>${EDS[e]||MODES[e]&&MODES[e].name.replace("編","")||e}</b></div>`}).join("")}</div>`}
const LBEDS=()=>WORLD().map(e=>[e,EDS[e]||MODES[e].name.replace("編","")]).concat([["all","ぜんぶ"],["jreg","日本（8地方）"]]);
const cpuOpps=n=>n===1?[{name:CPUS[1].name,cpu:CPUS[1]}]:n<=3?CPUS.slice(0,n).map(c=>({name:c.name,cpu:c})):Array.from({length:n},(_,i)=>({name:`CPU${i+1}${["弱","中","強"][i%3]}`,cpu:CPUS[i%3]}));
const CPUN={battle:[["1対1",1],["4人戦",3]],race:[["4人で",3],["10人で",9]],royale:[["4人で",3],["10人で",9]],team:[["2対2","2v2"],["1対3","1v3"]]};
function cpuButtons(){return `<h3 class="oh">コンピューターと（オフラインでもOK）</h3><div class="seg lbed" id="cpuEd">${Object.entries(EDS).filter(([k])=>k==="jreg"||!isReg(k)).map(([k,v])=>`<button data-ed="${k}"${k===(store.cpuEd||"mix")?' class="on"':""}>${v}</button>`).join("")}</div><select class="lbdet" id="cpuDet"><option value="">ほかの国の詳細編…</option>${Object.entries(DCONT).map(([c,n])=>{const o=Object.keys(DETAIL).filter(id=>id!=="jreg"&&DETAIL[id].cont===c);return o.length?`<optgroup label="${n}">${o.map(id=>`<option value="${id}"${id===store.cpuEd?" selected":""}>${DETAIL[id].short}</option>`).join("")}</optgroup>`:""}).join("")}</select><div class="seg lbmd" id="cpuMd">${Object.entries(BMODES).map(([k,v])=>`<button data-k="${k}">${v.nm}</button>`).join("")}</div><p class="note lbmdn" id="cpuMdN"></p><div class="seg" style="grid-template-columns:1fr 1fr"><button id="cpu1"></button><button id="cpu4"></button></div>`}
function bindCpu(back){
  const det=$("cpuDet");det.onchange=()=>{if(!det.value)return;store.cpuEd=det.value;save();FX.SFX.tap();document.querySelectorAll("#cpuEd button").forEach(x=>x.classList.remove("on"))};
  document.querySelectorAll("#cpuEd button").forEach(b=>b.onclick=()=>{det.value="";store.cpuEd=b.dataset.ed;save();FX.SFX.tap();document.querySelectorAll("#cpuEd button").forEach(x=>x.classList.toggle("on",x===b))});
  const md=()=>BMODES[store.cpuMd]?store.cpuMd:"battle",show=()=>{const m=md();document.querySelectorAll("#cpuMd button").forEach(b=>b.classList.toggle("on",b.dataset.k===m));$("cpuMdN").textContent=BMODES[m].d;$("cpu1").textContent=CPUN[m][0][0];$("cpu4").textContent=CPUN[m][1][0]};
  document.querySelectorAll("#cpuMd button").forEach(b=>b.onclick=()=>{store.cpuMd=b.dataset.k;save();FX.SFX.tap();show()});show();
  const go=i=>{takeNick();leaveLobby();const m=md(),n=CPUN[m][i][1],ed=store.cpuEd||"mix";
    if(m==="race"){const run=()=>raceStart({players:[{me:true,name:store.name,ic:store.icon,bn:store.bn||""}].concat(cpuOpps(n).map(o=>({name:o.name,src:o.cpu,ic:o.cpu.ic,bn:o.cpu.bn,tt:o.cpu.tt}))),seed:newSeed(),ed,label:"CPUレース",back,backLabel:"もどる",again:()=>run()});return run()}
    const opps=m==="team"?(n==="2v2"?[["a",1,"なかま"],["b",0,"てき1"],["b",2,"てき2"]]:[["b",0,"てき1"],["b",1,"てき2"],["b",0,"てき3"]]).map(([tm,c,nm])=>({name:nm+"CPU",cpu:CPUS[c],tm})):cpuOpps(n);
    const cfg={ed,md:m,seed:newSeed(),opps,label:m==="battle"?"CPU戦":"CPU"+BMODES[m].nm,back,backLabel:"もどる"};cfg.again=()=>startBattle(Object.assign({},cfg,{seed:newSeed()}));startBattle(cfg)};
  $("cpu1").onclick=()=>go(0);$("cpu4").onclick=()=>go(1);
}

// ---- フレンドと：合言葉の部屋に集まって、ホストのスタートで同時に対戦 ----
function openFriend(msg){
  let ed="flag";
  showOnline("フレンドと",`<div class="ocols"><div>${nickHTML()}
    <h3 class="oh">部屋を作る</h3><p style="font-size:16px;color:var(--sub);margin:0 0 8px">出題する編は、部屋の中でホストが決めます</p>
    <button class="start" id="mkRoom">部屋を作る</button>
    <h3 class="oh">合言葉で入る</h3><label class="ofield"><input id="codeIn" maxlength="5" placeholder="例：K7QM2" autocapitalize="characters"></label>
    <button class="start" id="joinRoom" style="background:#7fd6c8">入る</button>
    <p class="note" id="onMsg">${escH(msg||"")}</p></div><div>${cpuButtons()}</div></div>`);
  bindCpu(()=>openFriend());
  $("mkRoom").onclick=async()=>{
    takeNick();$("onMsg").textContent="部屋を作っています…";
    try{const {db,uid}=await fb();
      let code;for(let i=0;i<5;i++){code=newCode();if(!(await db.ref("rt/"+code).once("value")).exists())break}
      await db.ref("rt/"+code).set({host:uid,ed,seed:newSeed(),mode:"friend",state:"lobby",created:TS(),players:{[uid]:pData()}});
      openLobby(code);
    }catch(e){$("onMsg").textContent=fbErr(e)}
  };
  $("joinRoom").onclick=()=>{takeNick();const c=($("codeIn").value||"").trim().toUpperCase();if(c.length!==5){$("onMsg").textContent="合言葉は5文字です";return}joinRoom(c)};
}
async function joinRoom(code){
  showOnline("フレンドと",`<p class="note" style="color:var(--sub)">部屋に入っています…</p>`);
  try{
    const {db,uid}=await fb();
    const snap=await db.ref("rt/"+code).once("value");
    if(!snap.exists())return openFriend("その合言葉の部屋は見つかりませんでした");
    const r=snap.val(),ps=r.players||{};
    if(r.state!=="lobby")return openFriend("その部屋の対戦は、もう始まっています");
    if(!ps[uid]&&uid!==r.host&&Object.keys(ps).filter(u=>u!==r.host).length>=capOf(r)-1)return openFriend(`その部屋は満員です（${capOf(r)}人まで）`);
    if(!store.name)takeNick();
    await db.ref(`rt/${code}/players/${uid}`).set(pData());
    openLobby(code);
  }catch(e){openFriend(fbErr(e))}
}
async function openLobby(code,opt){
  opt=opt||{};
  const rand=opt.rand;
  showOnline(rand?"誰かと":"フレンドと",`<p class="note" style="color:var(--sub)">読み込み中…</p>`);
  let db,uid;try{({db,uid}=await fb())}catch(e){return rand?openRand(fbErr(e)):openFriend(fbErr(e))}
  const ref=db.ref("rt/"+code),me=ref.child("players/"+uid);netHold("lobby");
  // 部屋から出る。フレンドの部屋のホストが出たら、部屋を閉じる（ほかの人には「部屋がなくなりました」と出る）
  const L=LOBBY={ref,code,rand,started:false,leave:()=>{me.onDisconnect().cancel();(!rand&&room&&room.host===uid?ref:me).remove().catch(()=>{})}};
  // つながるたびに「切れたら部屋から消す」を予約し直す（アプリの切り替えなどで、つなぎ直したとき用）
  const conn=db.ref(".info/connected"),onConn=s=>{if(LOBBY!==L)return conn.off("value",onConn);if(s.val())me.onDisconnect().remove()};
  let room=null;
  conn.on("value",onConn);
  try{history.replaceState(history.state,"",rand||store.strm?location.pathname:"#r-"+code)}catch(e){}
  const link=location.origin+location.pathname+"#r-"+code;
  $("onBody").innerHTML=rand
    ?`<p style="text-align:center;font-weight:800;font-size:20px;margin:8px 0" id="lbWait">相手をさがしています…</p><div class="blist" id="lbList"></div><button class="sub2" id="lbLeave">やめる</button>`
    :`<div class="ocols"><div><div style="text-align:center;color:var(--sub);font-size:16px">合言葉</div>${codeH(code)}
      <div class="share" style="margin-top:6px"><button id="copyLink">招待リンクをコピー</button></div>
      <label class="ofield">あなたの名前（部屋の中でも変えられます）<input id="lbNick" maxlength="10" value="${escH(store.name||"")}"></label>
      <div style="font-size:16px;color:var(--sub)" id="lbInfo"></div><div class="blist" id="lbList"></div><p class="note" style="margin-top:-6px">🔰ハンデはホストが人ごとに選べます（いくつでも）</p></div>
      <div><h3 class="oh">出題する編（いくつでも選べます）</h3><div class="seg lbed" id="lbEd">${LBEDS().map(([k,v])=>`<button data-ed="${k}">${v}</button>`).join("")}</div><select class="lbdet" id="lbDet"><option value="">ほかの国の詳細編…</option>${Object.entries(DCONT).map(([c,n])=>{const o=Object.keys(DETAIL).filter(id=>id!=="jreg"&&DETAIL[id].cont===c);return o.length?`<optgroup label="${n}">${o.map(id=>`<option value="${id}">${DETAIL[id].short}</option>`).join("")}</optgroup>`:""}).join("")}</select>
      <h3 class="oh">モード</h3><div class="seg lbmd" id="lbMd">${Object.entries(BMODES).map(([k,v])=>`<button data-k="${k}">${v.nm}</button>`).join("")}</div><p class="note lbmdn" id="lbMdN"></p>
      <div class="lbopts">${[["hp","体力","battle",[50,100,200],v=>v],["ha","赤チームの体力","team",[50,100,150,200],v=>v],["hb","青チームの体力","team",[50,100,150,200],v=>v],["qt","制限時間","battle team",[5,10,15],v=>v+"秒"],["sh","解説の時間（すぎると自動で次へ）","battle team royale",[3,5,10],v=>v+"秒"],["rl","1問に答えられる回数","race",[1,2,3,5],v=>v+"回"],["rf","まちがえたとき止まる時間","race",[0,1,2,3],v=>v+"秒"],["ev","ハプニング（10問に1回くらい起きる）","battle team royale",[1,0],v=>v?"ON":"OFF"]]
        .map(([k,t,m,vs,f])=>`<div data-m="${m}"><h3 class="oh">${t}</h3><div class="seg" style="grid-template-columns:repeat(${vs.length},1fr)" data-cf="${k}">${vs.map(v=>`<button data-v="${v}">${f(v)}</button>`).join("")}</div></div>`).join("")}</div>
      <button class="start" id="lbStart" hidden>スタート</button><p style="text-align:center;font-weight:800" id="lbWait"></p><p class="note" id="lbAuto2" style="text-align:center"></p>
      <button class="sub2" id="lbLeave">部屋を出る</button></div></div>`;
  $("lbLeave").onclick=()=>{rand?openRand():openFriend()};
  if(!rand)$("lbNick").onchange=()=>{const v=okName($("lbNick").value);if(!v){$("lbNick").value=store.name||"";return}store.name=v;save();me.child("name").set(v).catch(()=>{})};
  if(!rand)$("copyLink").onclick=()=>{Promise.resolve().then(()=>navigator.clipboard.writeText(`GEO STUDYで勝負！ 合言葉：${code}\n${link}`)).then(()=>{$("copyLink").textContent="コピーしました"},()=>{$("copyLink").textContent=store.strm?"コピーできませんでした":link})};
  const startGame=()=>{
    if(L.started||!(room.players||{})[uid])return; // 自分がつなぎ直し中なら、もどってから始める
    const ps=Object.keys(room.players||{}),up={state:"play",order:ps.sort(),S:srvNow()+1500};
    if(!rand&&mdOf(room)==="team"){const t=teamMap(room);if(new Set(Object.values(t)).size<2)t[ps.find(u=>u!==uid)]=t[uid]==="a"?"b":"a";up["cfg/tm"]=t} // 片方だけのチームにはしない
    L.started=true;ref.update(up).catch(e=>{L.started=false;if($("lbInfo"))$("lbInfo").textContent=fbErr(e)});
  };
  const render=()=>{
    if(LOBBY!==L||!room)return;
    const ps=Object.entries(room.players||{}).sort((a,b)=>(a[1].j||0)-(b[1].j||0));
    const HC=(room.cfg||{}).hc||{},isHost=room.host===uid,md=rand?"battle":mdOf(room),TT=md==="team"?teamMap(room):null;
    let oi=0;$("lbList").innerHTML=ps.map(([u,p])=>{const h=String(HC[u]||""),pn=u===uid?shN(p.name):who(p.name,++oi);
      const hcRow=rand?"":`<div class="hcrow">${TT?`<button class="tmb tm-${TT[u]}" data-u="${u}"${isHost?"":" disabled"}>${TM[TT[u]]}${isHost?" ⇄":""}</button>`:""}${HCS.map(([k,l0])=>[k,HCM[md]&&HCM[md][k]||l0]).map(([k,l])=>isHost?`<button class="hcb${h.includes(k)?" on":""}" data-u="${u}" data-k="${k}">${l}</button>`:(h.includes(k)?`<span class="hcb on">${l}</span>`:"")).join("")}${!isHost&&!h?'<span class="hcnone">ハンデなし</span>':""}</div>`;
      if(rand)return `<div class="rdc" ${(b=>b?`style="background:${b.bg.replace(/"/g,"&quot;")};color:${b.co}"`:"")(LOOK.bnOf(p.bn))}><i>${LOOK.ic(p.ic||"🌏")}</i><div><b>${escH(pn)}${u===uid?"（あなた）":""}</b><span>${window.GSX&&GSX.rkTitle?GSX.rkTitle(p):""}</span></div></div>`;
      return `<div class="bl blh"><div class="blt"><b>${p.c&&WB.has(p.c)?`<img class="rkf" src="${flagURL(p.c)}" alt="">`:""}${p.ic?`<i class="lic">${LOOK.ic(p.ic)}</i>`:""}${window.GSX&&GSX.rkTitle?GSX.rkTitle(p):""}${LOOK.nm(pn,p.bn)}${u===uid?"（あなた）":""}${!rand&&p.fs?`<em class="rws">🔥フレンド戦 ${+p.fs|0}連勝中</em>`:""}</b><span>${u===room.host?"ホスト":""}</span></div>${hcRow}</div>`}).join("");
    if(!rand&&isHost)document.querySelectorAll("#lbList .hcb").forEach(b=>b.onclick=()=>{FX.SFX.tap();const u=b.dataset.u,k=b.dataset.k,h=String(((room.cfg||{}).hc||{})[u]||"");
      ref.child("cfg/hc/"+u).set(h.includes(k)?h.replace(k,""):h+k).catch(e=>{$("lbInfo").textContent=fbErr(e)})});
    if(TT&&isHost)document.querySelectorAll("#lbList .tmb").forEach(b=>b.onclick=()=>{FX.SFX.tap();const t=teamMap(room);t[b.dataset.u]=t[b.dataset.u]==="a"?"b":"a";ref.child("cfg/tm").set(t).catch(e=>{$("lbInfo").textContent=fbErr(e)})});
    if(rand){
      const left=Math.max(0,Math.ceil(((room.dl||0)-srvNow())/1000));
      $("lbWait").textContent=ps.length>1?"見つかりました！":`相手をさがしています… 残り${left}秒`;
    }else{
      const host=room.host===uid;
      const cur=edList(room.ed),onEd=k=>k==="all"?WORLD().every(e=>cur.includes(e)):cur.includes(k);
      if($("lbDet")){$("lbDet").value=isReg(room.ed)&&room.ed!=="jreg"?room.ed:"";$("lbDet").disabled=!host}
      document.querySelectorAll("#lbEd button").forEach(b=>{const on=onEd(b.dataset.ed);b.classList.toggle("on",on);b.disabled=!host&&!on});
      const cf=room.cfg||{};
      document.querySelectorAll("#lbMd button").forEach(b=>{const on=b.dataset.k===md;b.classList.toggle("on",on);b.disabled=!host&&!on});$("lbMdN").textContent=BMODES[md].d;
      const DEF={hp:100,ha:100,hb:100,qt:10,sh:10,rl:3,rf:1,ev:1};
      document.querySelectorAll(".lbopts>div").forEach(d=>{d.hidden=!d.dataset.m.split(" ").includes(md)});
      document.querySelectorAll(".lbopts [data-cf]").forEach(g=>{const k=g.dataset.cf,cur=cf[k]==null?DEF[k]:cf[k];g.querySelectorAll("button").forEach(b=>{const on=+b.dataset.v===cur;b.classList.toggle("on",on);b.disabled=!host&&!on})});
      const one=TT&&new Set(Object.values(TT)).size<2,few=ps.length<2;
      $("lbInfo").textContent=`${host?"":"ホストが編とモードを選びます。"}${ps.length}/${capOf(room)}人`;$("lbStart").hidden=!host;$("lbStart").disabled=few||one;
      $("lbStart").textContent=few?"2人以上でスタートできます":one?"赤と青に1人以上ずつ分けてください":"スタート";
      $("lbWait").textContent=host?"":"ホストのスタートを待っています…";
    }
  };
  if(!rand&&$("lbDet"))$("lbDet").onchange=e=>{const v=e.target.value;if(v&&room&&room.host===uid){FX.SFX.tap();ref.child("ed").set(v).catch(x=>{$("lbInfo").textContent=fbErr(x)})}};
  if(!rand)document.querySelectorAll("#lbEd button").forEach(b=>b.onclick=()=>{if(!(room&&room.host===uid))return;
    // 日本編はひとつだけ。世界地図の編は、いくつでも組み合わせられる
    const k=b.dataset.ed,W=WORLD();let cur=edList(room.ed).filter(e=>W.includes(e));let v;
    if(isReg(k))v=k;else if(k==="all")v=W.join("+");
    else{cur=cur.includes(k)?cur.filter(e=>e!==k):cur.concat(k);if(!cur.length)cur=[k];v=W.filter(e=>cur.includes(e)).join("+")}
    if(v!==room.ed){FX.SFX.tap();ref.child("ed").set(v).catch(e=>{$("lbInfo").textContent=fbErr(e)})}});
  if(!rand)document.querySelectorAll(".lbopts [data-cf] button").forEach(b=>b.onclick=()=>{if(room&&room.host===uid){FX.SFX.tap();ref.child("cfg/"+b.parentNode.dataset.cf).set(+b.dataset.v).catch(e=>{$("lbInfo").textContent=fbErr(e)})}});
  if(!rand)document.querySelectorAll("#lbMd button").forEach(b=>b.onclick=()=>{if(!(room&&room.host===uid))return;FX.SFX.tap();const k=b.dataset.k;
    if(Object.keys(room.players||{}).length>BMODES[k].max){$("lbInfo").textContent=`${BMODES[k].nm}は${BMODES[k].max}人までです`;return}
    ref.child("cfg/md").set(k).catch(e=>{$("lbInfo").textContent=fbErr(e)})});
  if(!rand)$("lbStart").onclick=()=>{if(room&&room.host===uid&&Object.keys(room.players||{}).length>=2)startGame()};
  ref.on("value",s=>{
    if(LOBBY!==L)return;room=s.val();
    if(!room)return rand?openRand("部屋がなくなりました"):openFriend("部屋がなくなりました");
    if(room.state==="play"&&room.order){
      room.order=Object.values(room.order); // 配列でもオブジェクトでも受け取れるように
      if(!room.order.includes(uid))return openFriend("その部屋の対戦は、もう始まっています");
      LOBBY=null;clearInterval(L.tick);ref.off();me.onDisconnect().cancel();netFree("lobby");
      if(rand&&room.host===uid)db.ref("mm/open").transaction(cur=>cur&&cur.code===code?null:cur);
      return rtStart(code,room,uid,db);
    }
    // 通信が切れて部屋から消えていたら、入り直す
    if(!(room.players||{})[uid]){
      if(uid!==room.host&&Object.keys(room.players||{}).filter(u=>u!==room.host).length>=capOf(room)-1){const t="つなぎ直している間に、部屋が満員になりました";return rand?openRand(t):openFriend(t)}
      me.set(pData()).catch(()=>{});
    }
    if(rand&&room.host===uid&&Object.keys(room.players||{}).length>=2)startGame(); // 2人そろったら、すぐ始める
    render();
  });
  // フレンドの部屋：作ってから5分で自動スタート（1人のままなら部屋を閉じる）
  if(!rand)L.tick=setInterval(()=>{
    if(LOBBY!==L||!room)return;const left=Math.max(0,Math.ceil(((room.created||srvNow())+300000-srvNow())/1000));
    $("lbAuto2").textContent=`あと ${Math.floor(left/60)}:${String(left%60).padStart(2,"0")} で自動スタート（1人なら部屋を閉じます）`;
    if(left<=0&&room.host===uid&&!L.started){const n=Object.keys(room.players||{}).length;
      if(n>=2)startGame();else{ref.remove().catch(()=>{});L.leave=null;leaveLobby();openFriend("5分たっても人が集まらなかったので、部屋を閉じました")}}
    else if(room.host!==uid&&!(room.players||{})[room.host]&&srvNow()-(room.created||srvNow())>310000)openFriend("ホストがいなくなったので、部屋から出ました");
  },1000);
  if(rand)L.tick=setInterval(()=>{
    if(LOBBY!==L||!room)return;render();
    const n=Object.keys(room.players||{}).length,over=srvNow()-(room.dl||0);
    if(room.host===uid&&over>=0){
      if(n>=2)startGame();
      else{db.ref("mm/open").transaction(cur=>cur&&cur.code===code?null:cur);ref.remove().catch(()=>{});L.leave=null;LOBBY=null;clearInterval(L.tick);ref.off();netFree("lobby");ghostBattle()}
    }else if(room.host!==uid&&over>6000){leaveLobby();ghostBattle()} // ホストがいなくなったとき
  },500);
}

// ---- リアルタイム対戦の進行 ----
// 全員の画面で同じ結果になるよう、問題の始まりの時刻と「誰が何秒で答えたか」から計算する
async function rtStart(code,room,uid,db,resume){
  if(needLang(room.ed))await loadLang();
  if(isReg(room.ed))await jLoad(room.ed);
  const CF=room.cfg||{},md=room.mode==="friend"&&BMODES[CF.md]?CF.md:"battle";
  if(md==="race")return raceRt(code,room,uid,db,resume);
  HP0=md==="royale"?100:CF.hp||100;QT=md==="royale"?10:CF.qt||10;SHOW=(CF.sh||10)*1000;wsBegin(room.mode==="rand"?"r":"f",code);
  const ref=db.ref("rt/"+code);netHold("rt");
  try{history.replaceState(history.state,"",location.pathname)}catch(e){} // 再読み込みしたとき、部屋ではなく試合にもどれるように
  const HC=(room.cfg||{}).hc||{};
  const players=room.order.map((u,i)=>{const pl=room.players[u]||{};const p=newPlayer(u===uid?shN(pl.name):who(pl.name,i),{id:u,me:u===uid,c:pl.c||"",tt:pl.tt||"",bd:pl.bd||"",lv:pl.lv||0,ic:pl.ic||"",bn:pl.bn||"",tm:(CF.tm||{})[u]||"a",hc:room.mode==="friend"?String(HC[u]||""):""});p.hp0=HP0*(p.hc.includes("h")?1.5:1);p.hp=p.hp0;return p});
  // チーム：体力は1チームに1つ。だれかに「体力1.5倍」があれば、そのチームが1.5倍
  if(md==="team")for(const t of ["a","b"]){const m=players.filter(p=>p.tm===t),h=(CF["h"+t]||100)*(m.some(p=>p.hc.includes("h"))?1.5:1);for(const p of m)p.hp0=p.hp=h}
  const me=players.find(p=>p.me);
  B={on:true,md,seed:room.seed,noHap:room.mode==="friend"&&CF.ev===0,rt:{ref,uid,code,S:room.S,R:{},A:{},seen:{},resolving:-1,mode:room.mode,host:room.host,ed:room.ed,cfg:room.cfg||null},label:room.mode==="rand"?"誰かと":md==="battle"?"フレンド戦":BMODES[md].nm,
    seq:makeSeq(room.ed,room.seed),k:0,rec:[],timers:[],players,me,
    back:room.mode==="rand"?()=>openRand():()=>openFriend(),backLabel:"もどる",
    again:room.mode==="rand"?()=>{openRand();setTimeout(()=>$("findBtn").click(),0)}:()=>openFriend()};
  if(room.mode==="rand")B.onEnd=res=>{db.ref("ghosts").push({name:store.name,seed:room.seed,ed:room.ed||"mix",rec:res.rec,ts:TS(),uid,ic:store.icon||"🌏",look:ghLook()}).catch(()=>{})};
  setUnits();battleUI();
  B.k=0;showQuestion();$("qimg").style.visibility="hidden";$("ttl").textContent=`${B.label}・まもなく開始`;
  if(!resume)VS.show(players,md==="team",edCards(room.ed));
  requestAnimationFrame(()=>draw());
  const R=B.rt;
  try{localStorage.setItem("geo-rt",JSON.stringify({code,t:Date.now()}))}catch(e){} // 再接続用
  R.SK={};R.G={};
  if(!resume){
    // 開始前のカウントダウン
    const q0=rtQStart(0);
    [3,2,1].forEach(n=>{const at=q0-n*1000-srvNow();if(at>0)B.timers.push(setTimeout(()=>countFx(n),at))});
    B.timers.push(setTimeout(()=>{goFx();rtShowQ(0)},Math.max(0,q0-srvNow())));
  }else{R.resume=true;bToast("対戦にもどりました")}
  R.rxFrom=srvNow()-3000;
  ref.child("rx").on("child_added",s=>{const v=s.val();if(!v||v.u===uid||!(B&&B.on&&B.rt===R))return;if(typeof v.t==="number"&&v.t<R.rxFrom)return;const p=B.players.find(x=>x.id===v.u);if(p)showRx(p,String(v.e).slice(0,4))});
  ref.child("ans").on("value",s=>{R.A=s.val()||{};rtOnAns()});
  ref.child("res").on("value",s=>{R.R=s.val()||{};
    if(R.resume){R.resume=false;let kc=-1;while(R.R[kc+1])kc++;
      // 今どの問題か：結果が出た最後の問題の、次の問題がもう始まっていればそこから
      const k=kc>=0&&rtQStart(kc+1)<=srvNow()?kc+1:Math.max(0,kc);rtShowQ(k);return}
    rtCheckRes()});
  ref.child("sk").on("value",s=>{R.SK=s.val()||{};rtCheckSkip()});
  ref.child("go").on("value",s=>{R.G=s.val()||{};rtReschedule()});
}
function rtStop(){netFree("rt");if(B&&B.rt){clearTimeout(B.rt.nextT);(B.rt.cdT||[]).forEach(clearTimeout);for(const c of ["ans","res","sk","go","rx"])B.rt.ref.child(c).off()}}
// k問目の始まりの時刻（全員で同じになるように、結果とスキップの記録から計算する）
function rtQStart(k){
  const R=B.rt.R,G=B.rt.G||{};let t=B.rt.S+LEAD;
  for(let i=0;i<k;i++){
    const r=R[i];if(!r)return Infinity;
    const end=t+Math.min(r.t,QT*1000),def=end+GRACE+SHOW,g=G[i];
    t=((g!=null&&g>=end&&g<def)?Math.max(g+600,end+GRACE):def)+CD;
  }
  return t;
}
function rtReschedule(){
  if(!B||!B.on||!B.rt||!B.qdone||B.rt.nextFor!==B.k)return;
  rtSchedule(B.k);
}
// 次の問題の時刻に合わせて 3・2・1 と出題を予約する
function rtSchedule(k){
  const R=B.rt;clearTimeout(R.nextT);(R.cdT||[]).forEach(clearTimeout);R.cdT=[];
  const next=rtQStart(k+1),now=srvNow();
  R.nextT=setTimeout(()=>rtShowQ(k+1),Math.max(0,next-now));
  // 遅れてスキップが決まったときは、過ぎた数字はとばす
  let first=true;
  [3,2,1].forEach(n=>{const at=next-n*1000-now;if(at<-400)return;const isFirst=first;first=false;
    R.cdT.push(setTimeout(()=>{if(!(B&&B.on&&B.rt&&B.k===k))return;
      if(isFirst){$("sheet").classList.remove("on","good");$("next").hidden=true;$("qimg").style.visibility="hidden";$("ttl").textContent=`${B.label}・第${k+2}問`}
      countFx(n)},Math.max(0,at)))});
}
function rtCheckSkip(){
  if(!B||!B.on||!B.rt||!B.qdone)return;
  const k=B.k,sk=B.rt.SK[k]||{},alive=B.players.filter(p=>!p.out);
  const n=alive.filter(p=>sk[p.id]).length;
  if(!$("next").hidden&&$("next").disabled)$("next").textContent=`ほかの人を待っています…（${n}/${alive.length}）`;
  if(alive.length&&n>=alive.length&&!(B.rt.G||{})[k])B.rt.ref.child("go/"+k).transaction(cur=>cur===null?srvNow():undefined).catch(()=>{});
}
function rtShowQ(k){
  if(!B||!B.on||!B.rt)return;
  bClear();clearTimeout(B.rt.nextT);(B.rt.cdT||[]).forEach(clearTimeout);B.rt.nextFor=-1;B.k=k;B.qs=rtQStart(k);
  // 結果からHPを計算し直す（通信の遅れによるずれを直す）
  rtRecompute(k-1);
  showQuestion();$("qimg").style.visibility="";if(k>0)goFx();B.hap=hapAt(k);hapShow();
  requestAnimationFrame(()=>draw());
  B.tick=setInterval(bTick,50);
  rtOnAns();rtCheckRes();
}
const rtAlive=()=>B.players.filter(p=>!p.out&&!p.gone);
// ごまかし防止：正解かどうかは自分の画面でも計算する。「何秒で答えたか」は、サーバーに届いた時刻とくらべておかしければ直す
function rtAns(k,raw){
  const a=raw||B.rt.A[k]||{},o={},q=B.seq[k%B.seq.length],set=setFor(q),qs=rtQStart(k);
  for(const p of B.players){const v=a[p.id];if(!v||typeof v.t!=="number"||typeof v.s!=="number"||!isFinite(qs))continue;const late=v.s-qs;if(late<-1200)continue;
    const ok=set.has(v.a)?1:v.a&&p.hc&&p.hc.includes("r")&&!isReg(q.m)&&nearKm(v.a,set)<1500?2:0;o[p.id]={t:Math.max(v.t,Math.round(late-3000)),ok,a:v.a||"",f:v.f||""}}
  return o}
function rtValid(k){ // その問題で有効な回答（10秒以内）
  const a=rtAns(k),out={};
  for(const p of B.players){const v=a[p.id];if(v&&v.t>=0&&v.t<=QT*1000)out[p.id]=v}
  return out;
}
function rtSend(a,t,ok,fid){
  const me=B.me;B.locked.add(me);
  B.rt.ref.child(`ans/${B.k}/${B.rt.uid}`).set({t:Math.round(t*1000),ok:ok||0,a:a||"",f:fid!=null?String(fid):"",s:TS()}).catch(()=>{});
  if(B.md==="royale")return royMine(ok===1,t,a);
  if(ok){FX.SFX.tap();bToast("判定中…")}
  else{hurt(me,MISS);setStreak(me,0);renderHud();fxMiss(me);if(a)mark(a,"wrong")}
}
function rtOnAns(){
  if(!B||!B.on||!B.rt||B.qdone)return;
  const k=B.k,v=rtValid(k),seen=B.rt.seen[k]||(B.rt.seen[k]={});
  for(const p of B.players){
    const a=v[p.id];if(!a||seen[p.id])continue;seen[p.id]=1;
    if(p.me)continue;
    B.locked.add(p);
    if(B.md==="royale"){bToast(`${p.name} が回答`);continue}
    addPin(p.name,a.a||null,a.f||null,PINC[B.players.indexOf(p)%4],!!a.ok); // 相手がえらんだ国をすぐ表示
    if(!a.ok){hurt(p,MISS);setStreak(p,0);renderHud();fxMiss(p)}
  }
}
function rtTick(e){
  if(B.qdone||B.rt.resolving===B.k)return;
  const k=B.k,v=rtValid(k),alive=rtAlive();
  const oks=alive.filter(p=>v[p.id]&&v[p.id].ok).map(p=>v[p.id].t);
  const now=srvNow()-B.qs;
  let due=QT*1000+GRACE;
  if(oks.length&&B.md!=="royale")due=Math.min(...oks)+GRACE;
  else if(alive.length&&alive.every(p=>v[p.id]))due=Math.max(...alive.map(p=>v[p.id].t))+GRACE;
  if(now>=due)rtResolve(k);
}
function rtResolve(k){
  B.rt.resolving=k;
  const v=rtValid(k),alive=rtAlive();
  let w="",t=QT*1000;
  if(B.md!=="royale")for(const p of alive){const a=v[p.id];if(a&&a.ok&&a.t<t){t=a.t;w=p.id}}
  if(!w){const all=alive.length&&alive.every(p=>v[p.id]);if(all)t=Math.max(...alive.map(p=>v[p.id].t))}
  // 一番早く書き込んだ人の判定を全員で使う
  B.rt.ref.child("res/"+k).transaction(cur=>cur===null?{w,t}:undefined).catch(()=>{});
}
function rtCheckRes(){
  if(!B||!B.on||!B.rt)return;
  const k=B.k,r=B.rt.R[k];
  if(!r||B.qdone||B.qs===undefined)return;
  B.qdone=true;bClear();
  const before=B.players.map(p=>({hp:p.hp,out:p.out,streak:p.streak}));
  rtRecompute(k);
  const md=B.md,win=r.w?B.players.find(p=>p.id===r.w):null,t=Math.min(r.t,QT*1000)/1000;
  const targets=[],penal=[],outs=[];let dmg=0,mult=1;
  if(win){mult=1+0.2*(win.streak-1);const av=rtAns(k)[win.id];win.partial=!!(av&&av.ok===2);dmg=Math.max(0,QT-t)*mult*hcMul(win,av)*(B.hap==="x3"?3:1);B.players.forEach((p,i)=>{if(p!==win&&!before[i].out&&(md!=="team"||p.tm!==win.tm))targets.push(p)})}
  else{const v=rtValid(k);B.players.forEach((p,i)=>{if(!before[i].out&&!v[p.id])penal.push(p)})}
  B.players.forEach((p,i)=>{if(p.out&&!before[i].out)outs.push(p)});
  const mine=rtValid(k)[B.rt.uid];B.rec[k]=mine?mine.t*2+mine.ok:null;
  if(md==="royale"){const v=rtValid(k);bShow({roy:B.royDs||new Map(),ans:p=>v[p.id],targets:[],penal:[],outs})}
  else bShow({win,t,dmg,mult,targets,penal,outs,allMiss:!win&&r.t<QT*1000});
  if(sidesLeft()<=1){B.timers.push(setTimeout(bEnd,SHOW));return}
  B.rt.nextFor=k;
  rtSchedule(k);
  rtCheckSkip();
}
// 0問目から k 問目までの結果で、全員のHPを計算する
// ハンデ：上級者（w）は攻撃が半分、「地方で正解」（答えが2）も半分
function hcMul(p,a){return (p.hc&&p.hc.includes("w")?.5:1)*(a&&a.ok===2?.5:1)}
// 答えの国の近く（1500km以内）か
function cxy(a){if(PTS[a])return PTS[a];const f=featByA.get(a);return f?geoCen(f):null}
function nearKm(a,set){const p=a&&cxy(a);if(!p)return Infinity;let m=Infinity;for(const b of set){const q=cxy(b);if(q)m=Math.min(m,d3.geoDistance(p,q)*6371)}return m}
function rtRecompute(k){
  for(const p of B.players)Object.assign(p,{hp:p.hp0||HP0,raw:null,streak:0,out:false,outAt:undefined});
  for(let i=0;i<=k;i++){
    const r=B.rt.R[i];if(!r)break;
    const a=rtAns(i),end=Math.min(r.t,QT*1000),h=hapAt(i),ls=losers(B.players);
    const alive=B.players.filter(p=>!p.out);
    if(B.md==="royale"){B.royDs=royApply(B.players,i,p=>{const v=a[p.id];return v&&v.t>=0&&v.t<=QT*1000?v:null});royHeal(h,ls,p=>a[p.id]);continue}
    for(const p of alive){const v=a[p.id];if(v&&!v.ok&&v.t>=0&&v.t<=end){hurt(p,MISS);setStreak(p,0)}}
    const win=r.w?alive.find(p=>p.id===r.w):null;
    if(win){setStreak(win,win.streak+1);const d=hapWin(h,win,ls,Math.max(0,QT-end/1000)*(1+0.2*(win.streak-1))*hcMul(win,a[win.id])),fo=foes(win);for(const p of B.md==="team"?fo.slice(0,1):fo)hurt(p,d);for(const p of fo)p.streak=0}
    else for(const p of alive){const v=a[p.id];if(!v||v.t>QT*1000){hurt(p,MISS);setStreak(p,0)}}
    for(const p of alive)if(p.hp<=0){p.out=true;p.outAt=i}
  }
}

// ---- 再戦：ホストが押すと新しい部屋を作り、ほかの人も自動でその部屋に移る ----
let REM=null;
function stopRematch(){netFree("rem");if(REM){REM.off();REM=null}}
function setupRematch(R){
  stopRematch();
  const ref=R.ref,host=R.host===R.uid;
  $("bAgain").textContent=host?"再戦（全員で新しい部屋へ）":"ホストの再戦を待っています…";
  $("bAgain").disabled=!host;
  $("bNote").textContent=host?"":"ホストが再戦を押すと、自動で新しい部屋に移ります";
  $("bAgain").onclick=async()=>{
    if(!host)return;$("bAgain").disabled=true;
    try{const {db,uid}=await fb();
      let code;for(let i=0;i<5;i++){code=newCode();if(!(await db.ref("rt/"+code).once("value")).exists())break}
      await db.ref("rt/"+code).set(Object.assign({host:uid,ed:R.ed,seed:newSeed(),mode:"friend",state:"lobby",created:TS(),players:{[uid]:pData()}},R.cfg?{cfg:R.cfg}:{}));
      await ref.child("next").set(code);
      stopRematch();openLobby(code);
    }catch(e){$("bNote").textContent=fbErr(e);$("bAgain").disabled=false}
  };
  netHold("rem");const nref=ref.child("next");
  nref.on("value",s=>{const c=s.val();if(c&&!host&&!$("bend").hidden){stopRematch();joinRoom(c)}});
  REM={off:()=>nref.off()};
}

// ---- 誰かと：最大4人そろうまで30秒待つ。2人以上でスタート、いなければゴースト ----
function openRand(msg){
  showOnline("誰かと",`<div class="ocols"><div>${nickHTML()}<p style="font-size:17px;color:var(--sub);margin:0 0 10px">今オンラインの人と、1対1の早押し勝負をします。相手が見つかったら、すぐ始まります。30秒たっても見つからなければ、ほかの人の記録（ゴースト）と対戦します。出題する編は毎回ランダムで、いくつかの編がまざります（最初に発表）。</p>
    <button class="start" id="findBtn">相手をさがす</button><p class="note" id="onMsg">${escH(msg||"")}</p></div><div>${cpuButtons()}</div></div>`);
  bindCpu(()=>openRand());let retry=1;
  $("findBtn").onclick=async()=>{
    takeNick();$("onMsg").textContent="つないでいます…";
    try{
      const {db,uid}=await fb();
      // 待っている人がいれば、その部屋をもらって入る（待ちの札は消す）。いなければ、自分が待つ
      let v=null;await db.ref("mm/open").transaction(cur=>{const now=srvNow();
        if(cur&&cur.code&&now-cur.c<27000&&cur.h!==uid){v=cur;return null}
        return v={code:newCode(),c:now,n:1,h:uid}});
      if(v.h===uid){
        await db.ref("rt/"+v.code).set({host:uid,ed:randEd(),seed:newSeed(),mode:"rand",state:"lobby",created:TS(),dl:v.c+30000,players:{[uid]:pData()}});
      }else{
        let ok=false;for(let i=0;i<10&&!ok;i++){ok=(await db.ref("rt/"+v.code+"/state").once("value")).val()==="lobby";if(!ok)await new Promise(r=>setTimeout(r,400))}
        if(!ok){if(retry){retry=0;return $("findBtn").onclick()}return ghostBattle()} // 待っていた人が、ちょうどいなくなったとき
        await db.ref(`rt/${v.code}/players/${uid}`).set(pData());
      }
      openLobby(v.code,{rand:true});
    }catch(e){$("onMsg").textContent=fbErr(e)}
  };
}
// ゴーストに付ける見た目（バナー・称号・レベル・出身国）
function ghLook(){const l=rkLook();return {bn:l.bn||"",tt:l.tt||"",lv:l.lv||0,c:l.c||""}}
// ゴースト対戦：ほかの人の記録と同じ問題で勝負する
async function ghostBattle(){
  showOnline("誰かと",`<p style="text-align:center;font-weight:800;margin:12px 0">相手が見つからなかったので、ゴーストと対戦します…</p>`);
  try{
    const {db,uid}=await fb();
    const snap=await db.ref("ghosts").orderByChild("ts").limitToLast(80).once("value");
    const groups=new Map();
    snap.forEach(ch=>{const g=ch.val();if(!g||g.uid===uid)return;const k=String(g.seed)+"|"+(g.ed||"mix");if(!groups.has(k))groups.set(k,[]);groups.get(k).push(g)});
    const keys=[...groups.keys()];
    let seed,opps,ed=randEd();
    if(keys.length){const k=keys[Math.random()*keys.length|0];seed=Number(k.split("|")[0]);ed=k.split("|")[1]||"mix";opps=groups.get(k).sort((a,b)=>b.ts-a.ts).slice(0,1).map(g=>Object.assign({name:shN(g.name)+"（ゴースト）",rec:g.rec,ic:g.ic||"👻"},g.look||{}))}
    else{seed=newSeed();opps=[{name:"ゴースト（CPU）",cpu:CPUS[1]}]}
    const cfg={ed,seed,opps,label:"誰かと",ann:true,back:()=>openRand(),backLabel:"もどる",
      onEnd:res=>{db.ref("ghosts").push({name:store.name,seed,ed,rec:res.rec,ts:TS(),uid,ic:store.icon||"🌏",look:ghLook()}).catch(()=>{})}};
    cfg.again=()=>{openRand();setTimeout(()=>$("findBtn").click(),0)};
    setTimeout(()=>startBattle(cfg),900);
  }catch(e){openRand(fbErr(e))}
}
$("bSkip").onclick=()=>{if(B&&B.on)bEnd()};
$("goFriend").onclick=()=>openFriend();
$("goRand").onclick=()=>openRand();
try{renderProf()}catch(e){}
// 再接続：通信が切れたり再読み込みしたりしても、20分以内なら同じ対戦に戻る
{let sv=null;try{sv=JSON.parse(localStorage.getItem("geo-rt")||"null")}catch(e){}
  // とちゅうでやめた試合（もどれないもの）は、連勝を途切れさせる
  if(WS.p&&!(sv&&sv.code===WS.p.code&&Date.now()-sv.t<20*60*1000))wsFinish(false);
  if(sv&&Date.now()-sv.t<20*60*1000)setTimeout(async()=>{try{const {db,uid}=await fb();const room=(await db.ref("rt/"+sv.code).once("value")).val();
    if(!room||room.state!=="play"||!room.order){wsFinish(false);return localStorage.removeItem("geo-rt")}room.order=Object.values(room.order);
    if(!room.order.includes(uid))return localStorage.removeItem("geo-rt");
    const tries=()=>{if(feats.length)rtStart(sv.code,room,uid,db,true);else setTimeout(tries,300)};tries()}catch(e){}},0)}
{const m=/^#r-([A-Z0-9]{5})$/.exec(location.hash);let sv=null;try{sv=JSON.parse(localStorage.getItem("geo-rt")||"null")}catch(e){}
  const back=m&&sv&&sv.code===m[1]&&Date.now()-sv.t<20*60*1000; // 試合の途中なら、上の再接続にまかせる
  if(m&&!back)setTimeout(()=>{if(!store.name)store.name="ゲスト"+(Math.random()*900+100|0);joinRoom(m[1])},0)}

document.querySelectorAll(".ed[data-mode]").forEach(b=>{if(!isFeat(b.dataset.mode))b.onclick=()=>start("normal",b.dataset.mode)});
document.querySelectorAll(".rv").forEach(b=>b.onclick=()=>start("review",b.dataset.mode));
$("dailyBtn").onclick=()=>start("daily");$("hDaily").onclick=()=>start("daily");
$("againBtn").onclick=()=>start();$("homeBtn").onclick=home;
$("hRank").onclick=()=>{FX.SFX.tap();showRank("d")};$("endRank").onclick=()=>{FX.SFX.tap();showRank(st.lastRk||"d")};
$("next").onclick=()=>{if(B&&B.on)return bSkipPress();next()};
$("guessBtn").onclick=doGuess;
// わからない：不正解あつかいで、すぐ答えと解説を出す（シングルだけ）
$("idkBtn").onclick=()=>{if(B&&B.on||RC&&RC.on)return;if(!st.playing||st.locked)return;clearSel();answer("?",null,null)};
addEventListener("keydown",e=>{
  if(!(e.key==="Enter"||e.key===" ")||/INPUT|TEXTAREA/.test((e.target||{}).tagName||""))return;
  if($("sheet").classList.contains("on")&&!$("next").hidden&&!$("next").disabled){e.preventDefault();$("next").click();return}
  if(!$("guessBar").hidden&&sel){e.preventDefault();doGuess()}});
// トップへもどる（対戦中は確認する）
$("homeTop").onclick=()=>{if(B&&B.on||RC&&RC.on||mgOn()){$("confirm").hidden=false;return}menu()};
$("cfNo").onclick=()=>{$("confirm").hidden=true};
$("cfYes").onclick=()=>{$("confirm").hidden=true;quitBattle();menu()};
$("copyBtn").onclick=()=>{
  const t=$("shareTxt").textContent;
  Promise.resolve().then(()=>navigator.clipboard.writeText(t)).then(()=>{$("copyBtn").textContent="コピーしました"},()=>{$("copyBtn").textContent="コピーできませんでした。上の文字を長押ししてコピーしてください"});
};
const shareURL=()=>location.origin+location.pathname;
$("shX").onclick=()=>{open("https://twitter.com/intent/tweet?text="+encodeURIComponent($("shareTxt").textContent+"\n"+shareURL()),"_blank","noopener")};
$("shLine").onclick=()=>{open("https://line.me/R/share?text="+encodeURIComponent($("shareTxt").textContent+"\n"+shareURL()),"_blank","noopener")};
$("zin").onclick=()=>svg.transition().duration(250).call(zoom.scaleBy,1.8);
$("zout").onclick=()=>svg.transition().duration(250).call(zoom.scaleBy,1/1.8);
$("zreset").onclick=()=>svg.transition().duration(350).call(zoom.transform,homeT());
// ---- クレジット ----
$("credBtn").onclick=()=>{FX.SFX.tap();$("credits").hidden=false};
$("crClose").onclick=()=>{FX.SFX.tap();$("credits").hidden=true};
// ---- ホーム画面に追加（アプリにする） ----
let instEv=null;
const isApp=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
function instDone(){if(!store.installed){store.installed=1;save();gev("inst",{})}instUI()}
function instUI(){const b=$("instBtn");
  if(store.installed||isApp()){b.hidden=false;b.disabled=true;b.textContent="✅ ダウンロード済み";return}
  b.disabled=false;b.textContent="📲 ホーム画面に追加（アプリにする）";b.hidden=!(instEv||isIOS)}
addEventListener("beforeinstallprompt",e=>{e.preventDefault();instEv=e;instUI()});
addEventListener("appinstalled",instDone);
$("instBtn").onclick=async()=>{FX.SFX.tap();
  if(instEv){instEv.prompt();try{const r=await instEv.userChoice;if(r&&r.outcome==="accepted")instDone()}catch(e){}instEv=null;instUI();return}
  $("instHelp").hidden=false};
$("ihClose").onclick=()=>{$("instHelp").hidden=true};
if(isApp())setTimeout(instDone,500);else instUI();
// ---- 広告：画面を開くたびに読み込み直す（広告のコードを入れたら GEO_AD が使われる） ----
function adRefresh(){const on=typeof window.GEO_AD==="function";document.body.classList.toggle("noad",!on);if(!on)return; // 広告が入るまでは、空の枠を出さない
  for(const el of document.querySelectorAll(".sad,.mad")){if(!el.offsetParent)continue;el.innerHTML=window.GEO_AD(el.id);try{(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch(e){}}}
// ---- スマホの戻るボタン：窓を閉じる→前の画面→トップでだけアプリを閉じる ----
const mgOn=()=>!!(window.MINI&&MINI.on);
const isRoot=()=>!$("menu").hidden&&![...document.querySelectorAll(".modal")].some(m=>!m.hidden)&&!(B&&B.on)&&!(RC&&RC.on)&&!mgOn()&&!st.playing;
function guard(){try{if(!isRoot()&&!(history.state&&history.state.g))history.pushState({g:1},"",location.href)}catch(e){}}
{const mo=new MutationObserver(()=>setTimeout(guard,0));for(const el of document.querySelectorAll(".panel,.modal"))mo.observe(el,{attributes:true,attributeFilter:["hidden"]});mo.observe(document.body,{attributes:true,attributeFilter:["class"]})}
addEventListener("popstate",()=>{
  const ms=[...document.querySelectorAll(".modal")].filter(m=>!m.hidden);
  if(ms.length)ms[ms.length-1].hidden=true;
  else if(B&&B.on||RC&&RC.on||mgOn())$("confirm").hidden=false;
  else if(!$("mgp").hidden)MINI.open();
  else if(st.playing||!$("jreg").hidden||!$("dsel").hidden||!$("end").hidden){FX.bgm(false);home()}
  else if(!$("bend").hidden){FX.bgm(false);(B&&B.back||menu)()}
  else if($("menu").hidden)menu();
  setTimeout(guard,0);
});
// 自分のデータを消す（サーバー側）。オンラインで遊んだことがない人は、何もしない
async function delMine(){let id="";try{id=localStorage.getItem("geo-uid")||""}catch(e){}
  const g=window.firebase&&firebase.apps&&firebase.apps.length&&firebase.auth().currentUser;if(!id&&!g)return;
  const {db,uid}=await fb(),P=[`users/${uid}`,`pl/${uid}`,`rank/d/${today()}/${uid}`];
  for(const m of [mon(0),mon(-1)]){for(const [ed] of rkTabs())if(ed!=="d")P.push(`rank/${rkPath(ed,m)}/${uid}`);for(const [rg] of TRR)P.push(`rank/tr/${rg}/${m}/${uid}`)}
  if(store.pubc)P.push(`cmap/${store.pubc}`);
  await Promise.allSettled(P.map(p=>db.ref(p).remove()))}
window.GS={delMine,WB,who,shN,okName,codeH,largestPart,geoCen,merc,MLAT,isAdmin,showRank,rankTour,rkPath,trv,seeded,edCards,get feats(){return feats},get rand(){return B},loadScript,inGame:()=>!!(B&&B.on||RC&&RC.on||mgOn()||st.playing),dbURL:FBCFG.databaseURL,WS,store,save,MODES,C,byA,flagURL,escH,today,mon,fb,renderProf,renderTitle,isFeat,featReady,FX,get B(){return B},get mode(){return mode},get st(){return st},get RC(){return RC},menu,hidePanels,toHome,srvNow,fbErr,netHold,netFree,TS,newCode,newSeed,takeNick,nickHTML,addHist,confetti};
// ---- 息抜きモード：開いたときだけ読みこむ ----
let mgP=null;
function loadMini(){if(!mgP){const l=document.createElement("link");l.rel="stylesheet";l.href="mini.css?v=1.8.4";document.head.append(l);
  mgP=["mini-data.js","mini.js","mini-koma.js","mini-tower.js","mapv.js","mini-solo.js","mini-mj.js","mini-geo.js"].reduce((p,f)=>p.then(()=>loadScript(f+"?v=1.8.4")),Promise.resolve());mgP.catch(()=>{mgP=null})}return mgP}
const netErr=()=>netMsg("読み込めませんでした。通信を確かめて、もう一度押してください。");
$("goTour").onclick=()=>{FX.SFX.tap();loadMini().then(()=>MINI.open("","tour"),netErr)};
let cmP=null;const loadCmap=()=>cmP||(cmP=loadScript("cmap.js?v=1.8.4"),cmP.catch(()=>{cmP=null}),cmP);
$("goCmap").onclick=()=>{FX.SFX.tap();loadCmap().then(()=>CMAP.open(),netErr)};
$("goLinks").onclick=()=>{FX.SFX.tap();toHome("links")};
{const m=/^#m-([a-z0-9]{10})$/.exec(location.hash);if(m)loadCmap().then(()=>CMAP.view(m[1]),netErr)}
$("goMini").onclick=()=>{FX.SFX.tap();loadMini().then(()=>MINI.open(),()=>netMsg("読み込めませんでした。通信を確かめて、もう一度押してください。"))};
{const m=/^#g-([A-Z0-9]{5})$/.exec(location.hash);if(m)loadMini().then(()=>MINI.join(m[1]),()=>{})}
let rt;const ro=new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(()=>{if(feats.length)draw()},150)});ro.observe($("box"));

renderTitle();
fetch("countries-50m.json").then(r=>r.json()).then(topo=>{
  // 海岸線の光は重いので使わない
  const geos=topo.objects.countries.geometries;feats=topojson.feature(topo,topo.objects.countries).features;
  const nbs=topojson.neighbors(geos);feats.forEach((f,i)=>{f.nb=nbs[i].map(j=>feats[j])}); // 陸でとなりの国（地図パズルの色分けに使う）
  feats.forEach(f=>{if(f.properties.name==="Kosovo")f.id="XK"});
  for(const f of feats){const a=byNum.get(f.id);if(a)featByA.set(a,f)}
  $("load").remove();draw();
}).catch(()=>{$("load").textContent="地図を読み込めませんでした。再読み込みしてください。"});
}
// 画面の大きさが変わったら地図をかき直す
{let rT=0;addEventListener("resize",()=>{clearTimeout(rT);rT=setTimeout(()=>{if(!document.body.classList.contains("home"))draw()},200)})}
// アプリ化：ホーム画面に追加して使えるようにする
if("serviceWorker" in navigator&&location.protocol==="https:")addEventListener("load",()=>{navigator.serviceWorker.register("sw.js").catch(()=>{})});
