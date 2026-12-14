// 見た目の部品：アイコン（100個）・バナー（40種類）・デザイン（5種類）と、使えるようになる条件
// app.js より先に読み込む。条件の判定は、gsx.js の記録（称号・レベル）を見て決める
(function(){
const esc=t=>String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// ---- 条件：["free"] / ["lv",数] / ["aw",称号のid] / ["ws",ランダム対戦の連勝] / ["rk",月間の順位] ----
const FREE=["free"],lv=n=>["lv",n],aw=id=>["aw",id],ws=n=>["ws",n],rk=n=>["rk",n];
const ICONS=[];const I=(v,c,nm)=>ICONS.push({v,c,nm:nm||""});
for(const e of ["🐼","🦊","🐯","🐸","🐧","🦉","🐙","🦁","🐨","🐳","🦄","🐻","🐰","🐱","🐶","🦖","🌏","🧭","✈️","🚗","🗺️","⭐","🔥","👑"])I(e,FREE);
[["🐹",2],["🐮",3],["🐷",4],["🐵",5],["🐔",6],["🦆",7],["🐺",8],["🦝",9],["🦓",10],["🦒",12],["🐘",14],["🦛",16],["🐪",18],["🦘",20],["🐊",22],["🐢",24],["🦎",26],["🐬",28],["🦈",30],["🐋",35],["🦚",40],["🦩",45],["🐲",50]].forEach(([e,n])=>I(e,lv(n)));
[["🚩","pflag"],["🚙","pplate"],["🔤","plang"],["🏙️","pcap"],["🗾","jperf"],["🚧","pfeat"],["🛣️","pfeat4"],["✨","cb5"],["💥","cb10"],["⚡","fast"],["💯","perf3"],["🏅","perf30"],["📒","new10"],["📚","new100"],["🗼","ok100"],["🛰️","ok1000"],["🌐","ok5000"],["📅","d3"],["🗓️","d7"],["🎖️","d30"],["🌟","dp"],["💎","dp30"],["✌️","b1"],["🎲","b10"],["⚔️","b50"],["🏆","b4"],["🛡️","bfull"]].forEach(([e,a])=>I(e,aw(a)));
[["🌋",5],["🌪️",10],["☄️",30]].forEach(([e,n])=>I(e,ws(n)));
[["🥇",1],["🥈",2],["🥉",3]].forEach(([e,n])=>I(e,rk(n)));
// ---- オリジナルの絵（20個）。64×64の線画に色をつけたもの ----
const D="#0f1a2c",s=(d,f,x)=>`<path d="${d}" fill="${f||"none"}" stroke="${D}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"${x||""}/>`,c=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${D}" stroke-width="3"/>`;
const ART={
a01:["赤いピン",FREE,"#bfe0f2",s("M32 8c-10 0-17 7-17 17 0 13 17 31 17 31s17-18 17-31c0-10-7-17-17-17z","#e8453c")+c(32,25,6.5,"#fff")],
a02:["ボラード",FREE,"#cfe8c4",s("M10 54h44")+s("M25 54V17l7-7 7 7v37z","#fff")+s("M25 24h14v9H25z","#e8453c")],
a03:["道",FREE,"#bfe0f2",s("M4 44h56v16H4z","#7fb069")+s("M26 22h12l14 38H12z","#5d6b7c")+`<path d="M32 27v5M32 38v7M32 51v8" stroke="#ffcc33" stroke-width="3.5"/>`],
a04:["電柱",FREE,"#ffe3a8",s("M32 8v50")+s("M16 17h32M20 27h24")+c(18,14,2.6,"#fff")+c(46,14,2.6,"#fff")+c(32,9,2.6,"#fff")+s("M2 22q14 8 14-5M48 17q0 13 14 5")],
a05:["撮影車",lv(5),"#cfe8c4",s("M30 24v-9")+c(30,11,5,"#1f6fd0")+s("M8 46V36l9-2 6-10h16l8 10 9 3v9z","#fff")+s("M25 28h11l5 7H21z","#9fd0ee")+c(19,47,6,"#3e4650")+c(45,47,6,"#3e4650")],
a06:["止まれ",lv(8),"#e3e9f1",s("M6 14h52L32 56z","#e8453c")+`<path d="M19 24h26" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`],
a07:["方位磁石",lv(11),"#ffe3a8",c(32,32,23,"#fff")+s("M32 14l7 18H25z","#e8453c")+s("M32 50l7-18H25z","#8fa3bd")],
a08:["カンガルー注意",lv(15),"#f6d7a4",s("M32 5l27 27-27 27L5 32z","#ffcc33")+`<path d="M40 16l3 5-4 5c4 5 3 12-2 16l5 3v3h-9l-2-6c-5 0-8 3-13 1 6-2 6-9 9-13 2-3 6-4 8-7z" fill="${D}"/>`],
a09:["ヤシの島",lv(19),"#a9ddf0",s("M8 52q24-14 48 0z","#f3d58a")+s("M31 47q4-14 1-24","none")+s("M32 23q-14-9-20 3 10-3 20-3zM32 23q14-9 20 3-10-3-20-3zM32 23q-7-12 3-17 4 8-3 17z","#3aa58f")],
a10:["雪山",lv(23),"#a9cdec",s("M4 54l19-34 9 14 7-9 21 29z","#6f86a8")+s("M16 33l7-13 8 13-5 3-4-4z","#fff")],
a11:["風車",lv(27),"#cfe8f5",s("M24 56l4-28h8l4 28z","#fff")+s("M32 26L14 10l-5 6zM32 26l18-16 5 6zM32 26l16 18 6-5zM32 26L16 44l-6-5z","#f0a531")+c(32,26,3.5,"#e8453c")],
a12:["鳥居",aw("jperf"),"#f9d6cf",s("M6 14q26 6 52 0l-2 8q-24 4-48 0z","#e8453c")+s("M13 31h38v6H13z","#e8453c")+s("M16 22h6v34h-6zM42 22h6v34h-6z","#e8453c")],
a13:["ピラミッド",aw("ok1000"),"#a9ddf0",s("M3 53L30 14l27 39z","#f0c56a")+s("M30 14l10 39h17z","#d39b3c")+s("M3 54h58")],
a14:["モアイ",aw("new100"),"#ffd9a8",s("M19 56l2-36q1-11 12-11t13 12l-1 10 4 6-5 4v15z","#8d95a3")+s("M24 25h9M38 25h6M35 28l3 11h-6M31 46h10")],
a15:["気球",aw("d7"),"#bfe0f2",s("M32 6c-12 0-19 8-19 18 0 9 8 15 13 20h12c5-5 13-11 13-20C51 14 44 6 32 6z","#e8453c")+s("M32 6c-6 4-7 28-3 38h6c4-10 3-34-3-38z","#ffcc33")+s("M26 48h12v9H26z","#b9804a")],
a16:["灯台",aw("b10"),"#24395c",s("M34 18l24-9v16z","#ffe68a")+s("M22 57l4-34h12l4 34z","#fff")+s("M25 33h14l1 9H24z","#e8453c")+s("M24 12h16v11H24z","#ffcc33")+s("M22 12l10-7 10 7z","#e8453c")],
a17:["パスポート",aw("ok5000"),"#e3e9f1",s("M14 6h36v52H14z","#8c2332")+c(32,27,10,"#ffcc33")+s("M22 27h20M32 17q-8 10 0 20M32 17q8 10 0 20")+`<path d="M22 46h20M25 51h14" stroke="#ffcc33" stroke-width="3"/>`],
a18:["対戦のピン",ws(10),"#ffd0ca",s("M21 11c-7 0-12 5-12 12 0 9 12 22 12 22s12-13 12-22c0-7-5-12-12-12z","#1f6fd0")+c(21,23,4.5,"#fff")+s("M43 17c-7 0-12 5-12 12 0 9 12 23 12 23s12-14 12-23c0-7-5-12-12-12z","#e8453c")+c(43,29,4.5,"#fff")],
a19:["金の地球儀",rk(1),"#fff0b8",c(32,27,18,"#ffcc33")+s("M14 27h36M32 9q-13 18 0 36M32 9q13 18 0 36")+s("M32 45v8M20 57h24l-4-5H24z","#c99a12")],
a20:["公認テスター",aw("tester"),"#d9ccf3",s("M25 8h14M28 8v17L14 49q-3 8 6 8h24q9 0 6-8L36 25V8","#fff")+s("M20 41h24l5 9q2 6-5 6H20q-7 0-5-6z","#7a4fc4")+c(28,48,2.4,"#fff")+c(37,45,2,"#fff")]};
for(const k in ART)I(k,ART[k][1],ART[k][0]);
const svg={};for(const k in ART)svg[k]=`<svg class="aic" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="15" fill="${ART[k][2]}"/>${ART[k][3]}</svg>`;
const ic=v=>svg[v]||esc(String(v||"🌏").slice(0,8));

// ---- バナー（名前の後ろの帯）：道の線・標識・海・地形など、地図と道の柄 ----
const BN=[];const B=(nm,bg,co,cond)=>BN.push({id:"b"+String(BN.length+1).padStart(2,"0"),nm,bg,co,c:cond});
const st=(a,...x)=>`repeating-linear-gradient(${a},${x.join(",")})`;
const K="#0f1a2c",W="#ffffff";
B("クリーム","#f6f1e4",K,FREE);B("紺の海","#24395c",W,FREE);B("赤いピン","#d93a31",W,FREE);B("案内標識","linear-gradient(#0b6b43,#0b6b43) padding-box",W,FREE);
B("センターライン",`linear-gradient(0deg,transparent 0 12%,#ffcc33 12% 20%,transparent 20%),#47505c`,W,lv(3));
B("路肩の白線",`linear-gradient(0deg,transparent 0 10%,#fff 10% 18%,transparent 18% 82%,#fff 82% 90%,transparent 90%),#47505c`,W,lv(5));
B("矢羽根",`${st("115deg","#fff 0 9px","#ffd7d2 9px 18px")}`,K,lv(7));
B("工事中",`linear-gradient(0deg,transparent 78%,#0f1a2c 78%),${st("120deg","#ffcc33 0 10px","#f4b400 10px 20px")}`,K,lv(9));
B("砂浜","linear-gradient(90deg,#f7e2b0 55%,#8ed0de)",K,lv(11));B("芝生",st("90deg","#7fb069 0 14px","#8fbe78 14px 28px"),K,lv(13));
B("さんご礁","linear-gradient(90deg,#0f8ea3,#59c7c0)",K,lv(16));B("氷河","linear-gradient(100deg,#e8f5fb 40%,#b7dcee 40% 70%,#8cc3e0 70%)",K,lv(19));
B("赤土の道","linear-gradient(0deg,#a6472b 30%,#c9663f 30%)",W,lv(22));B("夕焼け","linear-gradient(90deg,#f7a440,#e4572e 60%,#7c3558)",K,lv(26));
B("等高線",`repeating-radial-gradient(circle at 80% 120%,#e9efd8 0 7px,#b99f6d 7px 8px)`,K,lv(30));B("夜の高速","linear-gradient(90deg,#101b33 70%,#ffcc33 70% 72%,#101b33 72% 82%,#ffcc33 82% 84%,#101b33 84%)",W,lv(35));
B("オーロラ","linear-gradient(100deg,#12263f,#1f7a6c 45%,#5a3f8f)",W,lv(40));B("金の地図","linear-gradient(100deg,#e6b422,#fff0a8 45%,#d79b00)",K,lv(50));
B("国旗の赤白",st("90deg","#e8453c 0 12px","#f7837b 12px 24px"),K,aw("pflag"));B("ナンバープレート","linear-gradient(90deg,#1f4fb0 0 12%,#fff 12%)",K,aw("pplate"));
B("文字の練習帳",`linear-gradient(90deg,rgba(31,111,208,.22) 1px,transparent 1px) 0 0/14px 14px,linear-gradient(rgba(31,111,208,.22) 1px,transparent 1px) 0 0/14px 14px,#fff`,K,aw("plang"));
B("首都の夜景","radial-gradient(circle at 20% 70%,#ffcc33 1.5px,transparent 2px) 0 0/17px 13px,#27304f",W,aw("pcap"));B("日の丸","radial-gradient(circle at 88% 50%,#d7263d 0 9px,transparent 9.5px),#fff",K,aw("jperf"));
B("ボラード列",st("90deg","#e6ebf1 0 16px","#e8453c 16px 20px","#e6ebf1 20px 24px"),K,aw("pfeat"));B("道ばたの賢者",`linear-gradient(90deg,#0b6b43 25%,#1f4fb0 25% 50%,#a5361f 50% 75%,#5d6b7c 75%)`,W,aw("pfeat4"));
B("コンボの炎","linear-gradient(90deg,#ffcc33,#ff8a3c 50%,#ef5a42)",K,aw("cb10"));B("電光石火",`linear-gradient(112deg,#ffe27a 48%,#0f1a2c 48% 52%,#ffcc33 52%)`,K,aw("q1"));
B("三日月","radial-gradient(circle at 90% 46%,#27335c 0 7px,transparent 7.5px),radial-gradient(circle at 87% 50%,#ffe68a 0 9px,transparent 9.5px),#27335c",W,aw("d3"));
B("皆勤の桜","radial-gradient(circle,#f7a8bd 2.5px,transparent 3px) 0 0/18px 15px,#fff0f4",K,aw("d30"));B("今日の主役",st("45deg","#fff3c4 0 8px","#ffe48a 8px 16px"),K,aw("dp"));
B("初勝利の青","linear-gradient(90deg,#1f6fd0,#4a94ea)",K,aw("b1"));B("勝負師","conic-gradient(#e7ebf0 25%,#fff 0 50%,#e7ebf0 0 75%,#fff 0) 0 0/16px 16px",K,aw("b10"));
B("百戦錬磨",`linear-gradient(135deg,transparent 46%,#c9ced6 46% 54%,transparent 54%) 0 0/20px 20px,#5b2230`,W,aw("b50"));B("無傷の盾","linear-gradient(90deg,#c9d3df,#fff 50%,#aebccb)",K,aw("bfull"));
B("追い風",`${st("165deg","#b9e3f3 0 9px","#e7f6fb 9px 18px")}`,K,ws(3));B("連勝の嵐",`${st("165deg","#51407d 0 9px","#6b57a0 9px 18px")}`,W,ws(10));
B("銅の帯","linear-gradient(100deg,#b5713c,#e7b088 50%,#a5622f)",K,rk(3));B("銀の帯","linear-gradient(100deg,#9aa6b5,#eef2f6 50%,#8d99a8)",K,rk(2));B("王者の帯","linear-gradient(100deg,#c48a00,#fff3b0 35%,#ffcc33 60%,#c48a00)",K,rk(1));
B("テスターの紫",`${st("60deg","#7a4fc4 0 10px","#6a41b3 10px 20px")}`,W,aw("tester"));
const bnOf=id=>BN.find(b=>b.id===id);
// 名前にバナーをつける。id がなければ名前だけ
function nm(name,id){const b=bnOf(id);return b?`<span class="bnr" style="background:${b.bg};color:${b.co}">${esc(name)}</span>`:esc(name)}

// ---- デザイン（色）：スタンダード＋4種類 ----
const THEMES=[
 {id:"",nm:"スタンダード",note:"紺とクリームのステッカー",sw:["#1b2c47","#f6f1e4","#e8453c","#ffcc33"],c:FREE},
 {id:"sign",nm:"案内標識",note:"高速道路の緑の看板",sw:["#0b6b43","#ffffff","#e2571e","#ffd400"],c:lv(3)},
 {id:"mail",nm:"エアメール",note:"海をこえて届く封筒",sw:["#bcd9ee","#ffffff","#d6273a","#1d4e89"],c:aw("b1")},
 {id:"dusk",nm:"夕焼けドライブ",note:"日がしずむ海ぞいの道",sw:["#4a2545","#fff3ea","#e4572e","#ffb627"],c:aw("d3")},
 {id:"topo",nm:"地形図",note:"等高線の入った紙の地図",sw:["#dfe8d2","#fffef8","#c4472b","#3b8ea5"],c:["awn",5]}];

// ---- 条件の判定と説明 ----
function ok(cond){const G=window.GS,X=window.GSX;if(cond[0]==="free")return true;if(!G||!X)return false;const s=G.store,n=cond[1];
  if(s.tester&&cond[1]==="tester")return true;
  return cond[0]==="lv"?X.lvOf()>=n:cond[0]==="aw"?!!(s.aw&&s.aw[n]):cond[0]==="awn"?X.awN()>=n:cond[0]==="ws"?(s.ws&&s.ws.rm||0)>=n:cond[0]==="rk"?(s.rkAw||[]).some(r=>r.p<=n):false}
function how(cond){const n=cond[1];return cond[0]==="free"?"はじめから使えます":cond[0]==="lv"?`レベル${n}になる`:cond[0]==="aw"?`称号「${window.GSX&&GSX.awNm(n)||"？"}」をもらう`:cond[0]==="awn"?`称号を${n}個集める`:cond[0]==="ws"?`「誰かと」で${n}連勝する`:n===1?"月間ランキングで1位になる":`月間ランキングで${n}位以内に入る`}
// 新しく使えるようになったものを知らせる（最初の1回は、数えるだけ）
function check(){const G=window.GS;if(!G||!window.GSX)return;const s=G.store,first=!s.unl,seen=s.unl=s.unl||{};
  const ks=THEMES.map(t=>["t"+t.id,t.c,`新しいデザイン「${t.nm}」が使えるようになりました`,"🎨"]).concat(ICONS.map(i=>["i"+i.v,i.c]),BN.map(b=>["n"+b.id,b.c]));let ni=0,nb=0;const msg=[];
  for(const [k,c0,t,e] of ks)if(!seen[k]&&c0[0]!=="free"&&ok(c0)){seen[k]=1;if(t)msg.push([t,e]);else if(k[0]==="i")ni++;else nb++}
  if(ni||nb)msg.push([`新しい${[ni?`アイコン${ni}個`:"",nb?`バナー${nb}個`:""].filter(Boolean).join("と")}が使えるようになりました`,"🎁"]);
  if(msg.length){G.save(true);if(!first)msg.forEach((m,i)=>setTimeout(()=>GSX.toast(m[0],m[1]),3000+i*2700))}}
function theme(id){const t=THEMES.find(x=>x.id===id)||THEMES[0];if(t.id)document.documentElement.dataset.theme=t.id;else delete document.documentElement.dataset.theme;
  const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=t.id==="mail"?"#1d4e89":t.id==="topo"?"#5f6f47":t.sw[0]}
// 画面が出る前に、えらんだデザインを当てる
try{theme((JSON.parse(localStorage.getItem("kuniate-v2")||"{}")||{}).theme||"")}catch(e){}
window.LOOK={ICONS,BN,THEMES,ic,nm,ok,how,check,theme,esc};
})();
