// 収集地図：商品のバーコードの「登録国」と、旅行で行った国を、世界地図にぬって集める
(function(){
const GS=window.GS,WC=window.WORLDC,$=id=>document.getElementById(id),{store,FX,escH,flagURL}=GS,SND=FX.SND;
// GS1（バーコードの国際団体）の国番号。「GS1加盟各国の国コード（2025年6月現在）」の表を書き写したもの。国コード＋番号（幅のあるものは はじめ-終わり）
const P=`us000-019 us030-039 us060-139 fr300-379 bg380 si383 hr385 ba387 me389 de400-440 jp450-459 jp490-499 ru460-469 kg470 tw471 ee474 lv475 az476 lt477 uz478 lk479 ph480 by481 ua482 tm483 md484 am485 ge486 kz487 tj488 hk489 gb500-509 gr520-521 lb528 cy529 al530 mk531 mt535 ie539 be540-549 pt560 is569 dk570-579 pl590 ro594 hu599 za600-601 gh603 sn604 ug605 ao606 om607 bh608 mu609 ma611 dz613 ng615 ke616 cm617 ci618 tn619 tz620 sy621 eg622 ly624
jo625 ir626 kw627 sa628 ae629 qa630 na631 rw632 fi640-649 cn680-681 cn690-699 no700-709 il729 se730-739 gt740 sv741 hn742 ni743 cr744 pa745 do746 mx750 ca754-755 ve759 ch760-769 co770-771 uy773 pe775 bo777 ar778-779 cl780 py784 ec786 br789-790 it800-839 es840-849 cu850 sk858 cz859 rs860 mn865 kp867 tr868-869 nl870-879 kr880-881 mm883 kh884 th885 sg888 in890 vn893 pk896 id899 at900-919 au930-939 nz940-949 my955 mo958`.split(/\s+/).map(s=>[+s.slice(2,5),+(s.slice(6)||s.slice(2,5)),s.slice(0,2)]);
// 国ではない番号
const NO=[[50,59,"アメリカのクーポン用の番号です"],[200,299,"お店の中だけで使う番号です（肉や野菜、プライベートブランドなど）"],[950,951,"GS1本部の番号です"],[960,969,"GS1本部の番号です"],[977,977,"雑誌などの番号です"],[978,979,"本の番号です"],[980,980,"返金の受領書用の番号です"],[981,983,"クーポン用の番号です"],[990,999,"クーポン用の番号です"]];
const SUB={us:"（カナダの会社もふくむ）",fr:"（モナコもふくむ）",be:"（ルクセンブルクもふくむ）",dk:"（フェロー諸島・グリーンランドもふくむ）",ch:"（リヒテンシュタインもふくむ）",it:"（サンマリノ・バチカンもふくむ）",es:"（アンドラもふくむ）"};
const sum=s=>{let t=0;for(let i=0;i<s.length-1;i++)t+=+s[s.length-2-i]*(i%2?1:3);return (10-t%10)%10===+s[s.length-1]};
// バーコードの数字 → {a:国} か {e:理由}
function read(v){const s=String(v).normalize("NFKC").replace(/\D/g,"");if(![3,8,12,13].includes(s.length))return {e:"13けた（短いものは8けた）の数字を入れてください。はじめの3けただけでも調べられます"};
  if(s.length!==3&&!sum(s))return {e:"番号がどこかちがうようです。もう一度見てください"};
  const t=s.length===12?"0"+s:s,n=+t.slice(0,3);
  const r=P.find(([a,b])=>n>=a&&n<=b);if(r)return {a:r[2],c:s.length>3?s:""};
  const x=NO.find(([a,b])=>n>=a&&n<=b);return {e:"国が分からないバーコードです。"+(x?x[2]:"この番号は、どの国にも割り当てられていません")}}

const CM=store.cm=store.cm||{};CM.b=CM.b||{};CM.t=CM.t||{};CM.n=CM.n||{}; // n：登録したバーコードの番号 {国:{番号:登録した時刻}}。自分だけが見るもので、公開ページには送らない
let tab="b",V=null,ro=null,pubT=0;
const COL={b:"#e8805c",t:"#3a86c8",x:"#8a5bb5"},cnt=o=>Object.keys(o).filter(a=>o[a]).length,union=d=>new Set([...Object.keys(d.b).filter(a=>d.b[a]),...Object.keys(d.t).filter(a=>d.t[a])]).size;
function mapBox(el,data,only,tap){const cv=document.createElement("canvas");el.innerHTML="";el.append(cv);const c=cv.getContext("2d");let sel=null;
  const paint=()=>{if(!V)return;const q=Math.min(2,devicePixelRatio||1);c.setTransform(q,0,0,q,0,0);V.draw(c,{sea:"#cfe3ee",globe:"#dcebf3",rest:"#c8cdc6",line:"rgba(15,26,44,.45)",lw:.9,dotLine:"rgba(15,26,44,.7)",fill:it=>{const b=data.b[it.a]&&only()!=="t",t=data.t[it.a]&&only()!=="b";return b&&t?COL.x:b?COL.b:t?COL.t:"#fbf8f0"},label:it=>sel===it.a?{t:it.ja,s:17}:""})};
  const fit=()=>{const r=el.getBoundingClientRect();if(r.width<20||!GS.feats.length){if(!GS.feats.length)setTimeout(fit,300);return}const q=Math.min(2,devicePixelRatio||1);cv.width=r.width*q;cv.height=r.height*q;cv.style.width=r.width+"px";cv.style.height=r.height+"px";const o=V;V=window.MAPV.make({W:r.width,H:r.height,codes:WC.L.map(x=>x.a),pad:6,dotK:2.5});if(o&&o.W===r.width&&o.H===r.height){V.k=o.k;V.x=o.x;V.y=o.y}paint()};
  if(ro)ro.disconnect();ro=new ResizeObserver(fit);ro.observe(el);V=null;window.MAPV.control(cv,()=>V,(x,y)=>{const a=V.hit(x,y);sel=a;paint();if(a&&tap)tap(a)},paint);return {paint,show:a=>{sel=a;if(a&&V)V.focus(a,6);paint()}}}
let box=null;
const ensure=()=>window.MAPV?Promise.resolve():GS.loadScript("mapv.js?v=1.5.1");
const changed=()=>{GS.save();if(window.GSX)GSX.mini("cm",union(CM),"set");if(store.pubc){clearTimeout(pubT);pubT=setTimeout(()=>publish().catch(()=>{}),1500)}};
const head=d=>`<div class="cms"><div><b>${union(d)}</b><span>集めた国・地域</span></div><div style="--c:${COL.b}"><b>${cnt(d.b)}</b><span>バーコード</span></div><div style="--c:${COL.t}"><b>${cnt(d.t)}</b><span>行った国</span></div></div>`;
const chips=(o,del)=>Object.keys(o).filter(a=>o[a]&&WC.by.has(a)).sort((x,y)=>o[y]-o[x]).map(a=>`<span class="cmc" data-a="${a}"><img src="${flagURL(a)}" alt="">${escH(WC.by.get(a).ja)}${del?'<button aria-label="消す">×</button>':""}</span>`).join("")||'<p class="hnone">まだありません</p>';

function open(){GS.toHome("cmap");$("cmT").textContent="収集地図";$("cmBody").innerHTML='<p class="hnone">読み込み中…</p>';
  ensure().then(()=>{if(!$("cmap").hidden)draw()},()=>{$("cmBody").innerHTML='<p class="hnone">読み込めませんでした。通信を確かめてください。</p>'})}
function draw(){
  $("cmBody").innerHTML=`<div id="cmS">${head(CM)}</div><div class="cmm" id="cmM"></div><p class="cml"><i style="background:${COL.b}"></i>バーコード<i style="background:${COL.t}"></i>行った国<i style="background:${COL.x}"></i>両方<span>小さい国は、拡大すると丸い印で出ます</span></p><div id="cmNo" class="cmno" hidden></div>
    <div class="ocols"><div><div class="seg cmtab"><button data-t="b">バーコード</button><button data-t="t">行った国</button></div><div id="cmI"></div></div>
    <div><h3 class="oh">集めた国</h3><div id="cmL" class="cmcl"></div><h3 class="oh">みんなに見せる</h3><div id="cmP"></div></div></div>`;
  box=mapBox($("cmM"),CM,()=>"",a=>{if(tab==="t")toggle(a);else nums(a)});num="";
  document.querySelectorAll("#cmBody .cmtab button").forEach(b=>b.onclick=()=>{FX.SFX.tap();tab=b.dataset.t;nums("");input()});input();pub()}
// ---- 登録した番号の一覧（自分だけに見える） ----
let num="";
function nums(a){const el=$("cmNo");if(!el)return;num=a&&CM.b[a]?a:"";el.hidden=!num;if(!num)return;
  const l=Object.entries(CM.n[num]||{}).sort((x,y)=>y[1]-x[1]).map(x=>x[0]);
  el.innerHTML=`<div class="cmnh"><img src="${flagURL(num)}" alt=""><div><span>登録国</span><b>${escH(WC.by.get(num).ja)}</b></div><button class="cmnx" aria-label="とじる">×</button></div>
    ${l.length?`<ul>${l.map(c=>`<li><b>${escH(c)}</b><a href="https://www.google.com/search?q=${encodeURIComponent(c)}" target="_blank" rel="noopener noreferrer">商品を確認</a></li>`).join("")}</ul>`:'<p class="setn">番号の記録がありません（前の版で集めたか、はじめの3けただけで調べた国です）。もう一度バーコードを入れると、番号が残ります。</p>'}
    <p class="setn">この番号は、自分だけに見えます。公開ページには出ません。<br>登録国は、作った国とはちがうことがあります。</p>`;
  el.querySelector(".cmnx").onclick=()=>{FX.SFX.tap();nums("")}}
const openNums=a=>{box.show(a);nums(a);$("cmNo").scrollIntoView({block:"nearest",behavior:"smooth"})};
const refresh=()=>{$("cmS").innerHTML=head(CM);box.paint();list()};
function list(){const o=CM[tab];$("cmL").innerHTML=chips(o,true);$("cmL").querySelectorAll(".cmc").forEach(s=>{s.querySelector("button").onclick=e=>{e.stopPropagation();delete o[s.dataset.a];if(tab==="b"){delete CM.n[s.dataset.a];if(num===s.dataset.a)nums("")}FX.SFX.tap();changed();refresh();if(tab==="t")grid()};s.onclick=()=>tab==="b"?openNums(s.dataset.a):box.show(s.dataset.a)})}
function add(k,a){const nw=!CM[k][a];CM[k][a]=CM[k][a]||Date.now();changed();refresh();box.show(a);if(nw){SND.ok();GS.confetti&&union(CM)%10===0&&GS.confetti(true)}return nw}
function toggle(a){if(CM.t[a]){delete CM.t[a];SND.turn();changed();refresh()}else add("t",a);grid()}
function grid(){const el=$("cmG");if(!el)return;const q=($("cmQ").value||"").trim();el.innerHTML=WC.L.filter(c=>!q||c.ja.includes(q)).sort((a,b)=>a.ja.localeCompare(b.ja,"ja")).map(c=>`<button data-a="${c.a}" class="${CM.t[c.a]?"on":""}"><img src="${flagURL(c.a)}" alt="" loading="lazy">${escH(c.ja)}</button>`).join("");el.querySelectorAll("button").forEach(b=>b.onclick=()=>toggle(b.dataset.a))}
function input(){document.querySelectorAll("#cmBody .cmtab button").forEach(b=>b.classList.toggle("on",b.dataset.t===tab));
  if(tab==="b"){$("cmI").innerHTML=`<p class="setn">お菓子や文房具などの、バーコードの下の数字を入れてください。</p><div class="mgj"><input id="cmN" inputmode="numeric" maxlength="16" placeholder="4901234567894" aria-label="バーコードの数字"><button class="sub2" id="cmGo">調べる</button></div><div id="cmR" class="cmr"></div><p class="setn">バーコードでわかるのは「登録国」＝番号を取った会社がある国です。<b>作った国とはちがうことがあります。</b></p><p class="setn">集めた国（下の国名か、地図の色がついた国）を押すと、登録した番号と、商品を調べるボタンが出ます。</p>`;
    const go=()=>{const r=read($("cmN").value);if(r.e){SND.ng();$("cmR").innerHTML=`<p>${r.e}</p>`;return}if(r.c)(CM.n[r.a]=CM.n[r.a]||{})[r.c]=Date.now();const nw=add("b",r.a),n=WC.by.get(r.a).ja;$("cmR").innerHTML=`<div class="cmh"><img src="${flagURL(r.a)}" alt=""><div><span>登録国</span><b>${escH(n)}</b><small>${SUB[r.a]||""}${nw?"　新しく集めました！":"　もう集めています"}</small></div></div>`;$("cmN").value="";nums(r.a)};
    $("cmGo").onclick=go;$("cmN").onkeydown=e=>{if(e.key==="Enter")go()}}
  else{$("cmI").innerHTML=`<p class="setn">行ったことがある国を押してください。地図を押してもえらべます。</p><input id="cmQ" class="cmq" placeholder="国名でさがす" aria-label="国名でさがす"><div id="cmG" class="cmg"></div>`;$("cmQ").oninput=grid;grid()}
  list()}

// ---------- 公開ページ：#m-（10文字）のURLで、だれでも見られる。名前と集めた国だけが入る ----------
const keys=o=>Object.keys(o).filter(a=>o[a]).join(",");
async function publish(){const {db,uid}=await GS.fb();await db.ref("cmap/"+store.pubc).set({u:uid,n:(store.name||"ななし").slice(0,10),i:store.icon||"🌏",b:keys(CM.b),t:keys(CM.t),ts:GS.TS()})}
const link=()=>location.origin+location.pathname+"#m-"+store.pubc;
function pub(){const el=$("cmP");if(!el)return;
  if(!store.pubc){el.innerHTML='<p class="setn">自分の地図を見られるURLを作ります。URLを知っている人は、だれでも見られます（出るのは、名前・アイコン・集めた国）。</p><button class="sub2" id="cmPb">公開ページを作る</button><p class="note" id="cmE"></p>';
    $("cmPb").onclick=async()=>{$("cmPb").disabled=true;const A="abcdefghijklmnopqrstuvwxyz0123456789",r=crypto.getRandomValues(new Uint8Array(10));store.pubc=[...r].map(x=>A[x%36]).join("");try{await publish();GS.save();pub()}catch(e){store.pubc="";$("cmE").textContent=GS.fbErr(e);$("cmPb").disabled=false}}}
  else{el.innerHTML=`<p class="setn">公開中です。集めた国が変わると、公開ページも変わります。</p><input class="cmq" readonly value="${link()}" id="cmU"><div class="shb"><button id="cmCp">URLをコピー</button><button id="cmX">公開をやめる</button></div>`;
    $("cmCp").onclick=()=>{const ok=()=>{$("cmCp").textContent="コピーしました"};navigator.clipboard?navigator.clipboard.writeText(link()).then(ok,()=>$("cmU").select()):$("cmU").select()};
    $("cmX").onclick=async()=>{if(!confirm("公開をやめますか？ 今のURLは見られなくなります。"))return;try{const {db}=await GS.fb();await db.ref("cmap/"+store.pubc).remove();store.pubc="";GS.save();pub()}catch(e){alert(GS.fbErr(e))}}}}
// ほかの人の地図を見る
async function view(id){GS.toHome("cmap");$("cmT").textContent="収集地図";$("cmBody").innerHTML='<p class="hnone">読み込み中…</p>';
  try{await ensure();const {db}=await GS.fb(),v=(await db.ref("cmap/"+id).once("value")).val();if(!v){$("cmBody").innerHTML='<p class="hnone">この地図は見つかりませんでした。公開が終わったのかもしれません。</p><button class="sub2" id="cmMine">自分の収集地図を開く</button>';$("cmMine").onclick=open;return}
    const set=s=>Object.fromEntries(String(s||"").split(",").filter(a=>WC.by.has(a)).map(a=>[a,1])),d={b:set(v.b),t:set(v.t)};$("cmT").textContent=`${GS.shN(v.n)}さんの収集地図`;
    $("cmBody").innerHTML=`${head(d)}<div class="cmm" id="cmM"></div><p class="cml"><i style="background:${COL.b}"></i>バーコード<i style="background:${COL.t}"></i>行った国<i style="background:${COL.x}"></i>両方</p><div class="ocols"><div><h3 class="oh">バーコードで集めた国</h3><div class="cmcl">${chips(d.b)}</div></div><div><h3 class="oh">行った国</h3><div class="cmcl">${chips(d.t)}</div></div></div><button class="start" id="cmMine">自分の収集地図を作る</button>`;
    box=mapBox($("cmM"),d,()=>"");$("cmMine").onclick=()=>{try{history.replaceState(history.state,"",location.pathname)}catch(e){}open()}}
  catch(e){$("cmBody").innerHTML=`<p class="hnone">${escH(GS.fbErr(e))}</p>`}}
window.CMAP={open,view,read,add,get V(){return V}};
})();
