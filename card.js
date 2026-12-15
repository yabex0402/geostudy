// 結果を1枚の画像にする（アバター・称号・バナー入り）。画像はこの端末の中だけで作る
(function(){
const GS=window.GS,$=id=>document.getElementById(id),FX=window.FX;
const F='"M PLUS Rounded 1c",sans-serif',N="#0f1a2c";
const img=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src});
const svgURL=s=>"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(/xmlns=/.test(s)?s:s.replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" ')).replace(/'/g,"%27");
const box=(c,x,y,w,h,r,f,st,lw)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(st){c.lineWidth=lw||5;c.strokeStyle=st;c.stroke()}};
// バナー：色の並びか、くり返しの絵をぬる
async function banner(c,b,x,y,w,h){const m=/url\("(data:image\/svg\+xml,[^"]+)"\)/.exec(b.bg);box(c,x,y,w,h,14,"#fff");c.save();c.beginPath();c.roundRect(x,y,w,h,14);c.clip();
  const cs=(m?b.bg.replace(m[0],""):b.bg).match(/#[0-9a-f]{3,8}\b/gi)||["#fff"];const g=c.createLinearGradient(x,y,x+w,y);const u=cs.slice(0,6);u.forEach((k,i)=>g.addColorStop(u.length>1?i/(u.length-1):0,k));c.fillStyle=g;c.fillRect(x,y,w,h);
  if(m){const im=await img(m[1]);if(im){const z=h/(im.height||30);for(let q=x;q<x+w;q+=im.width*z)c.drawImage(im,q,y,im.width*z,im.height*z)}}
  c.restore();box(c,x,y,w,h,14,null,N,5)}
