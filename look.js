// 見た目の部品：アイコン・バナー（70種類）・デザイン（10種類）・背景（10種類）と、使えるようになる条件
// app.js より先に読み込む。条件の判定は、gsx.js の記録（称号・レベル）を見て決める
(function(){
const esc=t=>String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// ---- 条件：["free"] / ["lv",数] / ["aw",称号のid] / ["ws",ランダム対戦の連勝] / ["rk",月間の順位] ----
const FREE=["free"],lv=n=>["lv",n],aw=id=>["aw",id],ws=n=>["ws",n],rk=n=>["rk",n],ds=n=>["ds",n],ANY=["any"];
const ICONS=[];const I=(v,c,nm)=>ICONS.push({v,c,nm:nm||""});
for(const e of ["🐼","🦊","🐯","🐸","🐧","🦉","🐙","🦁","🐨","🐳","🦄","🐻","🐰","🐱","🐶","🦖","🌏","🧭","✈️","🚗","🗺️","⭐","🔥","👑"])I(e,FREE);
[["🐹",2],["🐮",3],["🐷",4],["🐵",5],["🐔",6],["🦆",7],["🐺",8],["🦝",9],["🦓",10],["🦒",12],["🐘",14],["🦛",16],["🐪",18],["🦘",20],["🐊",22],["🐢",24],["🦎",26],["🐬",28],["🦈",30],["🐋",35],["🦚",40],["🦩",45],["🐲",50]].forEach(([e,n])=>I(e,lv(n)));
[["🚩","pflag"],["🚙","pplate"],["🔤","plang"],["🏙️","pcap"],["🗾","jperf"],["🚧","pfeat"],["🛣️","pfeat4"],["✨","cb5"],["💥","cb10"],["⚡","fast"],["💯","perf3"],["🏅","perf30"],["📒","new10"],["📚","new100"],["🗼","ok100"],["🛰️","ok1000"],["🌐","ok5000"],["📅","d3"],["🗓️","d7"],["🎖️","d30"],["🌟","dp"],["💎","dp30"],["✌️","b1"],["🎲","b10"],["⚔️","b50"],["🏆","b4"],["🛡️","bfull"]].forEach(([e,a])=>I(e,aw(a)));
[["🌋",5],["🌪️",10],["☄️",30]].forEach(([e,n])=>I(e,ws(n)));
for(const [e,c] of [["🌱",ds(7)],["🌳",ds(30)],["🏰",ds(100)],["🈴",aw("mstamp")],["🌀",aw("mk3")],["🪂",aw("mt3")],["🃏",aw("mc2")],["🧱",aw("mw2")],["🧩",aw("mp1")],["🍡",aw("mm1")],["🀄",aw("mj4")],["🛫",aw("tr1")],["📮",aw("cm1")]])I(e,c);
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
const ic=v=>window.AVA&&AVA.is(v)?AVA.svg(v):svg[v]||esc(String(v||"🌏").slice(0,8));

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
// ---- v1.5.0 で足した30種類（むずかしいものが多め） ----
const uri=(w,h,x)=>'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+x+'</svg>')+'")';
B("トリコロール","linear-gradient(90deg,#1f4fb0 33.3%,#fff 33.3% 66.6%,#d7263d 66.6%)",K,aw("ok100"));B("北欧の十字","linear-gradient(90deg,transparent 16%,#ffcc33 16% 22%,transparent 22%),linear-gradient(0deg,#2f7fc4 40%,#ffcc33 40% 60%,#2f7fc4 60%)",K,lv(8));
B("ドット","radial-gradient(circle,#e8453c 3px,transparent 3.5px) 0 0/16px 14px,#fff",K,lv(4));B("チェックの旗","conic-gradient(#22262e 25%,#fff 0 50%,#22262e 0 75%,#fff 0) right/14px 14px,#fff",K,aw("b4"));
B("市松","conic-gradient(#1f6b5a 25%,#174f43 0 50%,#1f6b5a 0 75%,#174f43 0) 0 0/18px 18px",W,lv(12));B("青海波",uri(24,12,'<rect width="24" height="12" fill="#1d4e89"/><g fill="none" stroke="#bfe0f2" stroke-width="1.3"><circle cx="12" cy="12" r="11"/><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/><circle cx="0" cy="6" r="0"/></g>')+",#1d4e89",W,aw("jperf"));
B("麻の葉",uri(24,28,'<rect width="24" height="28" fill="#8c2332"/><path d="M12 0v28M0 7l24 14M24 7L0 21M0 7v14M24 7v14" stroke="#f7d9c4" stroke-opacity=".6" stroke-width="1.2" fill="none"/>')+",#8c2332",W,ds(7));B("迷彩",uri(60,30,'<rect width="60" height="30" fill="#7d8c4e"/><path d="M0 4q12-6 20 3t18 1 10 10-14 8-22 2-16 4-26-2zM44 0h16v9q-10 3-16-9z" fill="#4c5a30"/><path d="M8 18q8-4 14 3t-6 9H4zM36 22q10-6 20 0v8H34z" fill="#2f3822"/>'),W,lv(18));
B("星の海","radial-gradient(circle,#ffcc33 1.6px,transparent 2px) 0 0/14px 14px,#1f4fb0",W,aw("cflag"));B("サバンナ",uri(120,30,'<rect width="120" height="30" fill="#f0a531"/><circle cx="96" cy="16" r="9" fill="#e4572e"/><path d="M0 26h120v4H0z" fill="#5a3416"/><path d="M22 26V14M10 12q12-8 26 0z" stroke="#5a3416" stroke-width="2.5" fill="#5a3416"/>'),K,aw("tr2"));
B("アマゾン",uri(40,28,'<rect width="40" height="28" fill="#14523a"/><path d="M0 28Q4 8 20 4 18 22 0 28zM40 28Q36 12 24 10 26 24 40 28z" fill="#2f8f5b"/>'),W,aw("mk1"));B("南極の氷","linear-gradient(115deg,#e8f5fb 30%,#9fd0ee 30% 46%,#fff 46% 60%,#c6e4f3 60%)",K,aw("mm1"));
B("麻雀牌","linear-gradient(0deg,#1f8a5b 22%,#fffdf2 22%)",K,aw("mj1"));B("トランプ",uri(30,28,'<rect width="30" height="28" fill="#fff"/><path d="M15 6l6 8-6 8-6-8z" fill="#e8453c"/>'),K,aw("mc1"));
B("積み木","linear-gradient(90deg,#e8453c 0 25%,#ffcc33 0 50%,#3aa58f 0 75%,#1f6fd0 0)",W,aw("mw1"));B("パズル",uri(28,28,'<rect width="28" height="28" fill="#7fb7e0"/><path d="M14 0v9a4 4 0 1 1 0 8v11M0 14h9M19 14h9" stroke="#fff" stroke-width="1.6" fill="none"/>'),K,aw("mp1"));
B("消印",uri(90,30,'<rect width="90" height="30" fill="#f6f1e4"/><g fill="none" stroke="#8c2332" stroke-opacity=".6" stroke-width="1.6"><circle cx="66" cy="15" r="11"/><circle cx="66" cy="15" r="7"/><path d="M0 9q8-4 16 0t16 0 16 0M0 16q8-4 16 0t16 0 16 0M0 23q8-4 16 0t16 0 16 0"/></g>'),K,aw("cm1"));B("世界のスタンプ",uri(110,30,'<rect width="110" height="30" fill="#fffdf2"/><g fill="none" stroke-width="2"><circle cx="16" cy="15" r="10" stroke="#1f6fd0"/><path d="M36 6h24v18H36z" stroke="#e8453c"/><path d="M84 4l11 20H73z" stroke="#3aa58f"/></g>'),K,aw("cm2"));
B("稲妻",uri(70,30,'<rect width="70" height="30" fill="#1b2452"/><path d="M30 0L18 16h9l-7 14 20-18h-9l8-12z" fill="#ffd400"/>'),W,ws(5));B("青い炎","linear-gradient(0deg,#0b1a4a,#1f6fd0 55%,#9fe3ff)",W,ws(10));B("深海の光","radial-gradient(circle at 20% 40%,#5ff0e0 1.4px,transparent 2px) 0 0/23px 17px,linear-gradient(90deg,#04182e,#0a3c5c)",W,ws(10));
B("ネオンサイン","linear-gradient(#0c0a1f,#0c0a1f) padding-box,#0c0a1f;box-shadow:inset 0 0 0 2px #ff4fa3,inset 0 0 12px #35d6ff","#8ff0ff",lv(30));B("ホログラム","linear-gradient(100deg,#b8f2e6,#ffd6f0 30%,#d6e4ff 55%,#fff3b0 80%,#b8f2e6)",K,lv(45));
B("三十日の満月","radial-gradient(circle at 88% 50%,#fff6cf 0 10px,transparent 10.5px),linear-gradient(90deg,#141d3d,#33407a)",W,ds(30));B("ひと月の花丸",uri(40,28,'<rect width="40" height="28" fill="#fff5f0"/><g fill="none" stroke="#e8453c" stroke-width="2"><circle cx="20" cy="14" r="5"/><circle cx="20" cy="14" r="9" stroke-dasharray="5 2.500"/></g>'),K,aw("mstamp"));
B("百日のダイヤ","linear-gradient(120deg,#dff6ff 20%,#9fdcf5 20% 35%,#fff 35% 50%,#b5e6f7 50% 70%,#eafaff 70%)",K,ds(100));B("無敗の黒","linear-gradient(100deg,#0f1114,#3a3f47 48%,#15181c 52%,#0f1114)","#ffe38a",aw("bs20"));
B("歩く地図帳",uri(60,30,'<rect width="60" height="30" fill="#e7dcb8"/><path d="M0 10h60M0 20h60M15 0v30M30 0v30M45 0v30" stroke="#a88b54" stroke-opacity=".5"/><path d="M6 24q10-18 22-8t24-12" fill="none" stroke="#d9342b" stroke-width="2" stroke-dasharray="4 3"/>'),K,aw("ok5000"));
B("役満の金","linear-gradient(100deg,#7a1f2b 12%,#ffd95c 12% 16%,#a3202f 16% 84%,#ffd95c 84% 88%,#7a1f2b 88%)","#fff3b0",aw("mj4"));B("世界の覇者","linear-gradient(90deg,#e8453c,#f0a531,#ffcc33,#3aa58f,#1f6fd0,#7a4fc4)",W,ANY.concat("all"));
const bnOf=id=>BN.find(b=>b.id===id);
// 名前にバナーをつける。id がなければ名前だけ
function nm(name,id){const b=bnOf(id);return b?`<span class="bnr" style="background:${b.bg};color:${b.co};--bh:${b.co===K?"#fff":"#0f1a2c"}">${esc(name)}</span>`:esc(name)}

// ---- デザイン（色）：スタンダード＋4種類 ----
const THEMES=[
 {id:"",nm:"スタンダード",note:"紺とクリームのステッカー",sw:["#1b2c47","#f6f1e4","#e8453c","#ffcc33"],c:FREE},
 {id:"sign",nm:"案内標識",note:"高速道路の緑の看板",sw:["#0b6b43","#ffffff","#e2571e","#ffd400"],c:lv(3)},
 {id:"mail",nm:"エアメール",note:"海をこえて届く封筒",sw:["#bcd9ee","#ffffff","#d6273a","#1d4e89"],c:aw("b1")},
 {id:"dusk",nm:"夕焼けドライブ",note:"日がしずむ海ぞいの道",sw:["#4a2545","#fff3ea","#e4572e","#ffb627"],c:aw("d3")},
 {id:"topo",nm:"地形図",note:"等高線の入った紙の地図",sw:["#dfe8d2","#fffef8","#c4472b","#3b8ea5"],c:["awn",5]},
 {id:"neon",dk:1,nm:"ネオン東京",note:"黒い夜にネオンの光",sw:["#0b0a1a","#17142e","#ff4fa3","#35d6ff"],c:lv(30)},
 {id:"gold",dk:1,nm:"ゴールドマップ",note:"黒と金の古い地図",sw:["#14110b","#221c10","#e0b040","#fff0b8"],c:ANY},
 {id:"deep",dk:1,nm:"深海",note:"深い青と、光る線",sw:["#031625","#08283d","#22c7b8","#8ff5e6"],c:ws(10)},
 {id:"aurora",dk:1,nm:"オーロラ",note:"夜空に流れる緑と紫",sw:["#0d1430","#1a2146","#4be39a","#b07cf0"],c:ds(30)},
 {id:"champ",nm:"王者",note:"白と赤、表彰台の金",sw:["#a31220","#fffdf8","#d6202e","#f2c230"],c:rk(1)}];
// ---- 背景（10種類）。デザインの背景のかわりに敷く ----
const BGS=[{id:"",nm:"デザインのまま",c:FREE},{id:"grid",nm:"方眼の海図",c:FREE},{id:"lat",nm:"緯度と経度の線",c:lv(2)},{id:"contour",nm:"等高線",c:lv(6)},{id:"sticker",nm:"国旗のステッカー",c:aw("pflag")},{id:"old",nm:"古地図",c:aw("new100")},{id:"city",nm:"街の夜景",c:aw("pcap")},{id:"star",nm:"星空",c:ds(7)},{id:"stamp",nm:"パスポートのスタンプ",c:aw("cm1")},{id:"cloud",nm:"世界の雲",c:aw("tr1")},{id:"earth",nm:"宇宙から見た地球",c:ds(100)}];
function bg(id){const b=BGS.find(x=>x.id===id);if(b&&b.id)document.documentElement.dataset.bg=b.id;else delete document.documentElement.dataset.bg}

// ---- 条件の判定と説明 ----
function ok(cond){const G=window.GS,X=window.GSX;if(cond[0]==="free")return true;if(!G||!X)return false;const s=G.store,n=cond[1];
  if(s.tester&&cond[1]==="tester")return true;
  return cond[0]==="lv"?X.lvOf()>=n:cond[0]==="aw"?!!(s.aw&&s.aw[n]):cond[0]==="ds"?(s.sx&&s.sx.dMax||0)>=n:cond[0]==="any"?(cond[1]?!!(s.aw&&s.aw.call):["flag","plate","lang","bollard","road","sign","pole","cap"].some(m=>s.aw&&s.aw["c"+m])):cond[0]==="awn"?X.awN()>=n:cond[0]==="ws"?(s.ws&&s.ws.rm||0)>=n:cond[0]==="rk"?(s.rkAw||[]).some(r=>r.p<=n):false}
function how(cond){const n=cond[1];return cond[0]==="free"?"はじめから使えます":cond[0]==="lv"?`レベル${n}になる`:cond[0]==="aw"?`称号「${window.GSX&&GSX.awNm(n)||"？"}」をもらう`:cond[0]==="ds"?`今日の5問を${n}日続ける`:cond[0]==="any"?(n?"すべての編をコンプリートする":"どれかの編をコンプリートする"):cond[0]==="awn"?`称号を${n}個集める`:cond[0]==="ws"?`「誰かと」で${n}連勝する`:n===1?"月間ランキングで1位になる":`月間ランキングで${n}位以内に入る`}
// 新しく使えるようになったものを知らせる（最初の1回は、数えるだけ）
function check(){const G=window.GS;if(!G||!window.GSX)return;const s=G.store,first=!s.unl,seen=s.unl=s.unl||{};
  const ks=THEMES.map(t=>["t"+t.id,t.c,`新しいデザイン「${t.nm}」が使えるようになりました`,"🎨"]).concat(BGS.filter(b=>b.id).map(b=>["g"+b.id,b.c,`新しい背景「${b.nm}」が使えるようになりました`,"🖼️"]),ICONS.map(i=>["i"+i.v,i.c]),BN.map(b=>["n"+b.id,b.c]),window.AVA?AVA.items().map(a=>["a"+a.k,a.c]):[]);let ni=0,nb=0,na=0;const msg=[];
  for(const [k,c0,t,e] of ks)if(!seen[k]&&c0[0]!=="free"&&ok(c0)){seen[k]=1;if(t)msg.push([t,e]);else if(k[0]==="i")ni++;else if(k[0]==="a")na++;else nb++}
  if(ni||nb||na)msg.push([`新しい${[ni?`アイコン${ni}個`:"",nb?`バナー${nb}個`:"",na?`アバターの部品${na}個`:""].filter(Boolean).join("と")}が使えるようになりました`,"🎁"]);
  if(msg.length){G.save(true);if(!first)msg.forEach((m,i)=>setTimeout(()=>GSX.toast(m[0],m[1]),3000+i*2700))}}
function theme(id){const t=THEMES.find(x=>x.id===id)||THEMES[0];if(t.dk)document.documentElement.dataset.dark="1";else delete document.documentElement.dataset.dark;if(t.id)document.documentElement.dataset.theme=t.id;else delete document.documentElement.dataset.theme;
  const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=t.id==="mail"?"#1d4e89":t.id==="topo"?"#5f6f47":t.sw[0]}
// 画面が出る前に、えらんだデザインを当てる
try{theme((JSON.parse(localStorage.getItem("kuniate-v2")||"{}")||{}).theme||"");bg((JSON.parse(localStorage.getItem("kuniate-v2")||"{}")||{}).bg||"")}catch(e){}
window.LOOK={ICONS,BN,THEMES,BGS,bg,bnOf,ic,nm,ok,how,check,theme,esc};
})();
