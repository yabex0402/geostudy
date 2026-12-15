// 利用状況：今の人数・アクセス数・試合数・国別の人数・本日最強
// 読み書きは「つなぎっぱなしにしない方法（REST）」を使うので、同時接続100人の枠を使わない
(function(){
const GS=window.GS;if(!GS)return;
const $=id=>document.getElementById(id),{store,flagURL,escH}=GS,byA=GS.WB;
// 自分のパソコンで開いたとき（localhostやファイル）は数えない
const ON=/^https?:$/.test(location.protocol)&&!/^(localhost|127\.|\[::1\])/.test(location.hostname)||!!window.GEO_STAT_TEST;
const url=(p,q)=>GS.dbURL+"/"+p+".json"+(q?"?"+q:"");
const send=(m,p,b,keep)=>ON?fetch(url(p,"print=silent"),{method:m,body:b===undefined?undefined:JSON.stringify(b),keepalive:!!keep}).catch(()=>{}):Promise.resolve();
const read=async(p,q)=>{if(!ON)throw new Error("local");const r=await fetch(url(p,q));if(!r.ok)throw new Error("stat "+r.status);return r.json()};
const day=()=>GS.today().replace(/-/g,""),INC=n=>({".sv":{increment:n}});
// k：acc＝開いた回数、uu＝人数、on＝オンラインの試合、cpu＝CPU戦、sg＝シングル、mg＝息抜き
const bump=k=>{send("PUT",`stats/d/${day()}/${k}`,INC(1));send("PUT",`stats/t/${k}`,INC(1))};
// ---- 今の人数：開いているあいだ2分ごとに「います」と書き、5分以内に書いた人を数える ----
let sid="";try{sid=sessionStorage.getItem("geo-sid")||""}catch(e){}
const first=!sid;if(!sid){sid=Math.random().toString(36).slice(2,12).padEnd(10,"0");try{sessionStorage.setItem("geo-sid",sid)}catch(e){}}
let now=null;
async function beat(){if(!ON||document.hidden)return;await send("PUT","live/"+sid,{".sv":"timestamp"});count()}
async function count(){try{const v=await read("live",`orderBy="$value"&startAt=${Date.now()-300000}`);now=Math.max(1,Object.keys(v||{}).length);show();
  // 1日以上前の古い記録が残っていたら、少しだけ片づける
  if(Math.random()<.1){const o=await read("live",`orderBy="$value"&endAt=${Date.now()-86400000}&limitToFirst=20`);for(const k of Object.keys(o||{}))if(o[k]<Date.now()-86400000)send("DELETE","live/"+k)}}catch(e){}}
function show(){const el=$("liveN");if(el){el.hidden=now==null;el.textContent=now==null?"":`いま ${now}人が利用中`}}
if(ON){setTimeout(beat,1200);setInterval(beat,120000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)beat()});
  addEventListener("pagehide",()=>send("DELETE","live/"+sid,undefined,true));
  if(first)bump("acc");
  try{if(localStorage.getItem("geo-uu")!==day()){localStorage.setItem("geo-uu",day());bump("uu")}}catch(e){}}
// ---- 国別の人数：出身国をえらんだ人を、国ごとに1人と数える ----
function home(){if(!ON||!store.home)return;let o="";try{o=localStorage.getItem("geo-cc")||""}catch(e){}if(o===store.home)return;
  try{localStorage.setItem("geo-cc",store.home)}catch(e){}if(o)send("PUT","stats/c/"+o,INC(-1));send("PUT","stats/c/"+store.home,INC(1))}
setTimeout(home,2500);
// ---- 利用状況のページ ----
const num=n=>(+n||0).toLocaleString("ja-JP");
async function open(){
  GS.toHome("usage");$("usBody").innerHTML='<div class="hnone">読み込み中…</div>';
  try{const d=day();const [D,T,C,W,R]=await Promise.all([read("stats/d/"+d),read("stats/t"),read("stats/c"),read("top/"+d,'orderBy="w"&limitToLast=1'),read("rank/d/"+d,'orderBy="k"&limitToFirst=1')]);count();
    const a=D||{},t=T||{},m=x=>(+x.on||0)+(+x.cpu||0)+(+x.mg||0),cs=Object.entries(C||{}).filter(([k,n])=>n>0&&byA.has(k)).sort((x,y)=>y[1]-x[1]),mx=cs.length?cs[0][1]:1;
    const best=(o,f)=>{const r=Object.values(o||{})[0];return r?`<div class="usp"><i>${LOOK.ic(r.i)}</i><div><b>${r.c&&byA.has(r.c)?`<img class="rkf" src="${flagURL(r.c)}" alt="">`:""}${LOOK.nm(GS.shN(r.n),r.bn)}</b><span>${f(r)}</span></div></div>`:'<p class="hnone">今日はまだいません</p>'};
    $("usBody").innerHTML=`<div class="ocols"><div>
      <h3 class="oh">遊ばれた回数</h3><table class="ustb"><tr><th></th><th>今日</th><th>これまで</th></tr>
      ${[["開かれた回数",a.acc,t.acc],["遊びに来た人（のべ）",a.uu,t.uu],["対戦の数",m(a),m(t)],["シングルの数",a.sg,t.sg]].map(([k,x,y])=>`<tr><th>${k}</th><td>${num(x)}</td><td>${num(y)}</td></tr>`).join("")}</table>
      <h3 class="oh">本日最強：誰かと対戦</h3>${best(W,r=>`今日 ${num(r.w)}勝`)}
      <h3 class="oh">本日最強：今日の5問</h3>${best(R,r=>`${r.s}問正解・${(r.t/1000).toFixed(1)}秒`)}</div>
      <div><h3 class="oh">国別の人数</h3><p class="usnote">プロフィールで出身国をえらんだ人の数です。</p>${cs.length?cs.slice(0,30).map(([k,n])=>`<div class="usc"><img src="${flagURL(k)}" alt=""><span>${escH(byA.get(k).ja)}</span><i><u style="width:${Math.max(3,n/mx*100)}%"></u></i><b>${num(n)}人</b></div>`).join(""):'<p class="hnone">まだいません</p>'}</div></div>`;
  }catch(e){$("usBody").innerHTML=`<div class="hnone">${ON?"読み込めませんでした。少し待ってから、もう一度開いてください。":"公開したサイトで見られます（このパソコンの中だけで開いているときは数えません）。"}</div>`}
}
$("usBtn").onclick=()=>{GS.FX.SFX.tap();open()};
window.STAT={bump,home,open,beat,ON};show();
})();
