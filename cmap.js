// 収集地図：商品のバーコードの「登録国」と、旅行で行った国を、世界地図にぬって集める
(function(){
const GS=window.GS,WC=window.WORLDC,$=id=>document.getElementById(id),{store,FX,escH,flagURL}=GS,SND=FX.SND;
// GS1（バーコードの国際団体）の国番号。はじめの3けた → 国。幅のあるものは [はじめ, 終わり, 国]
const P=[[1,19,"us"],[30,39,"us"],[60,139,"us"],[300,379,"fr"],[380,380,"bg"],[383,383,"si"],[385,385,"hr"],[387,387,"ba"],[389,389,"me"],[390,390,"xk"],[400,440,"de"],[450,459,"jp"],[460,469,"ru"],[470,470,"kg"],[471,471,"tw"],[474,474,"ee"],[475,475,"lv"],[476,476,"az"],[477,477,"lt"],[478,478,"uz"],[479,479,"lk"],[480,480,"ph"],[481,481,"by"],[482,482,"ua"],[483,483,"tm"],[484,484,"md"],[485,485,"am"],[486,486,"ge"],[487,487,"kz"],[488,488,"tj"],[489,489,"hk"],[490,499,"jp"],[500,509,"gb"],[520,521,"gr"],[528,528,"lb"],[529,529,"cy"],[530,530,"al"],[531,531,"mk"],[535,535,"mt"],[539,539,"ie"],[540,549,"be"],[560,560,"pt"],[569,569,"is"],[570,579,"dk"],[590,590,"pl"],[594,594,"ro"],[599,599,"hu"],[600,601,"za"],[603,603,"gh"],[604,604,"sn"],[605,605,"ug"],[606,606,"ao"],[607,607,"om"],[608,608,"bh"],[609,609,"mu"],[611,611,"ma"],[613,613,"dz"],[615,615,"ng"],[616,616,"ke"],[617,617,"cm"],[618,618,"ci"],[619,619,"tn"],[620,620,"tz"],[621,621,"sy"],[622,622,"eg"],[623,623,"bn"],[624,624,"ly"],[625,625,"jo"],[626,626,"ir"],[627,627,"kw"],[628,628,"sa"],[629,629,"ae"],[630,630,"qa"],[631,631,"na"],[640,649,"fi"],[690,699,"cn"],[700,709,"no"],[729,729,"il"],[730,739,"se"],[740,740,"gt"],[741,741,"sv"],[742,742,"hn"],[743,743,"ni"],[744,744,"cr"],[745,745,"pa"],[746,746,"do"],[750,750,"mx"],[754,755,"ca"],[759,759,"ve"],[760,769,"ch"],[770,771,"co"],[773,773,"uy"],[775,775,"pe"],[777,777,"bo"],[778,779,"ar"],[780,780,"cl"],[784,784,"py"],[786,786,"ec"],[789,790,"br"],[800,839,"it"],[840,849,"es"],[850,850,"cu"],[858,858,"sk"],[859,859,"cz"],[860,860,"rs"],[865,865,"mn"],[867,867,"kp"],[868,869,"tr"],[870,879,"nl"],[880,880,"kr"],[883,883,"mm"],[884,884,"kh"],[885,885,"th"],[888,888,"sg"],[890,890,"in"],[893,893,"vn"],[896,896,"pk"],[899,899,"id"],[900,919,"at"],[930,939,"au"],[940,949,"nz"],[955,955,"my"],[958,958,"mo"]];
const SUB={us:"（カナダの会社もふくむ）",fr:"（モナコもふくむ）",be:"（ルクセンブルクもふくむ）",dk:"（フェロー諸島・グリーンランドもふくむ）",ch:"（リヒテンシュタインもふくむ）",it:"（サンマリノ・バチカンもふくむ）",es:"（アンドラもふくむ）"};
const sum=s=>{let t=0;for(let i=0;i<s.length-1;i++)t+=+s[s.length-2-i]*(i%2?1:3);return (10-t%10)%10===+s[s.length-1]};
// バーコードの数字 → {a:国} か {e:理由}
function read(v){const s=String(v).normalize("NFKC").replace(/\D/g,"");if(![3,8,12,13].includes(s.length))return {e:"13けた（短いものは8けた）の数字を入れてください。はじめの3けただけでも調べられます"};
  if(s.length!==3&&!sum(s))return {e:"番号がどこかちがうようです。もう一度見てください"};
  const t=s.length===12?"0"+s:s,n=+t.slice(0,3);
  if(n===978||n===979)return {e:"本のバーコードです。国の番号は入っていません"};if(n===977)return {e:"雑誌のバーコードです。国の番号は入っていません"};
  if(n>=20&&n<=29||n>=40&&n<=49||n>=200&&n<=299)return {e:"お店の中だけで使う番号なので、登録国はわかりません（肉や野菜、プライベートブランドなど）"};
  const r=P.find(([a,b])=>n>=a&&n<=b);return r?{a:r[2]}:{e:"この番号の国は、まだ登録されていません"}}

const CM=store.cm=store.cm||{};CM.b=CM.b||{};CM.t=CM.t||{};
let tab="b",V=null,ro=null,pubT=0;
const COL={b:"#e8805c",t:"#3a86c8",x:"#8a5bb5"},cnt=o=>Object.keys(o).filter(a=>o[a]).length,union=d=>new Set([...Object.keys(d.b).filter(a=>d.b[a]),...Object.keys(d.t).filter(a=>d.t[a])]).size;
function mapBox(el,data,only,tap){const cv=document.createElement("canvas");el.innerHTML="";el.append(cv);const c=cv.getContext("2d");let sel=null;
  const paint=()=>{if(!V)return;const q=Math.min(2,devicePixelRatio||1);c.setTransform(q,0,0,q,0,0);V.draw(c,{sea:"#cfe3ee",globe:"#dcebf3",rest:"#c8cdc6",line:"rgba(15,26,44,.45)",lw:.9,dotLine:"rgba(15,26,44,.7)",fill:it=>{const b=data.b[it.a]&&only()!=="t",t=data.t[it.a]&&only()!=="b";return b&&t?COL.x:b?COL.b:t?COL.t:"#fbf8f0"},label:it=>sel===it.a?{t:it.ja,s:17}:""})};
  const fit=()=>{const r=el.getBoundingClientRect();if(r.width<20||!GS.feats.length){if(!GS.feats.length)setTimeout(fit,300);return}const q=Math.min(2,devicePixelRatio||1);cv.width=r.width*q;cv.height=r.height*q;cv.style.width=r.width+"px";cv.style.height=r.height+"px";const o=V;V=window.MAPV.make({W:r.width,H:r.height,codes:WC.L.map(x=>x.a),pad:6});if(o&&o.W===r.width){V.k=o.k;V.x=o.x;V.y=o.y}paint()};
  if(ro)ro.disconnect();ro=new ResizeObserver(fit);ro.observe(el);V=null;window.MAPV.control(cv,()=>V,(x,y)=>{const a=V.hit(x,y);sel=a;paint();if(a&&tap)tap(a)},paint);return {paint,show:a=>{sel=a;if(a&&V)V.focus(a,4);paint()}}}
let box=null;
const ensure=()=>window.MAPV?Promise.resolve():GS.loadScript("mapv.js?v=1.5.0");
const changed=()=>{GS.save();if(window.GSX)GSX.mini("cm",union(CM),"set");if(store.pubc){clearTimeout(pubT);pubT=setTimeout(()=>publish().catch(()=>{}),1500)}};
const head=d=>`<div class="cms"><div><b>${union(d)}</b><span>集めた国・地域</span></div><div style="--c:${COL.b}"><b>${cnt(d.b)}</b><span>バーコード</span></div><div style="--c:${COL.t}"><b>${cnt(d.t)}</b><span>行った国</span></div></div>`;
const chips=(o,del)=>Object.keys(o).filter(a=>o[a]&&WC.by.has(a)).sort((x,y)=>o[y]-o[x]).map(a=>`<span class="cmc" data-a="${a}"><img src="${flagURL(a)}" alt="">${escH(WC.by.get(a).ja)}${del?'<button aria-label="消す">×</button>':""}</span>`).join("")||'<p class="hnone">まだありません</p>';

function open(){GS.toHome("cmap");$("cmT").textContent="収集地図";$("cmBody").innerHTML='<p class="hnone">読み込み中…</p>';
  ensure().then(()=>{if(!$("cmap").hidden)draw()},()=>{$("cmBody").innerHTML='<p class="hnone">読み込めませんでした。通信を確かめてください。</p>'})}
function draw(){
  $("cmBody").innerHTML=`<div id="cmS">${head(CM)}</div><div class="cmm" id="cmM"></div><p class="cml"><i style="background:${COL.b}"></i>バーコード<i style="background:${COL.t}"></i>行った国<i style="background:${COL.x}"></i>両方</p>
    <div class="ocols"><div><div class="seg cmtab"><button data-t="b">バーコード</button><button data-t="t">行った国</button></div><div id="cmI"></div></div>
    <div><h3 class="oh">集めた国</h3><div id="cmL" class="cmcl"></div><h3 class="oh">みんなに見せる</h3><div id="cmP"></div></div></div>`;
  box=mapBox($("cmM"),CM,()=>"",a=>{if(tab==="t")toggle(a)});
  document.querySelectorAll("#cmBody .cmtab button").forEach(b=>b.onclick=()=>{FX.SFX.tap();tab=b.dataset.t;input()});input();pub()}
const refresh=()=>{$("cmS").innerHTML=head(CM);box.paint();list()};
function list(){const o=CM[tab];$("cmL").innerHTML=chips(o,true);$("cmL").querySelectorAll(".cmc").forEach(s=>{s.querySelector("button").onclick=()=>{delete o[s.dataset.a];FX.SFX.tap();changed();refresh();if(tab==="t")grid()};s.querySelector("img").onclick=()=>box.show(s.dataset.a)})}
function add(k,a){const nw=!CM[k][a];CM[k][a]=CM[k][a]||Date.now();changed();refresh();box.show(a);if(nw){SND.ok();GS.confetti&&union(CM)%10===0&&GS.confetti(true)}return nw}
function toggle(a){if(CM.t[a]){delete CM.t[a];SND.turn();changed();refresh()}else add("t",a);grid()}
function grid(){const el=$("cmG");if(!el)return;const q=($("cmQ").value||"").trim();el.innerHTML=WC.L.filter(c=>!q||c.ja.includes(q)).sort((a,b)=>a.ja.localeCompare(b.ja,"ja")).map(c=>`<button data-a="${c.a}" class="${CM.t[c.a]?"on":""}"><img src="${flagURL(c.a)}" alt="" loading="lazy">${escH(c.ja)}</button>`).join("");el.querySelectorAll("button").forEach(b=>b.onclick=()=>toggle(b.dataset.a))}
function input(){document.querySelectorAll("#cmBody .cmtab button").forEach(b=>b.classList.toggle("on",b.dataset.t===tab));
  if(tab==="b"){$("cmI").innerHTML=`<p class="setn">お菓子や文房具などの、バーコードの下の数字を入れてください。</p><div class="mgj"><input id="cmN" inputmode="numeric" maxlength="16" placeholder="4901234567894" aria-label="バーコードの数字"><button class="sub2" id="cmGo">調べる</button></div><div id="cmR" class="cmr"></div><p class="setn">バーコードでわかるのは「登録国」＝番号を取った会社がある国です。<b>作った国とはちがうことがあります。</b></p>`;
    const go=()=>{const r=read($("cmN").value);if(r.e){SND.ng();$("cmR").innerHTML=`<p>${r.e}</p>`;return}const nw=add("b",r.a),n=WC.by.get(r.a).ja;$("cmR").innerHTML=`<div class="cmh"><img src="${flagURL(r.a)}" alt=""><div><span>登録国</span><b>${escH(n)}</b><small>${SUB[r.a]||""}${nw?"　新しく集めました！":"　もう集めています"}</small></div></div>`;$("cmN").value=""};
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
