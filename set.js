// 設定画面と、アイコン・バナーをえらぶ窓
(function(){
const GS=window.GS;if(!GS)return;
const $=id=>document.getElementById(id),{store,save,FX}=GS,L=window.LOOK;
// ---- 設定 ----
function open(){GS.toHome("setp");render()}
function render(){
  $("volR").value=Math.round(FX.vol()*100);$("volN").textContent=FX.isMuted()?"音 OFF":$("volR").value;
  $("thG").innerHTML=L.THEMES.map(t=>{const o=L.ok(t.c);return `<button class="thc${(store.theme||"")===t.id?" on":""}${o?"":" lock"}" data-t="${t.id}"><span class="thsw">${t.sw.map(c=>`<i style="background:${c}"></i>`).join("")}</span><b>${t.nm}</b><small>${o?t.note:"🔒 "+L.how(t.c)}</small></button>`}).join("");
  const hc=GS.byA.get(store.home);$("stHome").textContent=hc?hc.ja:"えらんでいません";
  let id="";try{id=localStorage.getItem("geo-uid")||""}catch(e){}$("stUid").textContent=id||"まだありません（オンラインで1回遊ぶと決まります）";
  $("stTest").textContent=store.tester?"公認テスターです。ありがとうございます":"テスターに登録された人は、ここで確認すると称号がもらえます";
}
$("setBtn").onclick=()=>{FX.SFX.tap();open()};
$("volR").oninput=()=>{FX.setVol($("volR").value/100);$("volN").textContent=FX.isMuted()?"音 OFF":$("volR").value};$("volR").onchange=()=>FX.SFX.tap();
$("thG").onclick=e=>{const b=e.target.closest(".thc");if(!b)return;const t=L.THEMES.find(x=>x.id===b.dataset.t);FX.SFX.tap();if(!L.ok(t.c)){GSX.toast(`${L.how(t.c)}と使えます`,"🔒");return}store.theme=t.id;save();L.theme(t.id);render()};
$("stHomeB").onclick=()=>$("pfHome").onclick();
$("stChk").onclick=async()=>{$("stTest").textContent="確認しています…";const r=await window.GSX.tester();render();if(r!==true)$("stTest").textContent=r===false?"まだ登録されていません。下のIDを製作者に伝えてください。":r};
$("stCopy").onclick=()=>{Promise.resolve().then(()=>navigator.clipboard.writeText($("stUid").textContent)).then(()=>GSX.toast("IDをコピーしました","📋"),()=>{})};
// ---- アイコン・バナーをえらぶ ----
let tab="i",sel=null;
function pick(){
  document.querySelectorAll("#ipTabs button").forEach(b=>b.classList.toggle("on",b.dataset.t===tab));
  const arr=tab==="i"?L.ICONS.map(i=>({k:i.v,c:i.c,h:L.ic(i.v),on:store.icon===i.v,nm:i.nm})):[{k:"",c:["free"],h:"なし",on:!store.bn,nm:"バナーなし"}].concat(L.BN.map(b=>({k:b.id,c:b.c,h:L.nm((store.name||"なまえ").slice(0,6),b.id),on:store.bn===b.id,nm:b.nm})));
  const n=arr.filter(x=>L.ok(x.c)).length;
  $("icGrid").className="icg "+(tab==="i"?"":"bng");
  $("icGrid").innerHTML=arr.map(x=>`<button class="ic${x.on?" on":""}${L.ok(x.c)?"":" lock"}${sel===x.k?" sel":""}" data-k="${x.k}" aria-label="${x.nm||x.k}">${x.h}</button>`).join("");
  const s=arr.find(x=>x.k===sel);$("ipHow").textContent=s&&!L.ok(s.c)?`🔒 ${s.nm?s.nm+"：":""}${L.how(s.c)}と使えます`:`使えるもの ${n} / ${arr.length}${s&&s.nm?`　えらんだもの：${s.nm}`:""}`;
}
$("pfIcon").onclick=()=>{FX.SFX.tap();sel=null;pick();$("iconPick").hidden=false};
$("ipTabs").onclick=e=>{const b=e.target.closest("button");if(b){tab=b.dataset.t;sel=null;FX.SFX.tap();pick()}};
$("icGrid").onclick=e=>{const b=e.target.closest(".ic");if(!b)return;FX.SFX.tap();sel=b.dataset.k;const x=(tab==="i"?L.ICONS.find(i=>i.v===sel):L.BN.find(i=>i.id===sel))||{c:["free"]};
  if(L.ok(x.c)){if(tab==="i")store.icon=sel;else store.bn=sel;save();GS.renderProf();if(window.GSX&&GSX.sync)GSX.sync()}pick()};
window.SETP={open,render};
})();
