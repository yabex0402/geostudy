// 広告：各ページの下にある .adslot（空の枠）に、AdSense の広告を1つずつ入れる
// ・クイズやゲームの最中の画面には枠を置いていないので、プレイ中は広告が出ない
// ・見えている枠だけに入れる（隠れているページの枠は、開いたときに入れる）
(function(){
const CLIENT="ca-pub-6348897660993551";
const SLOT=""; // 審査に通ったら、AdSenseで作った「広告ユニット」の番号（data-ad-slot の数字）をここに入れる
if(!SLOT)return; // 番号が入るまでは何もしない（枠は空のまま）
function fill(){
  for(const d of document.querySelectorAll(".adslot:not([data-on])")){
    if(!d.offsetParent||d.clientWidth<120)continue;
    d.dataset.on="1";
    const i=document.createElement("ins");
    i.className="adsbygoogle";i.style.display="block";
    i.dataset.adClient=CLIENT;i.dataset.adSlot=SLOT;i.dataset.adFormat="auto";i.dataset.fullWidthResponsive="true";
    d.appendChild(i);
    try{(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch(e){}
  }
}
let t=0;const soon=()=>{if(!t)t=setTimeout(()=>{t=0;fill()},300)};
new MutationObserver(soon).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:["hidden"]});
addEventListener("load",soon);soon();
})();