const fit=(c,t,w,size,wt)=>{let s=size;do{c.font=`${wt||900} ${s}px ${F}`;s-=2}while(s>16&&c.measureText(t).width>w)};
async function draw(o){
  const cv=$("cardC"),c=cv.getContext("2d"),W=1200,H=675,S=GS.store,L=window.GSX?GSX.look():{};try{await document.fonts.load(`900 40px ${F}`,"結果")}catch(e){}
  const cs=getComputedStyle(document.documentElement),v=n=>cs.getPropertyValue(n).trim(),navy=v("--navy")||"#1b2c47",cream="#f6f1e4",red=v("--red")||"#e8453c",yel=v("--yel")||"#ffcc33";
  c.fillStyle=navy;c.fillRect(0,0,W,H);
  // うしろに世界地図
  if(window.d3&&GS.feats.length){const pj=d3.geoNaturalEarth1().fitExtent([[-60,-40],[W+60,H+60]],{type:"Sphere"}),p=d3.geoPath(pj,c);c.beginPath();for(const f of GS.feats)p(f);c.fillStyle="rgba(255,255,255,.07)";c.fill()}
  box(c,36,42,W-72,H-84,34,N);box(c,36,32,W-72,H-84,34,cream,N,7);
  const lg=await img("logo.png");if(lg){const w=230;c.drawImage(lg,W-72-w,58,w,w*lg.height/lg.width)}
  // 左：アバター・名前・称号
  const a=LOOK.ic(S.icon||"🌏");if(/^<svg/.test(a)){const im=await img(svgURL(a.replace("<svg ",'<svg width="400" height="400" ')));if(im)c.drawImage(im,76,74,190,190)}else{box(c,76,74,190,190,44,navy);c.font="118px sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText(a.replace(/<[^>]+>/g,""),171,174)}
  box(c,76,74,190,190,44,null,N,6);c.textAlign="left";c.textBaseline="middle";
  const nm=S.name||"ななし",b=LOOK.bnOf(S.bn);fit(c,nm,400,46);const nw=Math.min(430,c.measureText(nm).width+44);
  if(b){await banner(c,b,292,84,nw,70);fit(c,nm,400,46);c.lineWidth=7;c.lineJoin="round";c.strokeStyle=b.co===N?"#fff":N;c.strokeText(nm,314,121);c.fillStyle=b.co}else c.fillStyle=N;c.fillText(nm,b?314:292,121);
  let x=292;const chip=(t,bg,co)=>{c.font=`900 26px ${F}`;const w=c.measureText(t).width+30;box(c,x,176,w,46,12,bg,N,4);c.fillStyle=co;c.fillText(t,x+15,200);x+=w+10};
  chip("Lv"+(L.lv||1),navy,yel);if(L.tt)chip(L.tt,yel,N);if(L.bd){c.font="34px sans-serif";c.fillStyle=N;c.fillText(L.bd,x+2,200)}
  // まん中：結果
  c.fillStyle=red;fit(c,o.title,W-160,38);c.fillText(o.title,80,312);
  c.fillStyle=N;const big=String(o.big);fit(c,big,o.rows&&o.rows.length?560:1040,128);c.fillText(big,78,414);
  if(o.sub){c.fillStyle="#5f6b80";fit(c,o.sub,560,30,800);c.fillText(o.sub,82,508)}
  if(o.rows&&o.rows.length){const rw=o.rows.slice(0,4);box(c,670,300,450,30+rw.length*58,22,"#fff",N,5);rw.forEach(([k,t],i)=>{const y=346+i*58;c.textAlign="left";c.fillStyle="#5f6b80";fit(c,k,210,26,800);c.fillText(k,694,y);c.textAlign="right";c.fillStyle=N;fit(c,String(t),210,32);c.fillText(String(t),1096,y)});c.textAlign="left"}
  if(o.paint)await o.paint(c,{navy,red,yel,cream,box});
  c.fillStyle="#5f6b80";c.font=`800 24px ${F}`;const d=new Date();c.fillText(`${d.getFullYear()}/${d.getMonth()+1}/${d.getDate()}　GEO STUDY`,82,578);
}
let cur=null;
async function open(o){cur=o;$("cdMsg").textContent="作っています…";$("cardM").hidden=false;try{await draw(o);$("cdMsg").textContent="Xなどに、画像を付けて投稿できます。"}catch(e){console.error(e);$("cdMsg").textContent="画像を作れませんでした"}}
const blob=()=>new Promise(ok=>$("cardC").toBlob(ok,"image/png"));
const text=()=>`GEO STUDY ${cur.title} ${cur.big}${cur.sub?" "+cur.sub:""}\n${cur.url||location.origin+location.pathname}`;
async function save(){const b=await blob(),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="geostudy.png";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
$("cdSave").onclick=()=>{FX.SFX.tap();save()};
$("cdShare").onclick=async()=>{FX.SFX.tap();const b=await blob(),f=new File([b],"geostudy.png",{type:"image/png"});
  // スマホは画像つきで共有。できないブラウザでは、画像を保存してからXの投稿画面を開く
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],text:text()})}catch(e){}return}
  window.open("https://twitter.com/intent/tweet?text="+encodeURIComponent(text()),"_blank","noopener");save();$("cdMsg").textContent="画像を保存しました。開いた投稿画面に、その画像を付けてください。"};
$("cdClose").onclick=()=>{$("cardM").hidden=true};
// シングルと対戦の結果
$("eCard").onclick=()=>{FX.SFX.tap();const st=GS.st,d=st.kind==="daily",M=GS.MODES[st.qs[0]&&st.qs[0].m]||{};open({title:d?"今日の5問":(M.name||"シングル")+(st.kind==="review"?"・復習":""),big:$("eScore").textContent,sub:d?st.res.map(x=>x?"🟩":"🟥").join(""):$("eRec").textContent,rows:[["最大コンボ",st.max],["合計タイム",(st.time/1000).toFixed(1)+"秒"],["新しく集めた国",st.news]]})};
$("bCard").onclick=()=>{FX.SFX.tap();const W=GS.WS;open({title:$("bTitle").textContent==="結果"?"対戦の結果":"対戦で"+$("bTitle").textContent.replace("！",""),big:$("bRank").textContent,sub:$("bSub").textContent,rows:[["誰かとの連勝",W.r],["最高連勝",W.rm],["対戦の勝ち",GS.store.prof.wins]]})};
window.CARD={open,draw};
})();
