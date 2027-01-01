// 多言語：画面に出る日本語を、えらんだ言語に置きかえる
// ・言語は「設定でえらんだもの」→「スマホやPCの言語」の順で決める（日本語のときは何もしない）
// ・辞書は lang/言語.js（I18N_DICT）。キーは日本語の文。{0} {1} は数字や名前が入る場所
// ・国の名前は、ブラウザが持っている各言語の国名（Intl.DisplayNames）を使う
// ・辞書にない文は、日本語のまま出る（「意見・不具合」の「翻訳」で教えてもらう）
(function(){
const LANGS={ja:"日本語",en:"English",fr:"Français",de:"Deutsch",es:"Español",pt:"Português",ko:"한국어",zh:"繁體中文"};
const LOC={ja:"ja",en:"en",fr:"fr",de:"de",es:"es",pt:"pt",ko:"ko",zh:"zh-Hant"};
function pick(){
  // URLの ?lang=en などがあれば、それを使って保存する（検索結果から来た人向け）
  try{const u=new URLSearchParams(location.search).get("lang");if(LANGS[u]){localStorage.setItem("geo-lang",u);return u}}catch(e){}
  let s="";try{s=localStorage.getItem("geo-lang")||""}catch(e){}
  if(LANGS[s])return s;
  for(const l of (navigator.languages||[navigator.language||"ja"])){const b=String(l).toLowerCase().split("-")[0];if(LANGS[b])return b}
  return "en";
}
const lang=pick();
const I18N=window.I18N={lang,LANGS,loc:LOC[lang],T:s=>s,set(l){try{localStorage.setItem("geo-lang",l)}catch(e){}location.reload()}};
document.documentElement.lang=LOC[lang];
if(lang==="ja")return;
document.documentElement.classList.add("i18n");
// 辞書を、ページの読み込みの途中で読む（画面が日本語で一瞬出ないように）
const base=(document.currentScript&&document.currentScript.src||"").replace(/i18n\.js.*$/,"");
const ver=((document.currentScript&&document.currentScript.src||"").match(/\?v=[^&]+/)||[""])[0];
document.write('<script src="'+base+'lang/'+lang+'.js'+ver+'"><\/script>');
const JP=/[\u3040-\u30ff\u3400-\u9fff]/,JPW=/[\u3040-\u30fa\u30fc-\u30ff\u3400-\u9fff]/;
let EX=null,TP=null,TP0=null,CN=null;
const norm=s=>s.replace(/\s+/g," ").trim();
function build(){
  const D=window.I18N_DICT||{};EX=new Map();TP=new Map();TP0=[];
  for(const k in D){const v=D[k];if(!v)continue;
    if(/\{\d+\}/.test(k)){
      const parts=k.split(/(\{\d+\})/),ord=[];let re="^";
      for(const p of parts){const m=p.match(/^\{(\d+)\}$/);if(m){ord.push(+m[1]);re+="(.+?)"}else re+=p.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}
      const t={re:new RegExp(re+"$"),ord,v};const head=parts[0];
      if(head){const c=head[0];if(!TP.has(c))TP.set(c,[]);TP.get(c).push(t)}else TP0.push(t);
    }else EX.set(k,v);
  }
  // 決まった文字が長い型から先に試す（「{0}の{1}」のような短い型に先に当たらないように）
  const lit=t=>t.re.source.replace(/\(\.\+\?\)/g,"").length;
  for(const L of TP.values())L.sort((a,b)=>lit(b)-lit(a));TP0.sort((a,b)=>lit(b)-lit(a));
}
// 国の名前（日本語 → えらんだ言語）
const OUT={"ソマリランド":{en:"Somaliland",fr:"Somaliland",de:"Somaliland",es:"Somalilandia",pt:"Somalilândia",ko:"소말릴란드",zh:"索馬利蘭"},"北キプロス":{en:"Northern Cyprus",fr:"Chypre du Nord",de:"Nordzypern",es:"Chipre del Norte",pt:"Chipre do Norte",ko:"북키프로스",zh:"北賽普勒斯"}};
const XC={"サウスジョージア島":"gs","ノーフォーク島":"nf","ピトケアン諸島":"pn","サン・バルテルミー":"bl","サン・マルタン":"mf","ウォリス・フツナ":"wf","南極":"aq","英領インド洋地域":"io"};
function cnames(){
  if(CN)return CN;CN=new Map();
  let dn=null;try{dn=new Intl.DisplayNames([LOC[lang]],{type:"region"})}catch(e){}
  const put=(ja,a)=>{if(!ja||CN.has(ja))return;if(OUT[ja]){CN.set(ja,OUT[ja][lang]);return}if(!a||!dn)return;
    let c=String(a).replace(/_$/,"").toUpperCase();if(c.length!==2)return;try{const n=dn.of(c);if(n&&n!==c)CN.set(ja,n)}catch(e){}};
  (window.COUNTRIES||[]).forEach(r=>put(r[2],r[0]));
  const W=window.WORLDC;if(W&&W.L)W.L.forEach(c=>put(c.ja,c.a));
  for(const k in XC)put(k,XC[k]);for(const k in OUT)put(k,"");
  if(window.NAMES_OUT&&W&&W.L){const byId=new Map();W.L.forEach(c=>{if(c.id)byId.set(String(c.id),c.a)});for(const id in NAMES_OUT)put(NAMES_OUT[id],byId.get(id))}
  return CN;
}
// 文を1つ訳す
const SEP=/([\s\u3000：:・、。，,（）()［］\[\]「」『』【】〈〉《》<>/／|｜→←↑↓＋+\-–—~〜!！?？…#＃%％0-9０-９.★☆○△×✕♪]+)/;
function tr(s,depth){
  if(!s||!JP.test(s))return s;if(!EX)build();
  const lead=s.match(/^\s*/)[0],tail=s.match(/\s*$/)[0],t=norm(s);
  const r=one(t,depth||0);return r==null?s:lead+r+tail;
}
function one(t,depth){
  let v=EX.get(t);if(v!=null)return v;
  const cn=cnames();v=cn.get(t);if(v)return v;
  // 先頭や最後の記号・絵文字（🔒 など）を外して訳す
  const pm=t.match(/^([^\u3040-\u30ff\u3400-\u9fff「『（(【［\[]+)([\s\S]+)$/);
  if(pm){const x=one(pm[2].trim(),depth);if(x!=null)return pm[1]+x}
  if(depth<3){
    const L=(TP.get(t[0])||[]).concat(TP0);
    // 型に当てはめる（{0}などに入る日本語も、全部訳せたときだけ使う。中途半端に混ざらないように）
    for(const p of L){const m=t.match(p.re);if(!m)continue;let out=p.v,ok=true;
      p.ord.forEach((n,i)=>{let g=m[i+1];if(JP.test(g)){const x=one(norm(g),depth+1);if(x==null){ok=false;return}g=x}out=out.split("{"+n+"}").join(g)});
      if(ok)return out}
    // 区切りで分けて訳す（日本語の部分が全部訳せたときだけ）
    const ps=t.split(SEP);if(ps.length>1){let ok=true;const o=ps.map(p=>{if(!JPW.test(p))return p;const x=one(p,depth+1);if(x==null){ok=false;return p}return x});if(ok)return o.join("")}
  }
  return null;
}
I18N.T=s=>tr(String(s));
// ---- 画面の文字を置きかえる ----
const SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,NOSCRIPT:1,CODE:1};
const ATTRS=["placeholder","title","aria-label","alt"];
const done=new WeakMap();
function doNode(n){
  if(n.nodeType===3){const v=n.nodeValue;if(!JP.test(v)||done.get(n)===v)return;const p=n.parentNode;if(!p||SKIP[p.nodeName]||(p.closest&&p.closest("[data-noi18n]")))return;const x=tr(v);done.set(n,x);if(x!==v)n.nodeValue=x;return}
  if(n.nodeType!==1||SKIP[n.nodeName]||n.hasAttribute("data-noi18n"))return;
  for(const a of ATTRS){const v=n.getAttribute(a);if(v&&JP.test(v)){const x=tr(v);if(x!==v)n.setAttribute(a,x)}}
  if(n.nodeName==="INPUT"&&(n.type==="button"||n.type==="submit")&&JP.test(n.value))n.value=tr(n.value);
  for(let c=n.firstChild;c;c=c.nextSibling)doNode(c);
}
// ボタンの文字がはみ出たら、入るまで文字を小さくする（いちばん小さくて元の6割）
const FS=new WeakMap(),FK=new WeakMap();let FG=0;
function over(el){return el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+2&&getComputedStyle(el).overflowY==="hidden"}
function fit(el){
  const key=FG+"|"+el.textContent+"|"+el.clientWidth;if(FK.get(el)===key)return;
  const parts=[el,...el.querySelectorAll("b,span,small")];
  for(const c of parts)if(FS.has(c))c.style.fontSize="";
  if(over(el)){
    for(const c of parts)if(!FS.has(c))FS.set(c,parseFloat(getComputedStyle(c).fontSize));
    const lo=el.matches(".gch b,.mjt b,.gcg em,.gcc")?.48:.6;for(let k=.94;k>=lo&&over(el);k-=.06)for(const c of parts)c.style.fontSize=(FS.get(c)*k).toFixed(1)+"px";
  }
  FK.set(el,FG+"|"+el.textContent+"|"+el.clientWidth);
}
let ft=0;const FITSEL="button,.pill,.bnr,.gcg em,.gcc,.mjt b,.gch b,.mgb i,.mgfc span,.mgfc b";
function fitAll(){ft=0;for(const el of document.querySelectorAll(FITSEL))if(el.offsetParent&&el.clientWidth>0)fit(el)}
function fitSoon(){if(!ft)ft=setTimeout(fitAll,120)}
addEventListener("resize",fitSoon);addEventListener("load",()=>{FG++;fitSoon()});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{FG++;fitSoon()});
let Q=new Set(),qd=false;
function flush(){qd=false;const L=[...Q];Q.clear();for(const n of L)if(n.isConnected)doNode(n);if(JP.test(document.title))document.title=tr(document.title);fitSoon()}
const mo=new MutationObserver(ms=>{fitSoon();for(const m of ms){if(m.type==="childList")m.addedNodes.forEach(n=>Q.add(n));else Q.add(m.target)}if(!qd){qd=true;queueMicrotask(flush)}});
function start(){for(const m of document.querySelectorAll('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"]'))if(JP.test(m.content))m.content=tr(m.content);doNode(document.body);if(JP.test(document.title))document.title=tr(document.title);mo.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS});new MutationObserver(fitSoon).observe(document.body,{subtree:true,attributes:true,attributeFilter:["hidden","class"]});fitSoon()}
if(document.body)start();else document.addEventListener("DOMContentLoaded",start);
// キャンバスに描く文字・確認の窓も訳す
const C2=window.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype;
if(C2)for(const f of ["fillText","strokeText","measureText"]){const o=C2[f];C2[f]=function(t,...a){return o.call(this,typeof t==="string"?tr(t):t,...a)}}
for(const f of ["alert","confirm","prompt"]){const o=window[f];if(o)window[f]=function(m,...a){return o.call(window,typeof m==="string"?tr(m):m,...a)}}
})();
