// 息抜きモードの土台：メニュー・部屋・対戦相手との同期・画面
// しくみ：2人とも同じ seed（乱数のもと）を持ち、おたがいの「手」だけを送る。動きはそれぞれの画面で計算する
(function(){
const GS=window.GS,D=window.MINI_D,$=id=>document.getElementById(id),{store,byA,escH,flagURL,FX}=GS;
const GAMES={};                      // 各ゲームが MINI.add で登録する
const ORDER=["koma","toss","tower","card"];
store.mg=store.mg||{};

// ---------- 端末がちがっても同じ結果になる計算 ----------
// Math.sin などはブラウザで最後の桁がちがうことがあるので、自分で計算する
const PI=3.141592653589793;
function dsin(x){x=x-Math.floor(x/(2*PI)+.5)*2*PI;if(x>PI/2)x=PI-x;else if(x<-PI/2)x=-PI-x;const y=x*x;return x*(1-y/6*(1-y/20*(1-y/42*(1-y/72*(1-y/110)))))}
const dcos=x=>dsin(x+PI/2);
function rng(a){a=(a^0x9E3779B9)|0;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
function shuffle(arr,r){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
const POOL=Object.keys(D).filter(a=>byA.has(a)).sort(),SHAPES=POOL.filter(a=>D[a].o);
const nm=a=>byA.get(a).ja;
const weight=a=>Math.max(1,Math.min(10,Math.round((1+9*(Math.log10(D[a].a)-2.6)/4.6)*2)/2)); // 面積 → 重さ 1〜10
const round=a=>Math.max(1,Math.min(10,Math.round(D[a].c*12)));                               // 丸さ 1〜10
const long=a=>Math.max(1,Math.min(10,Math.round((D[a].r-60)/14)+1));                         // 細長さ 1〜10
const fmtA=n=>n>=1e4?(n/1e4>=100?Math.round(n/1e4).toLocaleString():(n/1e4).toFixed(1))+"万km²":n.toLocaleString()+"km²";
const fmtP=n=>n>=1e8?(n/1e8).toFixed(1)+"億人":n>=1e4?Math.round(n/1e4).toLocaleString()+"万人":n.toLocaleString()+"人";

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
const STOP={};let M=null,ROOM=null;
const chk=m=>{if(M!==m||!m.on)throw STOP};
const wait=(m,ms)=>new Promise((ok,ng)=>setTimeout(()=>{try{chk(m);ok()}catch(e){ng(e)}},ms));
const opp=m=>1-m.me;
// 自分の手を出す
function put(m,n,v){chk(m);const s=JSON.stringify(v);(m.mv[n]=m.mv[n]||[])[m.me]=s;if(m.rt)m.rt.ref.child(`mv/${n}/${m.rt.uid}`).set(s).catch(()=>{});wake(m)}
// 相手の手を待つ。CPU戦なら cpu() の結果。60秒なにも来なければ、相手がいなくなったとみなす
function get(m,n,cpu){chk(m);
  if(!m.rt){if(!(m.mv[n]&&m.mv[n][opp(m)]!=null))(m.mv[n]=m.mv[n]||[])[opp(m)]=JSON.stringify(cpu());return Promise.resolve(JSON.parse(m.mv[n][opp(m)]))}
  return new Promise((ok,ng)=>{const t0=Date.now(),w={f:()=>{if(M!==m||!m.on){m.w.delete(w);return ng(STOP)}const s=m.mv[n]&&m.mv[n][opp(m)];if(s!=null){m.w.delete(w);try{ok(JSON.parse(s))}catch(e){ng(STOP)}}else if(m.dead||Date.now()-t0>60000)gone(m)}};m.w.add(w);const iv=setInterval(()=>m.w.has(w)?w.f():clearInterval(iv),1000);w.f()})}
const wake=m=>{for(const w of [...m.w])w.f()};
// 相手がいなくなった。もう手がそろっているなら最後まで見せて、次の手が必要になったら勝ちにする
function gone(m){if(M!==m||!m.on)return;m.dead=true;if(m.w.size)finish(m,1,["相手がいなくなりました"])}
// 制限時間つきで、自分の操作を待つ。start(決める関数) → 時間切れなら auto()
function ask(m,sec,start,auto){chk(m);return new Promise((ok,ng)=>{let done=false;const t0=Date.now();const end=v=>{if(done)return;done=true;clearInterval(t);$("mgT").style.width="0";m.ask=null;ok(v)};
  const t=setInterval(()=>{if(M!==m||!m.on){clearInterval(t);done=true;return ng(STOP)}const r=1-(Date.now()-t0)/sec/1000;$("mgT").style.width=Math.max(0,r*100)+"%";$("mgT").classList.toggle("hurry",r*sec<5);if(r<=0)end(auto())},100);m.ask=end;start(end)})}
const msg=(t,sub)=>{$("mgMsg").innerHTML=`<b>${t}</b>${sub?`<span>${sub}</span>`:""}`};
const ctl=h=>{$("mgCtl").innerHTML=h||"";return $("mgCtl")};
const score=(m,a,b)=>{m.sc=[a,b];$("mgSc").innerHTML=[0,1].map(i=>`<div class="mgp${i===m.me?" me":""}"><i class="lic">${window.LOOK.ic(m.ps[i].ic||"🌏")}</i><span>${i===m.me?"あなた":window.LOOK.nm(m.ps[i].name,m.ps[i].bn)}</span><b>${m.sc[i]}</b></div>`).join("")};
const sfx=k=>{try{FX.SFX[k]()}catch(e){}};

function begin(o){ // o={g,seed,ps,me,rt}
  const G=GAMES[o.g];const m=M=Object.assign({on:true,mv:{},w:new Set(),t0:performance.now()},o);API.on=true;
  GS.toHome("mgp");document.body.classList.add("mgame");$("mgEnd").hidden=true;$("mgp").dataset.g=o.g;$("ttl").textContent=G.nm;
  ctl("");msg("");score(m,0,0);FX.bgm(true);
  const cv=$("mgCv"),c=cv.getContext("2d");let W=0,H=0;
  const fit=()=>{const r=$("mgSt").getBoundingClientRect(),q=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=Math.max(1,W*q);cv.height=Math.max(1,H*q);cv.style.width=W+"px";cv.style.height=H+"px";c.setTransform(q,0,0,q,0,0)};fit();
  const ro=new ResizeObserver(fit);ro.observe($("mgSt"));cv.hidden=!!G.dom;$("mgDom").hidden=!G.dom;$("mgDom").innerHTML="";
  let last=performance.now();const loop=t=>{if(M!==m){ro.disconnect();return}const dt=Math.min(.05,(t-last)/1000);last=t;if(!G.dom&&m.draw&&W>1){c.save();c.clearRect(0,0,W,H);try{m.draw(c,W,H,t/1000,dt)}catch(e){console.error(e);m.draw=null}c.restore()}requestAnimationFrame(loop)};requestAnimationFrame(loop);
  m.cv=cv;m.size=()=>[W,H];
  G.play(m).then(r=>finish(m,r.win,r.lines)).catch(e=>{if(e===STOP)return;console.error(e);if(M===m&&m.on)finish(m,0,["うまく動かなかったので、引き分けにしました"])});
}
// win：1 勝ち・-1 負け・0 引き分け
function finish(m,win,lines){
  if(M!==m||!m.on)return;m.on=false;API.on=false;wake(m);m.ask=null;FX.bgm(false);ctl("");$("mgT").style.width="0";
  const r=store.mg[m.g]=store.mg[m.g]||{w:0,l:0,d:0};r[win>0?"w":win<0?"l":"d"]++;GS.save();GS.addHist(GAMES[m.g].nm,win>0?"勝ち":win<0?"負け":"引き分け",win>0);
  if(window.STAT&&(!m.rt||m.rt.host))STAT.bump("mg");
  if(win>0){FX.SFX.win();FX.big("WIN!","win",1500);GS.confetti(true)}else if(win<0)FX.big("LOSE","lose",1300);else FX.big("DRAW","lose",1300);
  $("mgEt").textContent=win>0?"勝利！":win<0?"負け…":"引き分け";$("mgEl").innerHTML=(lines||[]).map(x=>`<p>${x}</p>`).join("");$("mgEr").textContent=`${GAMES[m.g].nm}の成績：${r.w}勝${r.l}敗${r.d?r.d+"分け":""}`;
  setTimeout(()=>{if(M===m)$("mgEnd").hidden=false},900);
  $("mgAgain").onclick=()=>{FX.SFX.tap();if(m.rt&&ROOM)return lobby(ROOM.code,true);if(m.rt)return open("部屋がなくなりました");cpu(m.g)};
  $("mgBack").onclick=()=>{FX.SFX.tap();open()};
  if(m.rt&&ROOM)ROOM.played=m.seed;
}
function stop(){if(M){const m=M;m.on=false;wake(m);M=null}API.on=false;document.body.classList.remove("mgame");FX.bgm(false)}
function quit(){stop();leave()}
const CPUP={name:"CPU",ic:"🤖",bn:""},meP=()=>({name:store.name||"あなた",ic:store.icon||"🌏",bn:store.bn||""});
const cpu=g=>begin({g,seed:Math.random()*1e9|0,ps:[meP(),CPUP],me:0});

// ---------- メニュー ----------
let cur=store.mgLast&&ORDER.includes(store.mgLast)?store.mgLast:ORDER[0];
function open(note){
  stop();leave();GS.toHome("mini");
  const draw=()=>{const G=GAMES[cur];
    $("mnBody").innerHTML=`<div class="mgg">${ORDER.map(k=>`<button class="mgc${k===cur?" on":""}" data-g="${k}"><i>${GAMES[k].art}</i><b>${GAMES[k].nm}</b><span>${GAMES[k].ds}</span></button>`).join("")}</div>
    <div class="ocols"><div><h3 class="oh">${G.nm}のルール</h3><ul class="mgr">${G.rule.map(x=>`<li>${x}</li>`).join("")}</ul></div>
    <div><button class="start" id="mnCpu">CPUと遊ぶ</button>
    <h3 class="oh">フレンドと遊ぶ（1対1）</h3>${GS.nickHTML()}<button class="start alt" id="mnMake">部屋を作る</button>
    <div class="mgj"><input id="mnCode" maxlength="5" placeholder="合言葉" autocapitalize="characters" aria-label="合言葉"><button class="sub2" id="mnJoin">入る</button></div><p class="note" id="mnMsg">${escH(note||"")}</p></div></div>
    <p class="mgsrc">面積と人口：世界銀行（World Development Indicators、2026年11月版。人口は2025年、面積は2024年の陸の面積）。台湾は台湾の内政部（2023年）、グリーンランドは氷の部分もふくむ。地図の形：Natural Earth</p>`;
    document.querySelectorAll("#mnBody .mgc").forEach(b=>b.onclick=()=>{FX.SFX.tap();cur=store.mgLast=b.dataset.g;GS.save();draw()});
    $("mnCpu").onclick=()=>{GS.takeNick();cpu(cur)};
    $("mnMake").onclick=make;$("mnJoin").onclick=()=>{const c=$("mnCode").value.trim().toUpperCase();if(c.length!==5){$("mnMsg").textContent="合言葉は5文字です";return}join(c)}};
  draw();note="";
}

// ---------- フレンドの部屋（Firebase の mg/合言葉） ----------
const pD=()=>({name:(store.name||"ななし").slice(0,10),ic:store.icon||"🌏",bn:store.bn||"",j:GS.TS()});
async function make(){GS.takeNick();$("mnMsg").textContent="部屋を作っています…";
  try{const {db,uid}=await GS.fb();let code;for(let i=0;i<5;i++){code=GS.newCode();if(!(await db.ref("mg/"+code).once("value")).exists())break}
    await db.ref("mg/"+code).set({host:uid,g:cur,seed:GS.newSeed(),state:"lobby",created:GS.TS(),players:{[uid]:pD()}});lobby(code)}catch(e){open(GS.fbErr(e))}}
async function join(code){if(!store.name)GS.takeNick();else if($("nick"))GS.takeNick();GS.toHome("mini");$("mnBody").innerHTML='<p class="hnone">部屋に入っています…</p>';
  try{const {db,uid}=await GS.fb();const s=await db.ref("mg/"+code).once("value");if(!s.exists())return open("その合言葉の部屋は見つかりませんでした");
    const r=s.val(),ps=r.players||{};if(r.state!=="lobby"&&!ps[uid])return open("その部屋の対戦は、もう始まっています");if(!ps[uid]&&uid!==r.host&&Object.keys(ps).filter(u=>u!==r.host).length>=1)return open("その部屋は満員です（2人まで）");
    await db.ref(`mg/${code}/players/${uid}`).set(pD());lobby(code)}catch(e){open(GS.fbErr(e))}}
function leave(){const L=ROOM;if(!L)return;ROOM=null;clearInterval(L.t);L.ref.off();L.conn.off("value",L.onConn);const me=L.ref.child("players/"+L.uid);me.onDisconnect().cancel();(L.room&&L.room.host===L.uid?L.ref:me).remove().catch(()=>{});GS.netFree("mini");try{history.replaceState(history.state,"",location.pathname)}catch(e){}}
async function lobby(code,back){
  stop();GS.toHome("mini");$("mnBody").innerHTML='<p class="hnone">読み込み中…</p>';
  if(back&&ROOM&&ROOM.code===code){const L=ROOM;L.view=true;L.last=Date.now();
    // もう一回：ホストが部屋をもとにもどす。ゲストは、もどるのを待つ
    if(L.uid===L.room.host&&L.room.seed===L.played)await L.ref.update({state:"lobby",seed:GS.newSeed(),mv:null,order:null}).catch(()=>{});
    return paint(L)}
  let x;try{x=await GS.fb()}catch(e){return open(GS.fbErr(e))}const {db,uid}=x;GS.netHold("mini");
  const ref=db.ref("mg/"+code),me=ref.child("players/"+uid),L=ROOM={code,ref,uid,room:null,view:true,played:null,last:Date.now(),conn:db.ref(".info/connected"),miss:0};
  L.onConn=s=>{if(ROOM===L&&s.val())me.onDisconnect().remove()};L.conn.on("value",L.onConn);
  try{history.replaceState(history.state,"","#g-"+code)}catch(e){}
  ref.on("value",s=>{if(ROOM!==L)return;const r=s.val();
    if(!r||!r.host){ROOM=null;clearInterval(L.t);ref.off();L.conn.off("value",L.onConn);me.onDisconnect().cancel();GS.netFree("mini");if(M&&M.rt&&M.on)return gone(M);if(!M)open("部屋がなくなりました");return}
    L.room=r;const ps=r.players||{};
    if(!ps[uid])me.set(pD()).catch(()=>{}); // 通信が切れて消えていたら、入り直す
    if(M&&M.rt){const o=M.ps[1-M.me].id;if(r.seed===M.seed)for(const n of Object.keys(r.mv||{})){const v=r.mv[n]&&r.mv[n][o];if(v!=null&&!(M.mv[n]&&M.mv[n][1-M.me]!=null))(M.mv[n]=M.mv[n]||[])[1-M.me]=v}L.away=!ps[o];wake(M)}
    if(!L.view)return;
    if(r.state==="play"&&r.order&&r.seed!==L.played){const od=Object.values(r.order),i=od.indexOf(uid);if(i<0)return;L.view=false;L.away=false;L.miss=0;
      return begin({g:r.g,seed:r.seed,me:i,ps:od.map(u=>Object.assign({id:u},ps[u]||{name:"？"})),rt:{ref,uid,host:r.host===uid}})}
    if(r.state==="lobby"&&ps[uid]&&ps[uid].rdy!==r.seed)me.child("rdy").set(r.seed).catch(()=>{});
    paint(L)});
  L.t=setInterval(()=>{if(ROOM!==L)return;if(M&&M.on&&M.rt){L.miss=L.away?L.miss+1:0;if(L.miss>=10)gone(M);return} // 相手が10秒もどらなければ勝ち
    if(Date.now()-L.last>600000)open("10分操作がなかったので、部屋から出ました")},1000);
}
function paint(L){if(ROOM!==L||!L.room)return;const r=L.room,host=r.host===L.uid,ids=Object.keys(r.players||{}).sort((a,b)=>(a===r.host?-1:b===r.host?1:0)),rd=r.state==="lobby"&&ids.length===2&&ids.every(u=>r.players[u].rdy===r.seed),G=GAMES[r.g];
  const wt=r.state!=="lobby"?"相手の準備を待っています…":ids.length<2?"合言葉か招待リンクを、相手に送ってください":rd?(host?"":"ホストのスタートを待っています…"):"相手が結果を見おわるのを待っています…";
  $("mnBody").innerHTML=`<div class="ocols"><div><div class="mgcl">合言葉</div><div class="code">${escH(L.code)}</div><div class="share"><button id="mnLink">招待リンクをコピー</button></div>
    <div class="blist">${ids.map(u=>`<div class="bl"><b><i class="lic">${window.LOOK.ic(r.players[u].ic||"🌏")}</i>${window.LOOK.nm(r.players[u].name,r.players[u].bn)}${u===L.uid?"（あなた）":""}</b><span>${u===r.host?"ホスト":""}</span></div>`).join("")}</div></div>
    <div><h3 class="oh">ゲーム</h3><div class="seg mgseg">${ORDER.map(k=>`<button data-g="${k}" class="${k===r.g?"on":""}"${host||k===r.g?"":" disabled"}>${GAMES[k].nm}</button>`).join("")}</div><ul class="mgr">${G?G.rule.map(x=>`<li>${x}</li>`).join(""):""}</ul>
    ${host?`<button class="start" id="mnGo"${rd?"":" disabled"}>スタート</button>`:""}<p class="note" style="text-align:center">${wt}</p><button class="sub2" id="mnLeave">部屋を出る</button></div></div>`;
  $("mnLeave").onclick=()=>{FX.SFX.tap();open()};
  const link=location.origin+location.pathname+"#g-"+L.code;$("mnLink").onclick=()=>{L.last=Date.now();Promise.resolve().then(()=>navigator.clipboard.writeText(`GEO STUDYの「${G.nm}」で勝負！ 合言葉：${L.code}\n${link}`)).then(()=>{$("mnLink").textContent="コピーしました"},()=>{$("mnLink").textContent=link})};
  if(host){document.querySelectorAll("#mnBody .mgseg button").forEach(b=>b.onclick=()=>{L.last=Date.now();FX.SFX.tap();L.ref.child("g").set(b.dataset.g).catch(()=>{})});
    $("mnGo").onclick=()=>{L.last=Date.now();$("mnGo").disabled=true;L.ref.update({state:"play",order:ids.slice().sort()}).catch(()=>{})}}
}
addEventListener("pagehide",()=>{if(ROOM&&ROOM.room&&ROOM.room.host===ROOM.uid&&!(M&&M.on))ROOM.ref.remove().catch(()=>{})});

const API=window.MINI={on:false,open,join,quit,add:(k,g)=>{GAMES[k]=g},begin,
  // toHome でほかの画面に移ったとき、後かたづけをする
  left:p=>{if(p!=="mgp"&&(M||document.body.classList.contains("mgame")))stop();if(p!=="mgp"&&p!=="mini")leave()},
  get M(){return M},get room(){return ROOM},GAMES,
  lib:{D,PI,dsin,dcos,rng,shuffle,POOL,SHAPES,nm,weight,round,long,fmtA,fmtP,drawC,thumb,bars,wait,put,get,ask,msg,ctl,score,sfx,chk,opp,wake,$,escH,flagURL,FX}};
})();
