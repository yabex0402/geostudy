// 設定画面と、アイコン・バナーをえらぶ窓
(function(){
const GS=window.GS;if(!GS)return;
const $=id=>document.getElementById(id),{store,save,FX}=GS,L=window.LOOK;
const VR=[["b","volB","volBN"],["s","volR","volN"]];
// ---- 設定 ----
function open(){GS.toHome("setp");render()}
function render(){
  for(const [k,r,n] of VR){$(r).value=Math.round(FX.vol(k)*100);$(n).textContent=FX.isMuted()?"音 OFF":$(r).value}
  $("bgG").innerHTML=L.BGS.map(t=>{const o=L.ok(t.c);return `<button class="thc bgc${(store.bg||"")===t.id?" on":""}${o?"":" lock"}" data-b="${t.id}"><span class="bgsw" data-bgs="${t.id}"></span><b>${t.nm}</b><small>${o?"使えます":"🔒 "+L.how(t.c)}</small></button>`}).join("");
  $("strmB").textContent=store.strm?"ON":"OFF";$("strmB").classList.toggle("on",!!store.strm);$("mjhB").textContent=store.mjH===0?"OFF":"ON";$("mjhB").classList.toggle("on",store.mjH!==0);$("stUidW").hidden=!!store.strm;$("admRow").hidden=!store.adm||!!store.strm;
  $("thG").innerHTML=L.THEMES.map(t=>{const o=L.ok(t.c);return `<button class="thc${(store.theme||"")===t.id?" on":""}${o?"":" lock"}" data-t="${t.id}"><span class="thsw">${t.sw.map(c=>`<i style="background:${c}"></i>`).join("")}</span><b>${t.nm}</b><small>${o?t.note:"🔒 "+L.how(t.c)}</small></button>`}).join("");
  const hc=GS.WB.get(store.home);$("stHome").textContent=hc?hc.ja:"えらんでいません";
  let id="";try{id=localStorage.getItem("geo-uid")||""}catch(e){}$("stUid").textContent=id||"まだありません（オンラインで1回遊ぶと決まります）";
  $("stTest").textContent=store.tester?"公認テスターです。ありがとうございます":"テスターに登録された人は、ここで確認すると称号がもらえます";
}
$("setBtn").onclick=()=>{FX.SFX.tap();open()};
let pv=0;for(const [k,r,n] of VR){$(r).oninput=()=>{FX.setVol($(r).value/100,k);$(n).textContent=FX.isMuted()?"音 OFF":$(r).value};
  $(r).onchange=()=>{if(k==="s")return FX.SFX.tap();FX.bgm(true,"card");clearTimeout(pv);pv=setTimeout(()=>{if(!$("setp").hidden||!GS.inGame())FX.bgm(false)},4000)}} // BGMは、少しだけ鳴らして聞かせる
$("bgG").onclick=e=>{const b=e.target.closest(".bgc");if(!b)return;const t=L.BGS.find(x=>x.id===b.dataset.b);FX.SFX.tap();if(!L.ok(t.c)){GSX.toast(`${L.how(t.c)}と使えます`,"🔒");return}store.bg=t.id;save();L.bg(t.id);render()};
$("strmB").onclick=()=>{store.strm=store.strm?0:1;save();FX.SFX.tap();document.body.classList.toggle("strm",!!store.strm);render();GS.renderProf()};document.body.classList.toggle("strm",!!store.strm);
$("thG").onclick=e=>{const b=e.target.closest(".thc");if(!b)return;const t=L.THEMES.find(x=>x.id===b.dataset.t);FX.SFX.tap();if(!L.ok(t.c)){GSX.toast(`${L.how(t.c)}と使えます`,"🔒");return}store.theme=t.id;save();L.theme(t.id);render()};
$("mjhB").onclick=()=>{store.mjH=store.mjH===0?1:0;save();FX.SFX.tap();render()};
$("stHomeB").onclick=()=>$("pfHome").onclick();
$("stChk").onclick=async()=>{$("stTest").textContent="確認しています…";const r=await window.GSX.tester();render();if(r!==true)$("stTest").textContent=r===false?"まだ登録されていません。下のIDを製作者に伝えてください。":r};
$("stCopy").onclick=()=>{Promise.resolve().then(()=>navigator.clipboard.writeText($("stUid").textContent)).then(()=>GSX.toast("IDをコピーしました","📋"),()=>{})};
// ---- アイコン・バナーをえらぶ ----
let tab="i",sel=null,ap=0;
const A=window.AVA,avN=()=>A.is(store.av)?store.av:"@0000000";
// アバター：部品の種類ごとにえらぶ
function paintA(){const cur=A.dec(avN()),P=A.P[ap];$("icGrid").className="icg avg";
  const c=s=>A.cond(ap,s);$("ipHow").textContent=sel!=null&&!L.ok(c(sel))?`🔒 ${P[2][sel][0]}：${L.how(c(sel))}と使えます`:store.icon===avN()?"このアバターを使っています":"「このアバターを使う」を押すと、アイコンのかわりになります";
  $("icGrid").innerHTML=`<div class="avl"><span class="avv">${A.svg(avN())}</span><button class="start" id="avUse"${store.icon===avN()?" disabled":""}>${store.icon===avN()?"使用中":"このアバターを使う"}</button></div><div class="avr"><div class="avt">${A.P.map((q,i)=>`<button data-p="${i}" class="${i===ap?"on":""}">${q[1]}</button>`).join("")}</div><div class="avo">${P[2].map((x,i)=>{const n=cur.slice();n[ap]=i;const o=L.ok(c(i));return `<button class="ic${cur[ap]===i?" on":""}${o?"":" lock"}${sel===i?" sel":""}" data-o="${i}" aria-label="${Array.isArray(x)?x[0]:P[1]+(i+1)}">${A.svg(A.enc(n))}</button>`}).join("")}</div></div>`}
function pick(){
  document.querySelectorAll("#ipTabs button").forEach(b=>b.classList.toggle("on",b.dataset.t===tab));
  if(tab==="a")return paintA();
  const arr=tab==="i"?L.ICONS.map(i=>({k:i.v,c:i.c,h:L.ic(i.v),on:store.icon===i.v,nm:i.nm})):[{k:"",c:["free"],h:"なし",on:!store.bn,nm:"バナーなし"}].concat(L.BN.map(b=>({k:b.id,c:b.c,h:L.nm((store.name||"なまえ").slice(0,6),b.id),on:store.bn===b.id,nm:b.nm})));
  const n=arr.filter(x=>L.ok(x.c)).length;
  $("icGrid").className="icg "+(tab==="i"?"":"bng");
  $("icGrid").innerHTML=arr.map(x=>`<button class="ic${x.on?" on":""}${L.ok(x.c)?"":" lock"}${sel===x.k?" sel":""}" data-k="${x.k}" aria-label="${x.nm||x.k}">${x.h}</button>`).join("");
  const s=arr.find(x=>x.k===sel);$("ipHow").textContent=s&&!L.ok(s.c)?`🔒 ${s.nm?s.nm+"：":""}${L.how(s.c)}と使えます`:`使えるもの ${n} / ${arr.length}${s&&s.nm?`　えらんだもの：${s.nm}`:""}`;
}
$("pfIcon").onclick=()=>{FX.SFX.tap();sel=null;tab=A.is(store.icon)?"a":tab;pick();$("iconPick").hidden=false};
$("ipTabs").onclick=e=>{const b=e.target.closest("button");if(b){tab=b.dataset.t;sel=null;FX.SFX.tap();pick()}};
$("icGrid").onclick=e=>{if(tab==="a"){const t=e.target.closest("button");if(!t)return;FX.SFX.tap();
    if(t.id==="avUse"){store.icon=store.av=avN();save();GS.renderProf();if(window.GSX&&GSX.sync)GSX.sync();return paintA()}
    if(t.dataset.p){ap=+t.dataset.p;sel=null;return paintA()}
    const i=+t.dataset.o;sel=i;if(L.ok(A.cond(ap,i))){const n=A.dec(avN());n[ap]=i;const was=store.icon===avN();store.av=A.enc(n);if(was)store.icon=store.av;save();GS.renderProf();if(was&&window.GSX&&GSX.sync)GSX.sync()}return paintA()}
  const b=e.target.closest(".ic");if(!b)return;FX.SFX.tap();sel=b.dataset.k;const x=(tab==="i"?L.ICONS.find(i=>i.v===sel):L.BN.find(i=>i.id===sel))||{c:["free"]};
  if(L.ok(x.c)){if(tab==="i")store.icon=sel;else store.bn=sel;save();GS.renderProf();if(window.GSX&&GSX.sync)GSX.sync()}pick()};
// ---- 言語 ----
if($("langS")){$("langS").value=(window.I18N&&I18N.lang)||"ja";$("langS").onchange=()=>{FX.SFX.tap();if(window.I18N)I18N.set($("langS").value)}}
// ---- 自分のデータを全部消す ----
$("delAll").onclick=async()=>{
  if(!confirm("この端末の記録と、サーバーに預けた自分の記録（プロフィール・Googleログインで預けた記録・今月と先月のランキング）を全部消します。元にもどせません。よろしいですか？"))return;
  if(!confirm("本当に消しますか？称号・集めた国・レベルもすべてなくなります。"))return;
  $("delAll").disabled=true;
  try{await (window.GS.delMine?GS.delMine():Promise.resolve())}catch(e){}
  try{const ks=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^(kuniate|geo-)/.test(k)&&k!=="geo-lang")ks.push(k)}ks.forEach(k=>localStorage.removeItem(k))}catch(e){}
  try{if(window.firebase&&firebase.apps&&firebase.apps.length&&firebase.auth().currentUser)await firebase.auth().signOut()}catch(e){}
  alert("消しました。ページを読み込み直します。");location.replace(location.pathname)};
window.SETP={open,render};
})();
