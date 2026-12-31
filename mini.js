// 息抜きモードの土台：メニュー・部屋・対戦相手との同期・画面
// しくみ：全員（最大4人）が同じ seed（乱数のもと）を持ち、おたがいの「手」だけを送る。動きはそれぞれの画面で計算する
// CPUの手と、途中で抜けた人の代わりの手は、ホストの画面で決めて送る
(function(){
const GS=window.GS,D=window.MINI_D,$=id=>document.getElementById(id),{store,byA,escH,flagURL,FX}=GS;
const GAMES={};                      // 各ゲームが MINI.add で登録する
const ORDER=["mj","geo","koma","toss","card","tower","puzzle","merge"]; // 世界一周（tour）はメニューの別のボタンから開く
store.mg=store.mg||{};

// ---------- 端末がちがっても同じ結果になる計算 ----------
// Math.sin などはブラウザで最後の桁がちがうことがあるので、自分で計算する
const PI=3.141592653589793;
function dsin(x){x=x-Math.floor(x/(2*PI)+.5)*2*PI;if(x>PI/2)x=PI-x;else if(x<-PI/2)x=-PI-x;const y=x*x;return x*(1-y/6*(1-y/20*(1-y/42*(1-y/72*(1-y/110)))))}
const dcos=x=>dsin(x+PI/2);
function rng(a){a=(a^0x9E3779B9)|0;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
function shuffle(arr,r){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
const POOL=Object.keys(D).filter(a=>byA.has(a)).sort(),SHAPES=POOL.filter(a=>D[a].o);
const nm=a=>(GS.WB.get(a)||byA.get(a)).ja;
const weight=a=>Math.max(1,Math.min(10,Math.round((1+9*(Math.log10(D[a].a)-2.6)/4.6)*2)/2)); // 面積 → 重さ 1〜10
const round=a=>Math.max(1,Math.min(10,Math.round(D[a].c*12)));                               // 丸さ 1〜10
const long=a=>Math.max(1,Math.min(10,Math.round((D[a].r-60)/14)+1));                         // 細長さ 1〜10
// 日本語以外は、その言語の短い数字の書き方（例：3.1M・3,1 mi）
const I1=window.I18N&&I18N.lang!=="ja"?new Intl.NumberFormat(I18N.loc,{notation:"compact",maximumFractionDigits:1}):null;
const fmtA=n=>I1?I1.format(n)+" km²":n>=1e4?(n/1e4>=100?Math.round(n/1e4).toLocaleString():(n/1e4).toFixed(1))+"万km²":n.toLocaleString()+"km²";
const fmtP=n=>I1?I1.format(n):n>=1e8?(n/1e8).toFixed(1)+"億人":n>=1e4?Math.round(n/1e4).toLocaleString()+"万人":n.toLocaleString()+"人";

// ---------- 国の形の絵（国旗入りのステッカー） ----------
const spr=new Map();
function ring(c,pts,k,ox,oy){c.moveTo(ox+pts[0]*k,oy+pts[1]*k);for(let i=2;i<pts.length;i+=2)c.lineTo(ox+pts[i]*k,oy+pts[i+1]*k);c.closePath()}
// 100 = √面積。返すもの：{cv, k（絵の倍率）, o（中心の位置）}
function sprite(a){
  let s=spr.get(a);if(s)return s;
  const d=D[a],k=1.5,pad=16,R=Math.ceil(d.r*k)+pad,cv=document.createElement("canvas");cv.width=cv.height=R*2;s={cv,k,o:R,ok:false};spr.set(a,s);
  const paint=im=>{const c=cv.getContext("2d");c.clearRect(0,0,R*2,R*2);c.lineJoin="round";const P=()=>{c.beginPath();ring(c,d.s,k,R,R)};
    c.lineWidth=17;c.strokeStyle="#0f1a2c";P();c.stroke();c.lineWidth=10;c.strokeStyle="#fff";P();c.stroke();
    c.save();P();c.clip();
    if(im){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<d.s.length;i+=2){x0=Math.min(x0,d.s[i]);x1=Math.max(x1,d.s[i]);y0=Math.min(y0,d.s[i+1]);y1=Math.max(y1,d.s[i+1])}
      const w=(x1-x0)*k,h=(y1-y0)*k,f=Math.max(w/4,h/3),iw=4*f,ih=3*f;c.drawImage(im,R+(x0+x1)/2*k-iw/2,R+(y0+y1)/2*k-ih/2,iw,ih)}
    else{c.fillStyle="#2fa894";c.fillRect(0,0,R*2,R*2)}
    c.restore();c.lineWidth=2.5;c.strokeStyle="rgba(15,26,44,.75)";P();c.stroke()};
  paint(null);const im=new Image();im.onload=()=>{try{im.width||(im.width=640,im.height=480);paint(im);s.ok=true;spr.url&&spr.url.delete(a)}catch(e){}};im.src=flagURL(a);
  return s;
}
// size＝√面積が画面で何pxになるか
function drawC(c,a,x,y,size,rot,al){const s=sprite(a),z=size/100/s.k;c.save();if(al!=null)c.globalAlpha=al;c.translate(x,y);c.rotate(rot||0);c.scale(z,z);c.drawImage(s.cv,-s.o,-s.o);c.restore()}
// ボタンなどに入れる小さい絵
function thumb(a,px){const s=sprite(a),cv=document.createElement("canvas"),q=px*2;cv.width=cv.height=q;cv.className="mgth";cv.style.width=cv.style.height=px+"px";const go=()=>{const c=cv.getContext("2d");c.clearRect(0,0,q,q);c.drawImage(s.cv,0,0,s.cv.width,s.cv.height,0,0,q,q)};go();if(!s.ok){let n=0;const t=setInterval(()=>{if(s.ok||++n>40){clearInterval(t);go()}},80)}return cv}
const bars=(l,v)=>`<span class="mgb"><i>${l}</i><u><s style="width:${v*10}%"></s></u></span>`;

// ---------- 試合 ----------
const STOP={};let M=null,ROOM=null;addEventListener("unhandledrejection",e=>{if(e.reason===STOP)e.preventDefault()}); // ゲームを途中でやめたときの合図は、エラーにしない

const chk=m=>{if(M!==m||!m.on)throw STOP};
const wait=(m,ms)=>new Promise((ok,ng)=>setTimeout(()=>{try{chk(m);ok()}catch(e){ng(e)}},ms));
const isBot=(m,i)=>!!(m.ps[i].cpu||m.ps[i].gone);
// 自分の手を出す
function put(m,n,v){chk(m);const s=JSON.stringify(v);(m.mv[n]=m.mv[n]||[])[m.me]=s;if(m.rt)m.rt.ref.child(`mv/${n}/${m.rt.uid}`).set(s).catch(()=>{});wake(m)}
// i番目の人の手を待つ。CPUと、抜けた人の分は cpu() で決める（オンラインではホストが決めて送る）
function get(m,n,i,cpu){chk(m);const row=m.mv[n]=m.mv[n]||[];
  const bot=()=>{if(row[i]==null&&cpu&&(!m.rt||m.rt.host)&&isBot(m,i)){const s=row[i]=JSON.stringify(cpu());if(m.rt)m.rt.ref.child(`mv/${n}/${m.ps[i].id}`).set(s).catch(()=>{})}};
  bot();if(row[i]!=null)return Promise.resolve(JSON.parse(row[i]));
  return new Promise((ok,ng)=>{const t0=Date.now(),w={f:()=>{if(M!==m||!m.on){m.w.delete(w);return ng(STOP)}try{bot()}catch(e){m.w.delete(w);return ng(e)}if(row[i]!=null){m.w.delete(w);try{ok(JSON.parse(row[i]))}catch(e){ng(STOP)}}
    else if(m.dead)gone(m);else if(Date.now()-t0>75000)drop1(m,i)}};m.w.add(w);const iv=setInterval(()=>m.w.has(w)?w.f():clearInterval(iv),1000);w.f()})}
// 自分の手を出して、全員の手がそろうのを待つ
async function all(m,n,mine,cpu){put(m,n,mine);const r=await Promise.all(m.ps.map((p,i)=>i===m.me?mine:get(m,n,i,()=>cpu(i))));chk(m);return r}
const wake=m=>{for(const w of [...m.w])w.f()};
// 相手がいなくなった。もう手がそろっているなら最後まで見せて、次の手が必要になったら終わる
function gone(m,tx){if(M!==m||!m.on)return;m.dead=true;m.deadT=tx||m.deadT||"相手がいなくなりました";if(m.w.size)finish(m,{win:tx?0:1,lines:[m.deadT],cut:true})}
// i番目の人が抜けた。2人だけなら終わり。3人以上なら、CPUが代わりに続ける
function drop1(m,i){const p=m.ps[i];if(M!==m||!m.on||p.gone||p.cpu)return;p.gone=true;
  if(m.ps.filter(q=>!q.cpu).length<=2&&m.ps.length===2)return gone(m);
  if(ROOM&&ROOM.room&&ROOM.room.host===p.id)return gone(m,"ホストがいなくなったので、ここで終わりました");
  if(m.rt&&m.rt.host)m.rt.ref.child("players/"+p.id).remove().catch(()=>{});
  if(window.GSX)GSX.toast(`${p.name}が抜けました。CPUが代わりに続けます`,"🤖");wake(m)}
// 制限時間つきで、自分の操作を待つ。start(決める関数) → 時間切れなら auto()
function ask(m,sec,start,auto){chk(m);return new Promise((ok,ng)=>{let done=false;const t0=Date.now();const end=v=>{if(done)return;done=true;clearInterval(t);$("mgT").style.width="0";m.ask=null;ok(v)};
  const t=setInterval(()=>{if(M!==m||!m.on){clearInterval(t);done=true;return ng(STOP)}const r=1-(Date.now()-t0)/sec/1000;$("mgT").style.width=Math.max(0,r*100)+"%";$("mgT").classList.toggle("hurry",r*sec<5);if(r<=0)end(auto())},100);m.ask=end;start(end)})}
const msg=(t,sub)=>{$("mgMsg").innerHTML=`<b>${t}</b>${sub?`<span>${sub}</span>`:""}`};
const ctl=h=>{$("mgCtl").innerHTML=h||"";return $("mgCtl")};
const label=(m,i)=>i===m.me?"あなた":m.ps[i].name;
const score=(m,a)=>{m.sc=a.slice();$("mgSc").dataset.n=a.length;$("mgSc").innerHTML=a.map((v,i)=>`<div class="mgp${i===m.me?" me":""}${m.ps[i].gone?" gone":""}" data-i="${i}"><i class="lic">${window.LOOK.ic(m.ps[i].ic||"🌏")}</i><span>${i===m.me?"あなた":window.LOOK.nm(m.ps[i].name,m.ps[i].bn)}</span><b>${v}</b></div>`).join("")};
// 勝ち負けを決めるポイント（風・地形など）を、大きな枠で出す
const fact=l=>{$("mgFx").innerHTML=(l||[]).filter(Boolean).map(([i,t,d,c])=>`<div class="mgfa ${c||""}"><i>${i}</i><b>${t}</b>${d?`<span>${d}</span>`:""}</div>`).join("")};
const SND=FX.SND,sfx=k=>{try{(SND[k]||FX.SFX[k])()}catch(e){}};
// 順位：点の多い順。同じ点は同じ順位
const places=pt=>pt.map(v=>1+pt.filter(x=>x>v).length);

function begin(o){ // o={g,seed,ps,me,rt}
  const G=GAMES[o.g];if(M)M.on=false;const m=M=Object.assign({on:true,mv:{},w:new Set(),t0:performance.now()},o);API.on=true;
  GS.toHome("mgp");document.body.classList.add("mgame");$("mgEnd").hidden=true;$("mgp").dataset.g=o.g;$("mgp").classList.toggle("solo",!!G.solo);$("ttl").textContent=G.nm;
  ctl("");msg("");fact();if(G.solo)$("mgSc").innerHTML="";else score(m,m.ps.map(()=>0));FX.bgm(true,o.g);
  const cv=$("mgCv"),c=cv.getContext("2d");let W=0,H=0;
  const fit=()=>{const r=$("mgSt").getBoundingClientRect(),q=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=Math.max(1,W*q);cv.height=Math.max(1,H*q);cv.style.width=W+"px";cv.style.height=H+"px";c.setTransform(q,0,0,q,0,0);m.fit&&m.fit(W,H)};fit();
  const ro=new ResizeObserver(fit);ro.observe($("mgSt"));cv.hidden=!!G.dom;$("mgDom").hidden=!G.dom;$("mgDom").innerHTML="";cv.onpointerdown=cv.onpointermove=cv.onpointerup=cv.onpointercancel=cv.onwheel=null;
  let last=performance.now();const loop=t=>{if(M!==m){ro.disconnect();return}const dt=Math.min(.05,(t-last)/1000);last=t;if(!G.dom&&m.draw&&W>1){c.save();c.clearRect(0,0,W,H);try{m.draw(c,W,H,t/1000,dt)}catch(e){console.error(e);m.draw=null}c.restore()}requestAnimationFrame(loop)};requestAnimationFrame(loop);
  m.cv=cv;m.size=()=>[W,H];
  const it=!G.solo&&window.VS?VS.show(m.ps.map((p,i)=>Object.assign({},p,{me:i===m.me,name:i===m.me?store.name||"あなた":p.name})),false):0;
  wait(m,it).then(()=>G.play(m)).then(r=>finish(m,r)).catch(e=>{if(e===STOP)return;console.error(e);if(M===m&&m.on)finish(m,{win:0,lines:["うまく動かなかったので、引き分けにしました"],cut:true})});
}
// r={win:1 勝ち・-1 負け・0 引き分け, rank:順位, lines, 1人用は title, card}
function finish(m,r){
  if(M!==m||!m.on)return;m.on=false;API.on=false;wake(m);m.ask=null;FX.bgm(false);ctl("");$("mgT").style.width="0";
  const G=GAMES[m.g],win=r.win,many=m.ps.length>2&&r.rank&&!r.cut,title=r.title||(many?`${r.rank}位${r.rank===1?"！":""}`:win>0?"勝利！":win<0?"負け…":"引き分け");
  if(G.solo)GS.addHist(G.nm,title,false);
  else{const q=store.mg[m.g]=store.mg[m.g]||{w:0,l:0,d:0};q[win>0?"w":win<0?"l":"d"]++;GS.save();GS.addHist(G.nm,many?r.rank+"位":win>0?"勝ち":win<0?"負け":"引き分け",win>0);$("mgEr").textContent=`${G.nm}の成績：${q.w}勝${q.l}敗${q.d?q.d+"分け":""}`}
  if(G.solo)$("mgEr").textContent=r.foot||"";
  if(window.STAT&&(!m.rt||m.rt.host))STAT.bump("mg");
  if(win>0){SND.win();FX.big(G.solo?r.big||"CLEAR!":"WIN!","win",1500);GS.confetti(true)}else if(win<0){SND.lose();if(!G.solo)FX.big(many?title:"LOSE","lose",1300)}else if(!r.cut&&!G.solo)FX.big("DRAW","lose",1300);
  $("mgEt").textContent=title;$("mgEl").innerHTML=(r.lines||[]).map(x=>`<p>${x}</p>`).join("");
  setTimeout(()=>{if(M===m)$("mgEnd").hidden=false},r.cut?200:900);
  $("mgAgain").onclick=()=>{FX.SFX.tap();if(G.solo)return begin({g:m.g,seed:Math.random()*1e9|0,ps:m.ps,me:0,opt:m.opt});if(m.rt&&ROOM)return lobby(ROOM.code,true);if(m.rt)return open("部屋がなくなりました");cpu(m.g)};
  $("mgBack").onclick=()=>{FX.SFX.tap();open("",m.g)};
  $("mgRk").hidden=!r.rk;$("mgRk").onclick=()=>{FX.SFX.tap();GS.showRank(r.rk)};
  $("mgCard").onclick=()=>{FX.SFX.tap();const t=document.createElement("div"),l=r.lines||[];t.innerHTML=l[l.length-1]||"";CARD.open(Object.assign({title:G.nm,big:title,sub:t.textContent.slice(0,40),rows:[]},r.card||{}))};
  if(m.rt&&ROOM)ROOM.played=m.seed;
}
function stop(){if(M){const m=M;m.on=false;wake(m);M=null}API.on=false;document.body.classList.remove("mgame");if(window.VS)VS.hide();FX.bgm(false)}
function quit(){stop();leave()}
const CPUP=[{name:"CPU・ハル",ic:"@0423220",bn:"b02",tt:"地図好きコンピューター",cpu:true},{name:"CPU・ソラ",ic:"@1210101",bn:"b12",tt:"見習いコンピューター",cpu:true},{name:"CPU・ゲン",ic:"@245b627",bn:"b03",tt:"本気のコンピューター",cpu:true}];
const meP=()=>{const l=window.GSX?GSX.look():{};return {name:store.name||"あなた",ic:store.icon||"🌏",bn:store.bn||"",tt:l.tt||"",lv:l.lv||0}};
const seats=k=>GAMES[k].four?3:Math.max(1,Math.min(3,store.mgN||1)); // CPUの人数
const mdOf=g=>GAMES[g].md&&store.mgMd===1?1:0; // 遊び方の切りかえ（ジオ・コンボの「国旗だけ」など）
const mdH=(G,v,ok)=>G&&G.md?`<div class="mnn mnmd"><span>${G.md.t}</span><div class="seg">${G.md.o.map((t,i)=>`<button data-d="${i}" class="${i===v?"on":""}"${ok||i===v?"":" disabled"}>${t}</button>`).join("")}</div></div><p class="setn mnmt">${G.md.d[v]}</p>`:"";
const cpu=g=>begin({g,seed:Math.random()*1e9|0,ps:[meP(),...CPUP.slice(0,seats(g))],me:0,opt:{md:mdOf(g)}});
const solo=(g,opt)=>begin({g,seed:Math.random()*1e9|0,ps:[meP()],me:0,opt});

// ---------- メニュー ----------
let cur=store.mgLast&&ORDER.includes(store.mgLast)?store.mgLast:ORDER[0];
function open(note,g){
  stop();leave();GS.toHome("mini");if(g&&GAMES[g]&&g!=="tour")cur=g;const tour=g==="tour";document.querySelector("#mini h1").textContent=tour?"世界一周タイムアタック":"息抜き";
  const draw=()=>{const k=tour?"tour":cur,G=GAMES[k];
    $("mnBody").innerHTML=`${tour?"":`<div class="mgg">${ORDER.map(k=>`<button class="mgc${k===cur?" on":""}" data-g="${k}"><i>${GAMES[k].art}</i><b>${GAMES[k].nm}</b><span>${GAMES[k].ds}</span></button>`).join("")}</div>`}
    <div class="ocols"><div><h3 class="oh">${tour?"ルール":G.nm+"のルール"}</h3><ul class="mgr">${G.rule.map(x=>`<li>${x}</li>`).join("")}</ul>${G.more||""}</div>
    <div id="mnR">${G.solo?"":`${mdH(G,mdOf(k),true)}<button class="start" id="mnCpu">CPUと遊ぶ</button>${G.four?"":`<div class="mnn"><span>CPUの人数</span><div class="seg">${[1,2,3].map(n=>`<button data-n="${n}" class="${n===seats(k)?"on":""}">${n}人</button>`).join("")}</div></div>`}
    <h3 class="oh">フレンドと遊ぶ（最大4人）</h3>${GS.nickHTML()}<button class="start alt" id="mnMake">部屋を作る</button>
    <div class="mgj"><input id="mnCode" maxlength="5" placeholder="合言葉" autocapitalize="characters" aria-label="合言葉"><button class="sub2" id="mnJoin">入る</button></div><p class="note" id="mnMsg">${escH(note||"")}</p>`}</div></div>
    ${tour||["puzzle","merge","geo"].includes(k)?"":`<p class="mgsrc">面積と人口：世界銀行（World Development Indicators、2026年11月版。人口は2025年、面積は2024年の陸の面積）。台湾は台湾の内政部（2023年）、グリーンランドは氷の部分もふくむ。地図の形：Natural Earth</p>`}`;
    document.querySelectorAll("#mnBody .mgc").forEach(b=>b.onclick=()=>{FX.SFX.tap();cur=store.mgLast=b.dataset.g;GS.save();draw()});
    if(G.solo)return G.menu($("mnR"),o=>{FX.SFX.tap();solo(k,o)});
    document.querySelectorAll("#mnBody .mnmd button").forEach(b=>b.onclick=()=>{FX.SFX.tap();store.mgMd=+b.dataset.d;GS.save();if($("nick"))GS.takeNick();draw()});
    document.querySelectorAll("#mnBody .mnn:not(.mnmd) button").forEach(b=>b.onclick=()=>{FX.SFX.tap();store.mgN=+b.dataset.n;GS.save();document.querySelectorAll("#mnBody .mnn:not(.mnmd) button").forEach(x=>x.classList.toggle("on",x===b))});
    $("mnCpu").onclick=()=>{GS.takeNick();cpu(cur)};
    $("mnMake").onclick=make;$("mnJoin").onclick=()=>{const c=$("mnCode").value.trim().toUpperCase();if(c.length!==5){$("mnMsg").textContent="合言葉は5文字です";return}join(c)}};
  draw();note="";
}

// ---------- フレンドの部屋（Firebase の mg/合言葉） ----------
const pD=()=>{const l=window.GSX?GSX.look():{};return {name:(store.name||"ななし").slice(0,10),ic:store.icon||"🌏",bn:store.bn||"",tt:String(l.tt||"").slice(0,14),lv:l.lv||0,j:GS.TS()}};
async function make(){GS.takeNick();$("mnMsg").textContent="部屋を作っています…";
  try{const {db,uid}=await GS.fb();let code;for(let i=0;i<5;i++){code=GS.newCode();if(!(await db.ref("mg/"+code).once("value")).exists())break}
    await db.ref("mg/"+code).set({host:uid,g:GAMES[cur].solo?"koma":cur,md:mdOf(cur),seed:GS.newSeed(),state:"lobby",created:GS.TS(),players:{[uid]:pD()}});lobby(code)}catch(e){open(GS.fbErr(e))}}
async function join(code){if(!store.name)GS.takeNick();else if($("nick"))GS.takeNick();GS.toHome("mini");document.querySelector("#mini h1").textContent="息抜き";$("mnBody").innerHTML='<p class="hnone">部屋に入っています…</p>';
  try{const {db,uid}=await GS.fb();const s=await db.ref("mg/"+code).once("value");if(!s.exists())return open("その合言葉の部屋は見つかりませんでした");
    const r=s.val(),ps=r.players||{};if(r.state!=="lobby"&&!ps[uid])return open("その部屋の対戦は、もう始まっています");if(!ps[uid]&&Object.keys(ps).length>=4)return open("その部屋は満員です（4人まで）");
    await db.ref(`mg/${code}/players/${uid}`).set(pD());lobby(code)}catch(e){open(GS.fbErr(e))}}
function leave(){const L=ROOM;if(!L)return;ROOM=null;clearInterval(L.t);L.ref.off();L.conn.off("value",L.onConn);const me=L.ref.child("players/"+L.uid);me.onDisconnect().cancel();(L.room&&L.room.host===L.uid?L.ref:me).remove().catch(()=>{});GS.netFree("mini");try{history.replaceState(history.state,"",location.pathname)}catch(e){}}
async function lobby(code,back){
  stop();GS.toHome("mini");$("mnBody").innerHTML='<p class="hnone">読み込み中…</p>';
  if(back&&ROOM&&ROOM.code===code){const L=ROOM;L.view=true;L.last=Date.now();
    // もう一回：ホストが部屋をもとにもどす。ゲストは、もどるのを待つ
    if(L.uid===L.room.host&&L.room.seed===L.played)await L.ref.update({state:"lobby",seed:GS.newSeed(),mv:null,order:null}).catch(()=>{});
    return paint(L)}
  let x;try{x=await GS.fb()}catch(e){return open(GS.fbErr(e))}const {db,uid}=x;GS.netHold("mini");
  const ref=db.ref("mg/"+code),me=ref.child("players/"+uid),L=ROOM={code,ref,uid,room:null,view:true,played:null,last:Date.now(),conn:db.ref(".info/connected"),miss:{},ok:true,offT:0};
  L.onConn=s=>{if(ROOM!==L)return;L.ok=!!s.val();L.offT=0;if(s.val())me.onDisconnect().remove()};L.conn.on("value",L.onConn);
  try{history.replaceState(history.state,"",store.strm?location.pathname:"#g-"+code)}catch(e){}
  ref.on("value",s=>{if(ROOM!==L)return;const r=s.val();
    if(!r||!r.host){ROOM=null;clearInterval(L.t);ref.off();L.conn.off("value",L.onConn);me.onDisconnect().cancel();GS.netFree("mini");if(M&&M.rt&&M.on)return M.ps.length===2?gone(M):gone(M,"ホストがいなくなったので、ここで終わりました");if(!M)open("部屋がなくなりました");return}
    L.room=r;const ps=r.players||{};
    if(!ps[uid])me.set(pD()).catch(()=>{}); // 通信が切れて消えていたら、入り直す
    if(M&&M.rt&&r.seed===M.seed){const m=M;for(const n of Object.keys(r.mv||{})){const row=m.mv[n]=m.mv[n]||[];m.ps.forEach((p,i)=>{const v=r.mv[n]&&r.mv[n][p.id];if(v==null)return;if(i!==m.me){if(row[i]==null)row[i]=v}
        else if(row[i]!==v&&(row[i]!=null||m.wasOff)&&m.on){m.dead=true;finish(m,{win:0,lines:["通信が切れているあいだに、CPUが代わりました"],cut:true})}})}wake(m)}
    if(!L.view)return;
    if(r.state==="play"&&r.order&&r.seed!==L.played){const od=Object.values(r.order),i=od.indexOf(uid);if(i<0)return;L.view=false;L.miss={};
      return begin({g:r.g,seed:r.seed,me:i,opt:{md:r.md===1?1:0},ps:od.map((u,j)=>{const c=/^cpu([1-3])$/.exec(u);if(c)return Object.assign({id:u},CPUP[c[1]-1]);const p=Object.assign({id:u},ps[u]||{name:"？"});if(u!==uid)p.name=GS.who(p.name,j);return p}),rt:{ref,uid,host:r.host===uid}})}
    if(r.state==="lobby"&&ps[uid]&&ps[uid].rdy!==r.seed)me.child("rdy").set(r.seed).catch(()=>{});
    paint(L)});
  L.t=setInterval(()=>{if(ROOM!==L)return;if(M&&M.on&&M.rt){const m=M,ps=L.room&&L.room.players||{};if(!L.ok){L.offT++;if(L.offT>=9){m.wasOff=true;if(m.ps.length>2)finish(m,{win:0,lines:["通信が切れたので、ここで終わりました"],cut:true})}return}
      m.ps.forEach((p,i)=>{if(i===m.me||isBot(m,i))return;L.miss[i]=ps[p.id]?0:(L.miss[i]||0)+1;if(L.miss[i]>=10)drop1(m,i)});return} // 10秒もどらなければ、抜けたことにする
    if(Date.now()-L.last>600000)open("10分操作がなかったので、部屋から出ました")},1000);
}
function paint(L){if(ROOM!==L||!L.room)return;const r=L.room,host=r.host===L.uid,G=GAMES[r.g],ids=Object.keys(r.players||{}).sort((a,b)=>(a===r.host?-1:b===r.host?1:0)).slice(0,4),max=4-ids.length,nc=G&&G.four?max:Math.min(max,r.cpu||0),
    tot=ids.length+nc,rd=r.state==="lobby"&&tot>=2&&ids.every(u=>r.players[u].rdy===r.seed);
  const wt=r.state!=="lobby"?"みんなの準備を待っています…":tot<2?"合言葉か招待リンクを、相手に送ってください":rd?(host?"":"ホストのスタートを待っています…"):"みんなが結果を見おわるのを待っています…";
  const row=(p,x)=>`<div class="bl"><b><i class="lic">${window.LOOK.ic(p.ic||"🌏")}</i>${window.LOOK.nm(p.name,p.bn)}${x||""}</b><span>${p.r||""}</span></div>`;
  $("mnBody").innerHTML=`<div class="ocols"><div><div class="mgcl">合言葉</div>${GS.codeH(L.code)}<div class="share"><button id="mnLink">招待リンクをコピー</button></div>
    <div class="blist">${ids.map((u,j)=>row(Object.assign({},r.players[u],{name:u===L.uid?GS.shN(r.players[u].name):GS.who(r.players[u].name,j),r:u===r.host?"ホスト":""}),u===L.uid?"（あなた）":"")).join("")}${CPUP.slice(0,nc).map(p=>row(p)).join("")}</div>
    ${G&&G.four?'<p class="setn">4人で遊ぶゲームです。足りない分はCPUが入ります。</p>':host?`<div class="mnn"><span>CPUを入れる</span><div class="seg">${[0,1,2,3].slice(0,max+1).map(n=>`<button data-n="${n}" class="${n===nc?"on":""}">${n?n+"人":"なし"}</button>`).join("")}</div></div>`:""}</div>
    <div><h3 class="oh">ゲーム</h3><div class="seg mgseg">${ORDER.filter(k=>!GAMES[k].solo).map(k=>`<button data-g="${k}" class="${k===r.g?"on":""}"${host||k===r.g?"":" disabled"}>${GAMES[k].nm}</button>`).join("")}</div><ul class="mgr">${G?G.rule.map(x=>`<li>${x}</li>`).join(""):""}</ul>${mdH(G,r.md===1?1:0,host)}
    ${host?`<button class="start" id="mnGo"${rd?"":" disabled"}>スタート（${tot}人）</button>`:""}<p class="note" style="text-align:center">${wt}</p><button class="sub2" id="mnLeave">部屋を出る</button></div></div>`;
  $("mnLeave").onclick=()=>{FX.SFX.tap();open()};
  const link=location.origin+location.pathname+"#g-"+L.code;$("mnLink").onclick=()=>{L.last=Date.now();Promise.resolve().then(()=>navigator.clipboard.writeText(`GEO STUDYの「${G.nm}」で勝負！ 合言葉：${L.code}\n${link}`)).then(()=>{$("mnLink").textContent="コピーしました"},()=>{$("mnLink").textContent=store.strm?"コピーできませんでした":link})};
  if(host){document.querySelectorAll("#mnBody .mgseg button").forEach(b=>b.onclick=()=>{L.last=Date.now();FX.SFX.tap();L.ref.child("g").set(b.dataset.g).catch(()=>{})});
    document.querySelectorAll("#mnBody .mnmd button").forEach(b=>b.onclick=()=>{L.last=Date.now();FX.SFX.tap();L.ref.child("md").set(+b.dataset.d).catch(()=>{})});
    document.querySelectorAll("#mnBody .mnn:not(.mnmd) button").forEach(b=>b.onclick=()=>{L.last=Date.now();FX.SFX.tap();L.ref.child("cpu").set(+b.dataset.n).catch(()=>{})});
    $("mnGo").onclick=()=>{L.last=Date.now();$("mnGo").disabled=true;L.ref.update({state:"play",order:ids.slice().sort().concat(CPUP.slice(0,nc).map((_,i)=>"cpu"+(i+1)))}).catch(()=>{})}}
}
addEventListener("pagehide",()=>{if(ROOM&&ROOM.room&&ROOM.room.host===ROOM.uid&&!(M&&M.on))ROOM.ref.remove().catch(()=>{})});

const API=window.MINI={on:false,open,join,quit,add:(k,g)=>{GAMES[k]=g},begin,solo,
  // toHome でほかの画面に移ったとき、後かたづけをする
  left:p=>{if(p!=="mgp"&&(M||document.body.classList.contains("mgame")))stop();if(p!=="mgp"&&p!=="mini")leave()},
  get M(){return M},get room(){return ROOM},GAMES,
  lib:{D,PI,dsin,dcos,rng,shuffle,POOL,SHAPES,nm,weight,round,long,fmtA,fmtP,drawC,sprite,thumb,bars,wait,put,get,all,ask,msg,ctl,score,fact,label,places,sfx,SND,chk,isBot,wake,$,escH,flagURL,FX}};
})();
