// 称号（二つ名・バッジ）・せいちょうレベル・毎日の記録つなぎ・Googleログイン
// app.js から window.GS（中身）と GSX.ev（できごとの知らせ）を使う
(function(){
const GS=window.GS;if(!GS)return;
const {store,MODES,escH,FX}=GS;
const $=id=>document.getElementById(id);
const save=()=>GS.save();

// ---- 記録 ----
store.sx=Object.assign({xp:0,ok:0,ans:0,fin:0,perf:0,perfFast:0,wins:0,bplay:0,win4:0,winFull:0,fast:99,dCur:0,dMax:0,dLast:"",dPerf:0,jPerf:0,night:0,newC:0,comp:{},edPerf:{},bwStreak:0,bwMax:0,ko:0},store.sx||{});
store.aw=store.aw||{};          // もらった称号 {id:回数}
store.rkAw=store.rkAw||[];      // ランキングの上位3名 [{ed,m,p}]
store.eq=Object.assign({tt:"",bd:[]},store.eq||{});
const S=store.sx;

// ---- レベル ----
const lvOf=xp=>Math.floor(Math.sqrt(xp/40))+1;
const xpFor=l=>40*(l-1)*(l-1);
const addXP=n=>{const b=lvOf(S.xp);S.xp+=n;const a=lvOf(S.xp);if(a>b)toast(`レベルアップ！ Lv.${a}`,"⬆️")};

// ---- 称号の一覧（約50）：二つ名とバッジがセット。hard 0=かんたん 1=ふつう 2=むずかしい 3=超難関 ----
const ED=m=>(MODES[m]&&MODES[m].name||m).replace("編","");
const compN=m=>Object.keys(S.comp).filter(k=>k.split(":")[0]===m).length;
const A=[];
const add=(id,nm,bd,how,hard,test)=>A.push({id,nm,bd,how,hard,test});
// はじめの一歩
add("first","はじめの一歩","👣","どの編でもいいので1問正解する",0,()=>S.ok>=1);
add("home","ふるさと自慢","🏠","プロフィールで出身国をえらぶ",0,()=>!!store.home);
add("fin1","旅のはじまり","🎒","シングルを1回さいごまで遊ぶ",0,()=>S.fin>=1);
add("new10","コレクター","📒","まだ正解していない国を10か国正解する",0,()=>S.newC>=10);
add("new100","大コレクター","📚","まだ正解していない国を100か国正解する",1,()=>S.newC>=100);
// 正解数
add("ok100","地図好き","🗺️","合計100問正解する",0,()=>S.ok>=100);
add("ok1000","地図マニア","🧭","合計1000問正解する",1,()=>S.ok>=1000);
add("ok5000","地理オタク","🌐","合計5000問正解する",2,()=>S.ok>=5000);
add("ok20000","歩く地図帳","🛰️","合計20000問正解する",3,()=>S.ok>=20000);
// コンボ
add("cb5","ノッてきた","✨","シングルで5コンボ",0,()=>GS.store.prof.combo>=5);
add("cb10","連続正解の鬼","🔥","シングルで10コンボ（10問全問正解）",1,()=>GS.store.prof.combo>=10);
add("perf3","パーフェクト常連","💯","10問全問正解を3回",1,()=>S.perf>=3);
add("perf30","完璧主義者","🏅","10問全問正解を30回",2,()=>S.perf>=30);
add("fast","スピードスター","⚡","10問全問正解を合計40秒以内で",2,()=>S.perfFast>=1);
// 編ごとの全問正解
add("pflag","国旗博士","🚩","国旗編で10問全問正解",0,()=>(S.edPerf.flag||0)>=1);
add("pplate","ナンバー博士","🚗","ナンバー編で10問全問正解",1,()=>(S.edPerf.plate||0)>=1);
add("plang","文字の達人","🔤","文字編で10問全問正解",1,()=>(S.edPerf.lang||0)>=1);
add("pfeat","道ばた観察家","🚧","ボラード・道路・標識・電柱編のどれかで10問全問正解",1,()=>["bollard","road","sign","pole"].some(m=>(S.edPerf[m]||0)>=1));
add("pfeat4","道ばたの賢者","🏛️","ボラード・道路・標識・電柱編の4つすべてで10問全問正解",2,()=>["bollard","road","sign","pole"].every(m=>(S.edPerf[m]||0)>=1));
add("pcap","首都めぐり","🏙️","地域・首都編で10問全問正解",0,()=>(S.edPerf.cap||0)>=1);
add("jperf","日本通","🗾","日本（8地方）で10問全問正解",1,()=>S.jPerf>=1);
// コンプリート（リセットしてまた集めると回数が増える）
add("cflag","国旗マスター","🎌","国旗編で全部の国を集める",1,()=>compN("flag"));
add("cplate","ナンバーマスター","🔢","ナンバー編で全部の国を集める",2,()=>compN("plate"));
add("clang","文字マスター","🈯","文字編で全部の国を集める",2,()=>compN("lang"));
add("cbollard","ボラードマスター","🪧","ボラード編で全部の国を集める",2,()=>compN("bollard"));
add("croad","道路マスター","🛣️","道路編で全部の国を集める",2,()=>compN("road"));
add("csign","標識マスター","⚠️","標識編で全部の国を集める",2,()=>compN("sign"));
add("cpole","電柱マスター","🗼","電柱編で全部の国を集める",2,()=>compN("pole"));
add("ccap","首都マスター","🏛","地域・首都編で全部の国を集める",1,()=>compN("cap"));
add("call","世界の覇者","👑","すべての編をコンプリートする",3,()=>["flag","plate","lang","bollard","road","sign","pole","cap"].filter(m=>MODES[m]).every(m=>compN(m)>=1));
// 今日の5問・記録つなぎ
add("d3","三日坊主こえ","📅","今日の5問を3日続ける",0,()=>S.dMax>=3);
add("d7","毎日コツコツ","🗓️","今日の5問を7日続ける",1,()=>S.dMax>=7);
add("d30","皆勤賞","🎖️","今日の5問を30日続ける",2,()=>S.dMax>=30);
add("d100","地理の鉄人","🦾","今日の5問を100日続ける",3,()=>S.dMax>=100);
add("dp","今日の主役","🌟","今日の5問で5問全問正解",0,()=>S.dPerf>=1);
add("dp30","完全無欠","💎","今日の5問の全問正解を30回",3,()=>S.dPerf>=30);
// 対戦
add("b1","初勝利","✌️","対戦で1回勝つ（CPU戦もOK）",0,()=>S.wins>=1);
add("b10","勝負師","🎲","対戦で10回勝つ",1,()=>S.wins>=10);
add("b50","百戦錬磨","⚔️","対戦で50回勝つ",2,()=>S.wins>=50);
add("b4","バトルロイヤル覇者","🏆","4人の対戦で1位になる",1,()=>S.win4>=1);
add("bfull","無傷の王者","🛡️","体力を1ptも減らさずに対戦で勝つ",2,()=>S.winFull>=1);
add("bs5","連勝街道","📈","対戦で5連勝する",2,()=>S.bwMax>=5);
add("bs20","無敗伝説","🐉","対戦で20連勝する",3,()=>S.bwMax>=20);
add("q1","電光石火","🌩️","対戦で1秒以内に正解する",1,()=>S.fast<=1);
add("q05","瞬間移動","🌀","対戦で0.5秒以内に正解する",3,()=>S.fast<=.5);
// レベル
add("lv5","かけだし旅人","🌱","レベル5になる",0,()=>lvOf(S.xp)>=5);
add("lv15","見習い探検家","🧳","レベル15になる",1,()=>lvOf(S.xp)>=15);
add("lv30","ベテラン探検家","🏕️","レベル30になる",2,()=>lvOf(S.xp)>=30);
add("lv50","地球の案内人","🌍","レベル50になる",2,()=>lvOf(S.xp)>=50);
add("lv100","伝説の旅人","🪐","レベル100になる",3,()=>lvOf(S.xp)>=100);
// おまけ
add("night","夜ふかし地理人","🦉","夜中の2時〜4時に10問遊ぶ",0,()=>S.night>=1);
add("reset","もう一周","🔄","集めた国をリセットして、もう一度コンプリートする",2,()=>Object.values(MODES).length&&Object.keys(MODES).some(m=>compN(m)>=2));
const AB=new Map(A.map(a=>[a.id,a]));

// ランキングの上位3名の称号（月ごと。同じものは回数が増える）
const PL=["王","達人","名人"],MD=["🥇","🥈","🥉"];
function rankList(){const g={};for(const r of store.rkAw){const k=`rk:${r.ed}:${r.p}`;(g[k]=g[k]||{id:k,nm:`${ED(r.ed)}の${PL[r.p-1]}`,bd:MD[r.p-1],bl:ED(r.ed),how:`${ED(r.ed)}の月間ランキングで${r.p}位になる`,hard:2,n:0,ms:[]}).n++;g[k].ms.push(r.m)}return Object.values(g)}
// 全部の称号（もらったものだけ回数つき）
function all(){return A.map(a=>Object.assign({},a,{n:store.aw[a.id]||0})).concat(rankList())}
const find=id=>all().find(x=>x.id===id);

// ---- 判定 ----
function check(){
  let got=[];
  for(const a of A){const v=a.test();const n=v===true?1:(+v||0);const old=store.aw[a.id]||0;if(n>old){store.aw[a.id]=n;got.push(a)}}
  if(got.length){save();got.slice(0,3).forEach((a,i)=>setTimeout(()=>toast(`称号ゲット！「${a.nm}」`,a.bd),400+i*1600))}
}
// ---- できごと ----
const yday=()=>{const d=new Date();d.setDate(d.getDate()-1);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
function ev(k,o){
  if(k==="ans"){S.ans++;if(o.ok){S.ok++;addXP(10)}else addXP(2);if(o.isNew)S.newC++}
  if(k==="fin"){
    S.fin++;const perf=o.n>=5&&o.score>=o.n;addXP(15+(perf?20:0));
    if(o.kind==="normal"&&o.n===10&&perf){S.perf++;S.edPerf[o.mode]=(S.edPerf[o.mode]||0)+1;if(o.time>0&&o.time<=40000)S.perfFast++}
    if(o.kind==="jreg"&&perf)S.jPerf++;
    if(o.kind==="daily"){const t=GS.today();if(S.dLast!==t){S.dCur=S.dLast===yday()?S.dCur+1:1;S.dLast=t;S.dMax=Math.max(S.dMax,S.dCur);addXP(25);if(perf)S.dPerf++}}
    const h=new Date().getHours();if(h>=2&&h<4&&o.n>=10)S.night++;
    if(o.total&&o.col>=o.total&&o.kind!=="jreg"){const key=o.mode+":"+((store.resets||{})[o.mode]||0);if(!S.comp[key]){S.comp[key]=1;setTimeout(()=>toast(`${ED(o.mode)}編 コンプリート！`,"🎉"),200)}}
  }
  if(k==="bans"&&o.ok)S.fast=Math.min(S.fast,o.t);
  if(k==="bend"){S.bplay++;addXP(30);if(o.rank===1){S.wins++;addXP(50);S.bwStreak++;S.bwMax=Math.max(S.bwMax,S.bwStreak);if(o.n>=4)S.win4++;if(o.hp>=o.hp0-1e-6)S.winFull++}else S.bwStreak=0}
  save();check();GS.renderProf();
}

// ---- ちいさなお知らせ ----
function toast(t,ic){const el=document.createElement("div");el.className="gtoast";el.innerHTML=`<i>${escH(ic||"🎉")}</i><span>${escH(t)}</span>`;document.body.append(el);
  try{FX.SFX.coin?FX.SFX.coin():FX.SFX.tap()}catch(e){}
  el.animate([{transform:"translate(-50%,-30px)",opacity:0},{transform:"translate(-50%,0)",opacity:1,offset:.12},{transform:"translate(-50%,0)",opacity:1,offset:.85},{transform:"translate(-50%,-20px)",opacity:0}],{duration:2600,easing:"ease-out"}).onfinish=()=>el.remove()}

// ---- 見た目（ランキング・対戦に送る） ----
function look(){const t=store.eq.tt&&find(store.eq.tt);const b=(store.eq.bd||[]).map(find).filter(x=>x&&x.n).map(x=>x.bd).join("");return {tt:t&&t.n?t.nm.slice(0,14):"",bd:b.slice(0,12),lv:lvOf(S.xp)}}
function rkTitle(r){let h="";if(r.lv)h+=`<span class="glv">Lv${+r.lv|0}</span>`;if(r.tt)h+=`<span class="gtt">${escH(String(r.tt).slice(0,14))}</span>`;if(r.bd)h+=`<span class="gbd">${escH(String(r.bd).slice(0,12))}</span>`;return h}

// ---- プロフィール ----
function renderProf(){
  const el=$("pfTT");if(!el)return;
  const lv=lvOf(S.xp),cur=S.xp-xpFor(lv),need=xpFor(lv+1)-xpFor(lv),L=look();
  const nAw=all().filter(x=>x.n).length,nAll=all().length;
  el.innerHTML=`<span class="glv big">Lv.${lv}</span><span class="gxp"><i style="width:${Math.min(100,cur/need*100)}%"></i></span>${L.tt?`<span class="gtt">${escH(L.tt)}</span>`:""}${L.bd?`<span class="gbd">${escH(L.bd)}</span>`:""}
    <button class="pfbtn" id="pfAw">🏅 称号 ${nAw}/${nAll}</button>${S.dCur?`<span class="gstreak" title="今日の5問の連続日数">🔥${S.dLast===GS.today()||S.dLast===yday()?S.dCur:0}日</span>`:""}
    <button class="pfbtn${store.autoSkip?" on":""}" id="pfAuto">解説の自動スキップ ${store.autoSkip?"ON":"OFF"}</button>
    <button class="pfbtn gg" id="pfG">${gUser?`☁️ ${escH(gUser)}`:"Googleでログイン"}</button>`;
  $("pfAw").onclick=()=>{FX.SFX.tap();openAw()};
  $("pfAuto").onclick=()=>{store.autoSkip=!store.autoSkip;save();renderProf()};
  $("pfG").onclick=()=>{FX.SFX.tap();gLogin()};
}

// ---- 称号一覧のページ ----
let awTab="all",awSel=null;
function openAw(){GS.hidePanels();document.body.classList.add("home");$("awd").hidden=false;renderAw()}
function renderAw(){
  const L=all();const got=L.filter(x=>x.n).length;
  $("awSum").textContent=`もらった称号 ${got} / ${L.length}　・　レベル ${lvOf(S.xp)}（経験値 ${S.xp}）`;
  document.querySelectorAll("#awTabs button").forEach(b=>b.classList.toggle("on",b.dataset.t===awTab));
  const list=L.filter(x=>awTab==="all"||(awTab==="got"?x.n:!x.n));
  const HD=["かんたん","ふつう","むずかしい","超難関"];
  $("awGrid").innerHTML=list.map(x=>`<button class="awc${x.n?" got":""}${awSel===x.id?" sel":""} h${x.hard}" data-id="${escH(x.id)}"><i>${escH(x.bd)}</i><b>${escH(x.nm)}</b><small>${x.bl?escH(x.bl)+"・":""}${HD[x.hard]}</small>${x.n>1?`<em>×${x.n}</em>`:""}${store.eq.tt===x.id?'<u>二つ名</u>':store.eq.bd.includes(x.id)?'<u>バッジ</u>':""}</button>`).join("")||'<div class="hnone">まだありません</div>';
  const s=awSel&&find(awSel);
  $("awDet").innerHTML=s?`<div class="awd1"><i>${escH(s.bd)}</i><div><b>${escH(s.nm)}</b>${s.n>1?` <em>×${s.n}</em>`:""}<p>取り方：${escH(s.how)}</p>${s.ms?`<p class="awms">${s.ms.map(m=>m.slice(0,4)+"年"+(+m.slice(4))+"月").join("・")}</p>`:""}</div></div>
    ${s.n?`<div class="awbtn"><button class="start" id="awTT">${store.eq.tt===s.id?"二つ名をはずす":"二つ名にする"}</button><button class="sub2" id="awBD">${store.eq.bd.includes(s.id)?"バッジをはずす":"バッジにつける（3つまで）"}</button></div>`:'<p class="awno">まだ持っていません</p>'}`:'<p class="awno">称号をタップすると、取り方が出ます</p>';
  if(s&&s.n){
    $("awTT").onclick=()=>{store.eq.tt=store.eq.tt===s.id?"":s.id;save();renderAw();sync()};
    $("awBD").onclick=()=>{const b=store.eq.bd;const i=b.indexOf(s.id);if(i>=0)b.splice(i,1);else{b.push(s.id);if(b.length>3)b.shift()}save();renderAw();sync()};
  }
}
document.addEventListener("click",e=>{
  const c=e.target.closest&&e.target.closest(".awc");if(c){FX.SFX.tap();awSel=c.dataset.id;renderAw();if(innerWidth<900)$("awDet").scrollIntoView({block:"nearest",behavior:"smooth"})}
  const t=e.target.closest&&e.target.closest("#awTabs button");if(t){awTab=t.dataset.t;renderAw()}
});
$("awBack").onclick=()=>GS.menu();

// ---- 毎月のランキング上位3名（前の月の結果を、月が変わってから受け取る） ----
async function rankAwards(){
  const cur=GS.mon(0);if(store.rkChk===cur)return;
  try{
    const {db,uid}=await GS.fb();const pm=GS.mon(-1);
    for(const ed of Object.keys(MODES)){
      const snap=await db.ref(`rank/e/${ed}/${pm}`).orderByChild("k").limitToFirst(3).once("value");
      let i=0;snap.forEach(c=>{i++;if(c.key===uid&&!store.rkAw.some(r=>r.ed===ed&&r.m===pm))store.rkAw.push({ed,m:pm,p:i})});
    }
    store.rkChk=cur;save();
    const mine=store.rkAw.filter(r=>r.m===pm);
    mine.forEach((r,i)=>setTimeout(()=>toast(`先月の${ED(r.ed)}編 ${r.p}位！「${ED(r.ed)}の${PL[r.p-1]}」`,MD[r.p-1]),800+i*1800));
    renderProf();
  }catch(e){}
}

// ---- Googleログイン（遊んだ記録をFirebaseに預ける） ----
let gUser="",syncT=0,loading=false;
const isG=u=>u&&!u.isAnonymous;
function cloudPut(){if(loading)return;GS.fb().then(({db})=>{const u=firebase.auth().currentUser;if(!isG(u))return;
  db.ref("users/"+u.uid).set({d:JSON.stringify(store),ts:firebase.database.ServerValue.TIMESTAMP}).catch(()=>{})}).catch(()=>{})}
function saved(){clearTimeout(syncT);if(gUser)syncT=setTimeout(cloudPut,4000)}
function sync(){if(gUser){clearTimeout(syncT);cloudPut()}}
// 2つの記録をまとめる（多いほう・集めた国は合わせる）
function merge(a,b){
  const mx=(x,y)=>{if(typeof x==="number"&&typeof y==="number")return Math.max(x,y);if(Array.isArray(x)&&Array.isArray(y))return [...new Set(x.concat(y).map(v=>typeof v==="object"?JSON.stringify(v):v))].map(v=>{try{return v[0]==="{"?JSON.parse(v):v}catch(e){return v}});
    if(x&&y&&typeof x==="object"&&typeof y==="object"){const o=Object.assign({},y,x);for(const k of Object.keys(o))if(k in x&&k in y)o[k]=mx(x[k],y[k]);return o}return x!==undefined&&x!==""&&x!==null?x:y};
  const keep={name:a.name||b.name,icon:a.icon||b.icon,home:a.home||b.home,eq:a.eq&&(a.eq.tt||a.eq.bd.length)?a.eq:b.eq,hist:a.hist||b.hist,miss:a.miss||b.miss,autoSkip:a.autoSkip};
  const m=mx(a,b);Object.assign(m,keep);
  // 連続日数は「最後に遊んだ日」が新しいほうを使う
  if(a.sx&&b.sx){const n=(a.sx.dLast||"")>=(b.sx.dLast||"")?a.sx:b.sx;m.sx.dCur=n.dCur;m.sx.dLast=n.dLast;m.sx.fast=Math.min(a.sx.fast??99,b.sx.fast??99)}
  return m;
}
async function loadCloud(){
  const {db}=await GS.fb();const u=firebase.auth().currentUser;if(!isG(u))return;
  loading=true;
  try{const s=(await db.ref("users/"+u.uid).once("value")).val();
    if(s&&s.d){const c=JSON.parse(s.d),m=merge(JSON.parse(JSON.stringify(store)),c);for(const k of Object.keys(m))store[k]=m[k]}
  }catch(e){}
  loading=false;save();cloudPut();GS.renderProf();GS.renderTitle();
}
async function gLogin(){
  if(gUser){if(confirm(`Googleアカウント（${gUser}）からログアウトしますか？\nこの端末の記録はそのまま残ります。`)){await firebase.auth().signOut();gUser="";location.reload()}return}
  try{
    await GS.fb();const prov=new firebase.auth.GoogleAuthProvider();const cur=firebase.auth().currentUser;
    try{await cur.linkWithPopup(prov)}
    catch(e){
      if(e&&(e.code==="auth/credential-already-in-use"||e.code==="auth/email-already-in-use")&&e.credential)await firebase.auth().signInWithCredential(e.credential);
      else throw e;
    }
    const u=firebase.auth().currentUser;gUser=(u.displayName||u.email||"Google").slice(0,16);
    await loadCloud();toast("Googleでログインしました。記録はどの端末でも続きから遊べます","☁️");
  }catch(e){
    const c=e&&e.code||"";
    alert(c==="auth/operation-not-allowed"?"FirebaseでGoogleのログインがオンになっていません。":c==="auth/unauthorized-domain"?"Firebaseの「承認済みドメイン」にこのサイトのドメインを追加してください。":c==="auth/popup-blocked"||c==="auth/web-storage-unsupported"||/disallowed_useragent/.test(String(e&&e.message))?"このブラウザではGoogleのログインが使えません。ChromeやSafariで開いてください（LINEの中のブラウザでは使えません）。":c==="auth/popup-closed-by-user"||c==="auth/cancelled-popup-request"?"ログインをやめました。":"ログインできませんでした（"+c+"）");
  }
}
// すでにGoogleでログインしていれば、記録を合わせる
setTimeout(()=>{GS.fb().then(()=>{const u=firebase.auth().currentUser;if(isG(u)){gUser=(u.displayName||u.email||"Google").slice(0,16);loadCloud()}rankAwards()}).catch(()=>{})},1500);

window.GSX={ev,look,rkTitle,renderProf,renderTitle:()=>{},sync,saved,toast,lvOf:()=>lvOf(S.xp)};
check();renderProf();
})();
