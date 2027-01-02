// 広告：各ページの下にある .adslot（空の枠）に、AdSense の広告を1つずつ入れる
// ・クイズやゲームの最中の画面には枠を置いていないので、プレイ中は広告が出ない
// ・見えている枠だけに入れる（隠れているページの枠は、開いたときに入れる）
(function(){
const CLIENT="ca-pub-6348897660993551";
const SLOT=""; // 審査に通ったら、AdSenseで作った「広告ユニット」の番号（data-ad-slot の数字）をここに入れる
if(!SLOT)return; // 番号が入るまでは何もしない（枠は空のまま）
// PCの広い画面（幅1560px以上）だけ、左右に縦長の広告（160×600）を出す。クイズ中も出る（余白なので邪魔しない）
const st=document.createElement("style");
st.textContent=".adrail{display:none}@media (min-width:1560px) and (min-height:700px){.adrail{display:block;position:fixed;top:90px;width:160px;height:600px;z-index:5}.adrail.l{left:calc((100vw - 1180px)/4 - 80px)}.adrail.r{right:calc((100vw - 1180px)/4 - 80px)}}";
document.head.appendChild(st);
for(const s of ["l","r"]){const r=document.createElement("div");r.className="adrail "+s;document.body.appendChild(r)}
function fill(){
  for(const d of document.querySelectorAll(".adslot:not([data-on]),.adrail:not([data-on])")){
    if(!d.getClientRects().length||d.clientWidth<120)continue;  // 見えていない枠は飛ばす
    d.dataset.on="1";
    const i=document.createElement("ins");
    i.className="adsbygoogle";i.style.display="block";
    i.dataset.adClient=CLIENT;i.dataset.adSlot=SLOT;if(d.classList.contains("adrail")){i.style.width="160px";i.style.height="600px"}
    else{i.dataset.adFormat="auto";i.dataset.fullWidthResponsive="true"}
    d.appendChild(i);
    try{(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch(e){}
  }
}
let t=0;const soon=()=>{if(!t)t=setTimeout(()=>{t=0;fill()},300)};
new MutationObserver(soon).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:["hidden"]});
addEventListener("load",soon);addEventListener("resize",soon);soon();
})();
