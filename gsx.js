// 称号（二つ名・バッジ）・せいちょうレベル・毎日の記録つなぎ・Googleログイン
// app.js から window.GS（中身）と GSX.ev（できごとの知らせ）を使う
(function(){
const GS=window.GS;if(!GS)return;
const {store,MODES,escH,FX}=GS;
const $=id=>document.getElementById(id);
const save=()=>GS.save();

// ---- 記録 ----
store.sx=Object.assign({xp:0,ok:0,ans:0,fin:0,perf:0,perfFast:0,wins:0,bplay:0,win4:0,winFull:0,fast:99,dCur:0,dMax:0,dLast:"",dPerf:0,jPerf:0,night:0,newC:0,comp:{},edPerf:{},bwStreak:0,bwMax:0,ko:0},store.sx||{});
store.mx=store.mx||{};          // 息抜き・世界一周・収集地図の記録（称号の判定に使う。連勝や対戦の勝ち数には入れない）
store.cal=store.cal||{};        // 今日の5問のカレンダー {"2026-12":{"15":1}}（2＝全問正解）
store.tm=store.tm||{};      // タイムの記録（ミリ秒。小さいほど良い）
const X=store.mx;
store.aw=store.aw||{};          // もらった称号 {id:回数}
store.rkAw=store.rkAw||[];      // ランキングの上位3名 [{ed,m,p}]
store.eq=Object.assign({tt:"",bd:[]},store.eq||{});
const S=store.sx;

// ---- レベル ----
const lvOf=xp=>Math.floor(Math.sqrt(xp/40))+1;
const xpFor=l=>40*(l-1)*(l-1);
const addXP=n=>{const b=lvOf(S.xp);S.xp+=n;const a=lvOf(S.xp);if(a>b)toast(`レベルアップ！ Lv.${a}`,"⬆️")};

// ---- 称号の一覧（約50）：二つ名とバッジがセット。hard 0=かんたん 1=ふつう 2=むずかしい 3=超難関 ----
const TRN={all:"世界一周",eu:"ヨーロッパ一周",as:"アジア一周",af:"アフリカ一周",na:"北米一周",sa:"南米一周",oc:"オセアニア一周"}; // 世界一周タイムアタックのランキング（"tr:all" など）
const ED=m=>m.startsWith("tr:")?TRN[m.slice(3)]||"世界一周":(MODES[m]&&MODES[m].name||m).replace("編","");
const compN=m=>Object.keys(S.comp).filter(k=>k.split(":")[0]===m).length;
// スタンプが全部そろった月の数
const fullMon=()=>Object.keys(store.cal).filter(m=>{const [y,n]=m.split("-").map(Number);return Object.keys(store.cal[m]).length>=new Date(y,n,0).getDate()}).length;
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
add("mstamp","ひと月の花丸","💮","今日の5問のスタンプを、1か月ぜんぶ押す",2,()=>fullMon());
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
// 連勝（誰かと・フレンド。CPUは数えない）
for(const [n,r,b,f,g,h] of [[5,"5連勝の挑戦者","🔥","なかまうちの強者","🎯",1],[10,"10連勝の覇気","🌪️","部屋の主","🏠",2],[30,"30連勝の怪物","☄️","宿命のライバル","🤝",3]]){
  add("ws"+n,r,b,`「誰かと」で${n}連勝する`,h,()=>store.ws.rm>=n);add("fs"+n,f,g,`フレンド戦で${n}連勝する`,h,()=>store.ws.fm>=n)}
add("tester","公認テスター","🧪","製作者にテスターとして登録される",2,()=>!!store.tester);
// レベル
add("lv5","かけだし旅人","🌱","レベル5になる",0,()=>lvOf(S.xp)>=5);
add("lv15","見習い探検家","🧳","レベル15になる",1,()=>lvOf(S.xp)>=15);
add("lv30","ベテラン探検家","🏕️","レベル30になる",2,()=>lvOf(S.xp)>=30);
add("lv50","地球の案内人","🌍","レベル50になる",2,()=>lvOf(S.xp)>=50);
add("lv100","伝説の旅人","🪐","レベル100になる",3,()=>lvOf(S.xp)>=100);
// 息抜きのゲームごとの称号
add("mk1","コマ回し名人","🌀","国ゴマで1回勝つ",0,()=>X.mk1>=1);
add("mk2","こなごなクラッシャー","💥","国ゴマで、相手の国をこわして勝つ",1,()=>X.mk2>=1);
add("mk3","小さな巨人","🐜","国ゴマで、重さ3以下の国を使い、重さ8以上の国をたおして勝つ",2,()=>X.mk3>=1);
add("mt1","大ジャンプ","🪂","国ぶっ飛ばしの1回で5000kmをこえる",0,()=>X.mtk>=5000);
add("mt2","ひろい食い","🍌","国ぶっ飛ばしの1回で、アイテムを5個ひろう",1,()=>X.mti>=5);
add("mt3","地球半周","☄️","国ぶっ飛ばしの1回で20000kmをこえる",3,()=>X.mtk>=20000);
add("mc1","コンボ使い","🃏","国カードの1試合で、コンボを3種類決める",1,()=>X.mcc>=3);
add("mc2","まさかの一撃","⚡","国カードで、まさかの一撃を決めて試合に勝つ",2,()=>X.mc2>=1);
add("mw1","積み上げ職人","🧱","国つみで10か国積む",0,()=>X.mwn>=10);
add("mw2","天までとどけ","🗼","国つみで30か国積む",3,()=>X.mwn>=30);
add("mp1","地図職人","🧩","世界地図パズルの全世界をクリアする",1,()=>!!store.tm["pz:all"]);
add("mp2","神の手","🖐️","世界地図パズルの全世界を10分以内にクリアする",3,()=>store.tm["pz:all"]<=600000);
add("mm1","大国の生みの親","🐻","国の合体でロシアを作る",2,()=>X.mm1>=1);
add("mj1","はじめての上がり","🀄","国の麻雀で上がる",0,()=>X.mj1>=1);
add("mj2","リーチ一発勝負","📣","国の麻雀で、リーチをかけて上がる",1,()=>X.mj2>=1);
add("mj3","大陸の主","🗺️","国の麻雀で「大陸ひと色」を上がる",2,()=>X.mj3>=1);
add("mj4","役満の人","🐲","国の麻雀で役満を上がる",3,()=>X.mj4>=1);
add("gc1","コンボつなぎ","🔗","ジオ・コンボで1回勝つ",0,()=>X.gcw>=1);
add("gc2","ならべ方の天才","⭐","ジオ・コンボで、いちばん良いならべ方を10回決める",1,()=>X.gcb>=10);
add("gc3","国旗の目利き","🏳️","ジオ・コンボの「国旗だけ」で3回勝つ",2,()=>X.gcf>=3);
add("gc4","スーパーコンボ","🌈","ジオ・コンボの1ラウンドで700点をこえる",3,()=>X.gcp>=700);
// 世界一周・収集地図
add("tr1","世界一周達成","🛫","世界一周タイムアタックの全世界をクリアする",1,()=>!!store.tm["tr:all"]);
add("tr2","光の旅人","🚄","世界一周タイムアタックの全世界を15分以内にクリアする",3,()=>store.tm["tr:all"]<=900000);
add("cm1","スタンプ集め","📮","収集地図で10か国に色をつける",0,()=>(X.cm||0)>=10);
add("cm2","世界コレクター","🗃️","収集地図で50か国に色をつける",2,()=>(X.cm||0)>=50);
// おまけ
add("app","いつでもGEO","📲","ホーム画面に追加して、アプリにする",0,()=>!!store.installed);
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
  if(window.GSX)LOOK.check(); // 新しいデザイン・アイコン・バナー
}
const awN=()=>all().filter(x=>x.n).length,awNm=id=>{const a=AB.get(id);return a&&a.nm};
// トップに出す、連勝のいちばん上のバッジ
function wsBadge(){const a=[30,10,5].map(n=>AB.get("ws"+n)).find(x=>store.aw[x.id]);return a?`<span class="wsb">${a.bd} ${a.nm}</span>`:""}
// テスター：Firebaseの testers/あなたのID に true が入っていれば登録ずみ
async function tester(){try{const {db,uid}=await GS.fb();const v=(await db.ref("testers/"+uid).once("value")).val()===true;if(v&&!store.tester){store.tester=1;save();check();GS.renderProf()}return v}catch(e){return GS.fbErr(e)}}
// ---- できごと ----
// 息抜きなどの記録を足して、称号を調べる。mode："max"＝大きいほうを残す、"add"＝足す、"min"＝タイム（store.tm）
function mini(k,v,mode){if(mode==="min"){const o=store.tm[k];if(o&&o<=v)return false;store.tm[k]=v;save();check();return true}X[k]=mode==="add"?(X[k]||0)+v:mode==="set"?v:Math.max(X[k]||0,v);save();check()}
// 今日の5問のカレンダー（今月）
function calHTML(){const t=GS.today(),mo=t.slice(0,7),[y,n]=mo.split("-").map(Number),c=store.cal[mo]||{},days=new Date(y,n,0).getDate(),w0=new Date(y,n-1,1).getDay(),td=+t.slice(8);let h="";
  for(let i=0;i<w0;i++)h+="<i></i>";for(let d=1;d<=days;d++)h+=`<i class="${c[d]?"s":""}${d===td?" t":""}${d>td?" f":""}">${d}${c[d]?`<u>${c[d]===2?"💮":"済"}</u>`:""}</i>`;
  const run=S.dLast===t||S.dLast===yday()?S.dCur:0,nx=[7,30,100].find(x=>x>S.dMax);
  return `<div class="calh"><b>${n}月のスタンプ</b><span>${Object.keys(c).length}/${days}</span></div><div class="cal"><em>日</em><em>月</em><em>火</em><em>水</em><em>木</em><em>金</em><em>土</em>${h}</div><p class="caln">${run?`<span>いま${run}日れんぞく。</span>`:""}<span>${nx?`${nx}日つづけると、限定のアイコン・バナー${nx===7?"・背景":nx===100?"・背景・アクセサリー":"・デザイン"}がもらえます。`:"100日達成ずみ。"}</span><span>1か月ぜんぶ押すと、特別な称号とバナーがもらえます。</span></p>`}
const yday=()=>{const d=new Date();d.setDate(d.getDate()-1);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
function ev(k,o){
  if(k==="ans"){S.ans++;if(o.ok){S.ok++;addXP(10)}else addXP(2);if(o.isNew)S.newC++}
  if(k==="fin"){
    S.fin++;const perf=!o.beg&&o.n>=5&&o.score>=o.n;addXP(15+(perf?20:0));
    if(o.kind==="normal"&&o.n===10&&perf){S.perf++;S.edPerf[o.mode]=(S.edPerf[o.mode]||0)+1;if(o.time>0&&o.time<=40000)S.perfFast++}
    if(o.kind==="jreg"&&perf)S.jPerf++;
    if(o.kind==="daily"){const t=GS.today();if(S.dLast!==t){S.dCur=S.dLast===yday()?S.dCur+1:1;S.dLast=t;S.dMax=Math.max(S.dMax,S.dCur);const mo=t.slice(0,7),dd=String(+t.slice(8));(store.cal[mo]=store.cal[mo]||{})[dd]=perf?2:1;
      // 毎日の報酬：基本60、全問正解で+60、続けた日数で+5ずつ（50まで）。7・30・100日は、さらにボーナス
      const st=Math.min(50,(S.dCur-1)*5),big={7:200,30:800,100:3000}[S.dCur]||0,got=60+(perf?60:0)+st+big;addXP(got);if(perf)S.dPerf++;
      setTimeout(()=>toast(`今日の報酬：経験値+${got}${perf?"（全問正解ボーナスつき）":""}`,"🎁"),300);if(big)setTimeout(()=>toast(`${S.dCur}日れんぞく！ 限定のごほうびが使えるようになりました`,"🎉"),2200)}}
    const h=new Date().getHours();if(h>=2&&h<4&&o.n>=10)S.night++;
    if(o.total&&o.col>=o.total&&o.kind!=="jreg"&&o.kind!=="detail"){const key=o.mode+":"+((store.resets||{})[o.mode]||0);if(!S.comp[key]){S.comp[key]=1;setTimeout(()=>toast(`${ED(o.mode)}編 コンプリート！`,"🎉"),200)}}
  }
  if(k==="bans"&&o.ok)S.fast=Math.min(S.fast,o.t);
  if(k==="bend"){S.bplay++;addXP(30);if(o.rank===1){S.wins++;addXP(50);S.bwStreak++;S.bwMax=Math.max(S.bwMax,S.bwStreak);if(o.n>=4)S.win4++;if(o.hp>=o.hp0-1e-6)S.winFull++}else S.bwStreak=0}
  save();check();GS.renderProf();
}

// ---- ちいさなお知らせ ----
// 対戦と息抜きの最中は、問題や手札をかくさないように、終わってから出す（🤖＝人が抜けた知らせだけは、すぐ出す）
function toast(t,ic){const g=window.GS;if(ic!=="🤖"&&g&&(g.B&&g.B.on||g.RC&&g.RC.on||window.MINI&&MINI.on))return void setTimeout(()=>toast(t,ic),1500);
  const el=document.createElement("div");el.className="gtoast";el.innerHTML=`<i>${escH(ic||"🎉")}</i><span>${escH(t)}</span>`;el.style.top=70+document.querySelectorAll(".gtoast").length*62+"px";document.body.append(el); // 重なるときは下にずらす
  try{FX.SFX.coin?FX.SFX.coin():FX.SFX.tap()}catch(e){}
  el.animate([{transform:"translate(-50%,-30px)",opacity:0},{transform:"translate(-50%,0)",opacity:1,offset:.12},{transform:"translate(-50%,0)",opacity:1,offset:.85},{transform:"translate(-50%,-20px)",opacity:0}],{duration:2600,easing:"ease-out"}).onfinish=()=>el.remove()}

// ---- 見た目（ランキング・対戦に送る） ----
function look(){const t=store.eq.tt&&find(store.eq.tt);const b=(store.eq.bd||[]).map(find).filter(x=>x&&x.n).map(x=>x.bd).join("");return {tt:t&&t.n?t.nm.slice(0,14):"",bd:b.slice(0,12),lv:lvOf(S.xp),bn:store.bn||"",ws:store.ws.r||0}}
function rkTitle(r){let h="";if(r.lv)h+=`<span class="glv">Lv${+r.lv|0}</span>`;if(r.tt)h+=`<span class="gtt">${escH(String(r.tt).slice(0,14))}</span>`;if(r.bd)h+=`<span class="gbd">${escH(String(r.bd).slice(0,12))}</span>`;return h}

// ---- プロフィール ----
function renderProf(){
  const el=$("pfTT");if(!el)return;
  const lv=lvOf(S.xp),cur=S.xp-xpFor(lv),need=xpFor(lv+1)-xpFor(lv),L=look();
  const nAw=all().filter(x=>x.n).length,nAll=all().length;
  el.innerHTML=`<span class="glv big">Lv.${lv}</span><span class="gxp"><i style="width:${Math.min(100,cur/need*100)}%"></i></span>${L.tt?`<span class="gtt">${escH(L.tt)}</span>`:""}${L.bd?`<span class="gbd">${escH(L.bd)}</span>`:""}
    <button class="pfbtn" id="pfAw">🏅 称号 ${nAw}/${nAll}</button>${S.dCur?`<span class="gstreak" title="今日の5問の連続日数">🔥${S.dLast===GS.today()||S.dLast===yday()?S.dCur:0}日</span>`:""}`;
  $("gBtn").textContent=gUser?"☁️ ログイン中":"Googleログイン";$("gBtn").hidden=!!(gUser&&store.strm);$("gBtn").title=gUser?"ログアウトするときに押す":"記録をほかの端末でも使えるようにする";
  $("pfAw").onclick=()=>{FX.SFX.tap();openAw()};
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
$("awBack").onclick=()=>GS.menu();$("gBtn").onclick=()=>{FX.SFX.tap();gLogin()};

// ---- 毎月のランキング上位3名（前の月の結果を、月が変わってから受け取る） ----
async function rankAwards(){
  const cur=GS.mon(0);if(store.rkChk===cur)return;
  try{
    const {db,uid}=await GS.fb();const pm=GS.mon(-1);
    const mineR=store.rk2&&store.rk2[pm]||{};
    for(const ed of Object.keys(MODES).concat(Object.keys(TRN).map(r=>"tr:"+r).filter(e=>mineR[e]))){
      const snap=await db.ref("rank/"+GS.rkPath(ed,pm)).orderByChild("k").limitToFirst(3).once("value");
      let i=0;snap.forEach(c=>{i++;if(c.key===uid&&!store.rkAw.some(r=>r.ed===ed&&r.m===pm))store.rkAw.push({ed,m:pm,p:i})});
    }
    store.rkChk=cur;save();
    const mine=store.rkAw.filter(r=>r.m===pm);
    mine.forEach((r,i)=>setTimeout(()=>toast(`先月の${ED(r.ed)}${r.ed.startsWith("tr:")?"":"編"} ${r.p}位！「${ED(r.ed)}の${PL[r.p-1]}」`,MD[r.p-1]),800+i*1800));
    renderProf();
  }catch(e){}
}

// ---- Googleログイン（遊んだ記録をFirebaseに預ける） ----
// gUser：ログイン中なら1。メールアドレスや本名は、配信やスクショで見えるので、画面には出さない
let gUser="",syncT=0,loading=false,cloudOk=false; // cloudOk：預けた記録を読めたか
const isG=u=>u&&!u.isAnonymous;
function cloudPut(){if(loading||!cloudOk)return;GS.fb().then(({db})=>{const u=firebase.auth().currentUser;if(!isG(u))return;
  db.ref("users/"+u.uid).set({d:JSON.stringify(store),ts:firebase.database.ServerValue.TIMESTAMP}).catch(()=>{})}).catch(()=>{})}
// クラウド保存は1分に1回までにまとめる（同時接続を減らす）。画面を閉じる・隠すときはすぐ保存
function saved(){if(!gUser||syncT)return;syncT=setTimeout(()=>{syncT=0;cloudPut()},60000)}
function sync(){if(gUser){clearTimeout(syncT);syncT=0;cloudPut()}}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"&&syncT)sync()});
// 前の版でこわれた国別の成績を直す（[3]→[3,3]、[5,2,6,3]→[5,2]）
function fixC(v){if(!Array.isArray(v))return null;const n=v.filter(i=>typeof i==="number"&&i>=0).slice(0,2);if(!n.length)return null;return n.length<2?[n[0],n[0]]:[Math.max(...n),Math.min(...n)]}
{const c=GS.store.prof&&GS.store.prof.c||{};for(const k of Object.keys(c)){const f=fixC(c[k]);if(f)c[k]=f;else delete c[k]}}
// 2つの記録をまとめる（多いほう・集めた国は合わせる）
function merge(a,b){
  const unit=v=>Array.isArray(v)&&v.some(i=>typeof i!=="string"&&(typeof i!=="object"||i===null)); // 数や○×の並び（成績・今日の5問）は混ぜない
  const mx=(x,y)=>{if(typeof x==="number"&&typeof y==="number")return Math.max(x,y);if(unit(x)||unit(y))return Array.isArray(x)&&x.length>=(y||[]).length?x:y;if(Array.isArray(x)&&Array.isArray(y))return [...new Set(x.concat(y).map(v=>typeof v==="object"?JSON.stringify(v):v))].map(v=>{try{return v[0]==="{"?JSON.parse(v):v}catch(e){return v}});
    if(x&&y&&typeof x==="object"&&typeof y==="object"){const o=Object.assign({},y,x);for(const k of Object.keys(o))if(k in x&&k in y)o[k]=mx(x[k],y[k]);return o}return x!==undefined&&x!==""&&x!==null?x:y};
  const keep={name:a.name||b.name,icon:a.icon||b.icon,home:a.home||b.home,eq:a.eq&&(a.eq.tt||a.eq.bd.length)?a.eq:b.eq||a.eq,hist:a.hist||b.hist,miss:a.miss||b.miss,autoSkip:a.autoSkip,theme:a.theme!==undefined?a.theme:b.theme,bn:a.bn!==undefined?a.bn:b.bn,bg:a.bg!==undefined?a.bg:b.bg,av:a.av||b.av,strm:a.strm,mjH:a.mjH,pubc:a.pubc||b.pubc};
  const m=mx(a,b);Object.assign(m,keep);
  // 詳細編：間違えた問題は国ごとにこの端末を優先（復習で消した分が戻らないように）。最高点は良いほう
  if(a.jmiss||b.jmiss)m.jmiss=Object.assign({},b.jmiss,a.jmiss);
  if(a.jrec||b.jrec){m.jrec=Object.assign({},b.jrec);for(const [k,r] of Object.entries(a.jrec||{})){const o=m.jrec[k];if(!o||r.b/r.m>=o.b/o.m)m.jrec[k]=r}}
  // 国別の成績 [出た数,正解数] は、出た数が多いほうを使う
  if(m.prof&&m.prof.c){const ca=a.prof&&a.prof.c||{},cb=b.prof&&b.prof.c||{};for(const k of Object.keys(m.prof.c)){const x=fixC(ca[k]),y=fixC(cb[k]);const z=!y||x&&x[0]>=y[0]?x:y;if(z)m.prof.c[k]=z;else delete m.prof.c[k]}}
  // 最高順位は小さいほう、月間ベストは正解数→タイムの順で良いほう
  for(const k of Object.keys(m.rec||{})){const r=[a,b].map(s=>s.rec&&s.rec[k]&&s.rec[k].b).filter(Boolean);if(r.length)m.rec[k].b=Math.min(...r)}
  for(const mo of Object.keys(m.rk2||{}))for(const e of Object.keys(m.rk2[mo])){const x=a.rk2&&a.rk2[mo]&&a.rk2[mo][e],y=b.rk2&&b.rk2[mo]&&b.rk2[mo][e];m.rk2[mo][e]=!y||x&&(x.s>y.s||x.s===y.s&&x.t<=y.t)?x:y}
  // タイムの記録は、速いほう
  for(const k of Object.keys(m.tm||{})){const v=[a,b].map(s=>s.tm&&s.tm[k]).filter(Boolean);if(v.length)m.tm[k]=Math.min(...v)}
  // 連勝は「最後に変わった時刻」が新しいほう、最高は多いほう
  if(a.ws&&b.ws){const n=(a.ws.t||0)>=(b.ws.t||0)?a.ws:b.ws;m.ws={r:n.r,f:n.f,t:n.t,p:a.ws.p,rm:Math.max(a.ws.rm,b.ws.rm),fm:Math.max(a.ws.fm,b.ws.fm)}}
  // 連続日数は「最後に遊んだ日」が新しいほうを使う
  if(a.sx&&b.sx){const n=(a.sx.dLast||"")>=(b.sx.dLast||"")?a.sx:b.sx;m.sx.dCur=n.dCur;m.sx.dLast=n.dLast;m.sx.fast=Math.min(a.sx.fast??99,b.sx.fast??99)}
  return m;
}
async function loadCloud(){
  const {db}=await GS.fb();const u=firebase.auth().currentUser;if(!isG(u))return;
  loading=true;cloudOk=false;
  try{const s=(await db.ref("users/"+u.uid).once("value")).val();
    if(s&&s.d){const c=JSON.parse(s.d),m=merge(JSON.parse(JSON.stringify(store)),c);
      // prof と sx はほかの場所でも使っているので、入れ物はそのままで中身だけ入れかえる（かえると、その後の記録が保存されない）
      for(const k of Object.keys(m)){if(["prof","sx","ws","mx","tm","cal","cm"].includes(k)&&store[k]){for(const j of Object.keys(store[k]))delete store[k][j];Object.assign(store[k],m[k])}else store[k]=m[k]}}
    cloudOk=true;
  }catch(e){console.warn(e);loading=false;return} // 読めなかったときは、預けた記録を上書きしない
  loading=false;save();cloudPut();GS.renderProf();GS.renderTitle();
}
async function gLogin(){
  if(gUser){if(confirm(`Googleアカウントからログアウトしますか？\nこの端末の記録はそのまま残ります。`)){await firebase.auth().signOut();gFlag("0");gUser="";location.reload()}return}
  try{
    await GS.fb();const prov=new firebase.auth.GoogleAuthProvider();const cur=firebase.auth().currentUser;
    try{await cur.linkWithPopup(prov)}
    catch(e){
      if(e&&(e.code==="auth/credential-already-in-use"||e.code==="auth/email-already-in-use")&&e.credential)await firebase.auth().signInWithCredential(e.credential);
      else throw e;
    }
    gFlag("1");await loadCloud();gUser="1";renderProf();rankAwards();toast("Googleでログインしました。記録はどの端末でも続きから遊べます","☁️");
  }catch(e){
    const c=e&&e.code||"";
    alert(c==="geo/ban"||c==="geo/busy"?GS.fbErr(e):c==="auth/operation-not-allowed"?"FirebaseでGoogleのログインがオンになっていません。":c==="auth/unauthorized-domain"?"Firebaseの「承認済みドメイン」にこのサイトのドメインを追加してください。":c==="auth/popup-blocked"||c==="auth/web-storage-unsupported"||/disallowed_useragent/.test(String(e&&e.message))?"このブラウザではGoogleのログインが使えません。ChromeやSafariで開いてください（LINEの中のブラウザでは使えません）。":c==="auth/popup-closed-by-user"||c==="auth/cancelled-popup-request"?"ログインをやめました。":"ログインできませんでした（"+c+"）");
  }
}
// 開いたときにFirebaseへつなぐのは、Googleでログイン中の人と、先月ランキングに参加した人（月に1回の順位の確認）だけ
// geo-g：1＝Googleでログイン中、0＝していない、なし＝前の版から来た人（1回だけつないで確かめる）
const gFlag=v=>{try{if(v===undefined)return localStorage.getItem("geo-g");localStorage.setItem("geo-g",v)}catch(e){}return null};
setTimeout(()=>{
  const g=gFlag(),cur=GS.mon(0),needG=g==="1"||(g===null&&store.prof&&store.prof.plays>0),needR=store.rkChk!==cur&&!!(store.rk2&&store.rk2[GS.mon(-1)]);
  if(!needG&&!needR){if(g===null)gFlag("0");if(store.rkChk!==cur){store.rkChk=cur;save()}return}
  GS.fb().then(async()=>{const u=firebase.auth().currentUser;gFlag(isG(u)?"1":"0");if(isG(u)){await loadCloud();gUser="1";renderProf();if(!store.tester){const d=new Date().toDateString();if(store.tChk!==d){store.tChk=d;save();tester()}}}rankAwards()}).catch(()=>{})},1500);

window.GSX={mini,calHTML,awN,awNm,wsBadge,tester,ev,look,rkTitle,renderProf,renderTitle:()=>{},sync,saved,toast,lvOf:()=>lvOf(S.xp)};
check();renderProf();{const h=document.getElementById("hCal");if(h)h.innerHTML=calHTML()}
})();
