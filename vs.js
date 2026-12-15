// VS演出：対戦の前に、両側からアバター・名前・称号・バナーが飛び込んでぶつかる。つづけて「今回のもんだい」を出す
(function(){
const FX=window.FX,esc=t=>LOOK.esc(t);let el=null,ts=[];
const VST=2500,EDT=2300;
function hide(){ts.forEach(clearTimeout);ts=[];if(el){el.remove();el=null}}
const side=(p,i,n)=>{const b=LOOK.bnOf(p.bn);return `<div class="vsp" style="--i:${i}"><i class="vsa">${LOOK.ic(p.ic||"🌏")}</i><div class="vsn"${b?` style="background:${b.bg.replace(/"/g,"&quot;")};color:${b.co};--bh:${b.co==="#0f1a2c"?"#fff":"#0f1a2c"}"`:""}><b>${esc(p.name||"？")}</b></div>${n<=3?`<div class="vst">${p.lv?`<span class="glv">Lv${+p.lv|0}</span>`:""}${p.tt?`<span class="gtt">${esc(String(p.tt).slice(0,14))}</span>`:""}</div>`:""}</div>`};
// ps：全員（me がついているのが自分）。かえすのは、終わるまでのミリ秒
function show(ps,team,cards){
  hide();const me=ps.find(p=>p.me)||ps[0],L=team?ps.filter(p=>p.tm===me.tm):[me],R=ps.filter(p=>!L.includes(p));if(!R.length)return 0;
  el=document.createElement("div");el.className="vsw"+(R.length>3?" many":"")+(R.length===1&&L.length===1?" duo":"");
  el.innerHTML=`<div class="vsl">${L.map((p,i)=>side(p,i,L.length)).join("")}</div><div class="vsr">${R.map((p,i)=>side(p,i,R.length)).join("")}</div><div class="vsm"><b>VS</b><em>！！</em></div>`;
  document.body.append(el);const A=(f,ms)=>ts.push(setTimeout(()=>{try{el&&f()}catch(e){}},ms));
  A(()=>FX.SND.zuba(),20);A(()=>{FX.SND.gakin();FX.shake(el,2);FX.flash("rgba(255,245,210,.7)");FX.shock(innerWidth/2,innerHeight/2,"#ffcc33");FX.stars(innerWidth/2,innerHeight/2,26)},430);A(()=>FX.SND.vs(),640);
  const end=VST+(cards?EDT:0);
  if(cards)A(()=>{el.classList.add("cards");el.innerHTML=`<div class="vsc">${cards}</div>`;FX.SND.card()},VST);
  A(()=>{el.classList.add("out")},end-180);ts.push(setTimeout(hide,end));return end}
window.VS={show,hide,get on(){return !!el}};
})();
