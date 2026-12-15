// 息抜き：国の麻雀（4人）。国牌は1国1枚、字牌のかわりにボラード牌が7種類×4枚。3枚組×3＋2枚組の11枚で上がり
(function(){
const GS=window.GS,L=window.MINI.lib,{D,rng,shuffle,wait,put,get,ask,msg,ctl,score,fact,label,places,SND,isBot,chk,$,flagURL,escH,FX}=L,WC=window.WORLDC;
// ================= 牌のデータ =================
// 国 国旗の色（r赤 b青 g緑 y黄 w白 k黒 o橙） もよう（s星 c十字 t三色旗 m月、-なし） 地形（i島国 l内陸国 c海沿い） 文字（l ラテン c キリル a アラビア x その他）
const RAW=`al rk - c l|ad byr t l l|at rw - l l|be kyr t c l|ba byw s c l|bg wgr t c c|hr rwb t c l|cy wog - i x|cz wrb - l l|dk rw c c l|ee bkw t c l|fi wb c c l|fr bwr t c l|de kry t c l|gr bw c c x|hu rwg t l l|is bwr c i l|ie gwo t i l|it gwr t c l|lv rw - c l|li bry - l l|lt ygr t c l|lu rwb t l l|mt wr c i l|mc rw - c l|me ry - c l|nl rwb t c l|mk ry - l c|no rwb c c l|pl wr - c l|pt gry - c l|ro byr t c l|sm wb - l l|rs rbw t l c|sk wbr tc l l|si wbr t c l|es ry - c l|se by c c l|ch rw c l l|tr rw sm c l|ua by - c c|gb bwr c i l|by rgw - l c
ge wr c c x|bd gr - c x|bt yow - l x|kh brw - c x|in owgb t c x|id rw - i l|il wb s c x|jp wr - i x|jo kwgr s c a|kz by - l c|kg ry - l c|la rbw - l x|lb rwg - c a|my rwby sm c l|mn rby - l c|om wrg - c a|ph brwy s i l|qa rw - c a|ru wbr t c c|sg rw sm i l|kr wrbk - c x|lk yrgo - i x|tw rbw - i x|th rwb - c x|ae rgwk - c a|vn ry s c l|np rbw m l x|cn ry s c x|pk gw sm c a|iq rwkg t c a
bw bkw - l l|sz brykw - l l|gh rygk st c l|ke krgw - c l|ls bwgk t l l|mg wrg - i l|ng gw - c l|rw byg - l l|st gyrk s i l|sn gyr st c l|za rbgykw - c l|tn rw sm c a|ug kyrw - l l|na brgwy - c l|eg rwky t c a|ml gyr t l l|mu rbyg - i l|tz gykb - c l|ma rg s c a|dz gwr sm c a|et gyrb st l x|cm gry st c l|ci owg t c l|zm grko - l l|zw gyrkw s l l|mz gkyrw s c l
ca rw - c l|cr bwr - c l|do brw c i l|gt bw - c l|mx gwr t c l|us rwb s c l|pa wrb s c l|cu bwr s i l|jm gyk c i l|hn bw s c l|ni bw - c l|sv bw - c l|bs byk - i l|bz brw - c l|ht brw - i l|tt rwk - i l
au brw sc i l|nz brw sc i l|fj brwy c i l|pg rkyw s i l|ws rbw s i l|to rw c i l|sb bgyw s i l|vu rgky - i l
ar bw - c l|bo ryg t l l|br gybw s c l|cl wbr s c l|co ybr t c l|ec ybr t c l|pe rw - c l|uy bw - c l|py rwb t l l|ve ybr st c l|gy gyrkw - c l|sr gwry s c l`;
const LEFT=new Set("cy ie mt gb bd bt in id jp my sg lk th np pk bw sz ke ls mu za ug na tz zm zw mz jm bs tt au nz fj pg ws to sb gy sr".split(" "));
const EQ=new Set("ec co br id ke ug st".split(" ")),SOUTH=new Set("bw sz ls mg rw za na mu tz zm zw mz au nz fj pg ws to sb vu ar bo cl pe uy py".split(" "));
const BIG=new Set("ru ca us cn br au in ar kz mx id dz".split(" ")),MINIS=new Set("ad li mc sm mt lu sg mu st to".split(" "));
// 収録していない国の、陸でとなりの国（収録国は mini-data.js の n を使う）
const NX={ma:"dz es",dz:"ma tn ml",et:"ke",cm:"ng",ci:"gh ml",zm:"tz mz zw bw na",zw:"za bw mz zm",mz:"tz zm zw za sz",hn:"gt ni sv",ni:"hn cr",sv:"gt hn",bz:"mx gt",ht:"do",ve:"co br gy",gy:"ve br sr",sr:"gy br"};
// 3枚組に使う属性。大属性（RARE。数が少ない、めずらしい属性）は1つ同じなら1組、小属性（よくある属性）は2つ以上同じなら1組。
// 北半球・右側通行・ラテン文字・海沿い・ふつうの大きさ・国旗の色は、多すぎてすぐそろうので、組には使わない（役には使う）
const AT=[["eu","ヨーロッパ"],["as","アジア"],["af","アフリカ"],["na","北アメリカ・中米"],["sa","南アメリカ"],["oc","オセアニア"],["s","星の旗"],["c","十字の旗"],["t","三色旗"],["m","月の旗"],["i","島国"],["l","内陸国"],["L","左側通行"],["C","キリル文字"],["A","アラビア文字"],["S","南半球"],["E","赤道の国"],["B","巨大国"],["M","ミニ国家"]],BIT={};AT.forEach(([k],i)=>BIT[k]=1<<i);const RARE=BIT.m|BIT.E|BIT.B|BIT.M,same=m=>!!(m&(m-1)||m&RARE);
const T={};for(const x of RAW.split(/[|\n]/)){const [a,co,mk,te,sc]=x.split(" "),c=WC.by.get(a);const t=T[a]={a,ja:c.ja,reg:c.reg,co,mk:mk==="-"?"":mk,te,sc,left:LEFT.has(a),hemi:EQ.has(a)?"E":SOUTH.has(a)?"S":"N",size:BIG.has(a)?"B":MINIS.has(a)?"M":""};
  t.bit=BIT[c.reg];for(const k of t.mk)t.bit|=BIT[k];if(te!=="c")t.bit|=BIT[te];if(t.left)t.bit|=BIT.L;if(sc==="c")t.bit|=BIT.C;if(sc==="a")t.bit|=BIT.A;if(t.hemi!=="N")t.bit|=BIT[t.hemi];if(t.size)t.bit|=BIT[t.size]}
const CT=Object.keys(T),NB=new Set(),nb=(a,b)=>NB.has(a+b);
for(const a of CT){for(const b of D[a]?D[a].n:[])if(T[b]){NB.add(a+b);NB.add(b+a)}for(const b of (NX[a]||"").split(" "))if(T[b]){NB.add(a+b);NB.add(b+a)}}
// ボラード牌：[名前, 絵]
const post=(x,w)=>`<svg viewBox="0 0 48 40" aria-hidden="true"><path d="M8 37h32" stroke="#0f1a2c" stroke-width="3" stroke-linecap="round"/>${x}</svg>`,PB=(top,f,in_)=>post(`<path d="${top}" fill="${f}" stroke="#0f1a2c" stroke-width="2.600" stroke-linejoin="round"/>${in_}`);
const Z={Z1:["赤帯",PB("M18 36V8q6-7 12 0v28z","#fff",'<path d="M18 13h12v7H18z" fill="#e8453c"/>')],Z2:["黒ななめ",PB("M17 36V4h14v32z","#fff",'<path d="M17 18l14-8v9l-14 8z" fill="#16202f"/>')],Z3:["黄ポール",PB("M20 36V4h8v32z","#ffcc33",'<path d="M20 10h8v4h-8zM20 19h8v4h-8z" fill="#16202f"/>')],Z4:["青あたま",PB("M18 36V13q6-5 12 0v23z","#fff",'<circle cx="24" cy="9" r="7" fill="#2f6fc4" stroke="#0f1a2c" stroke-width="2.600"/>')],Z5:["しま石",PB("M13 36V14q11-10 22 0v22z","#fff",'<path d="M14 18h20v5H14zM14 28h20v5H14z" fill="#16202f"/>')],Z6:["矢羽",PB("M12 6h24v22H12zM22 28h4v8h-4z","#e8453c",'<path d="M16 10l8 7-8 7h5l8-7-8-7z" fill="#fff"/>')],Z7:["緑の丸",PB("M22 36V20h4v16z","#8a96a6",'<circle cx="24" cy="13" r="9" fill="#3aa56b" stroke="#0f1a2c" stroke-width="2.600"/><circle cx="24" cy="13" r="4" fill="#fff"/>')]};
const ZK=Object.keys(Z),isZ=t=>t[0]==="Z",name=t=>isZ(t)?Z[t][0]:T[t].ja;
const ALL=CT.concat(ZK);
const big=m=>AT.filter(([k])=>m&BIT[k]&&RARE&BIT[k]),small=m=>AT.filter(([k])=>m&BIT[k]&&!(RARE&BIT[k])); // 大属性・小属性に分ける
const ORD=Object.fromEntries(["eu","as","af","na","sa","oc"].map((r,i)=>[r,i])),sortT=h=>h.slice().sort((a,b)=>(isZ(a)?9:ORD[T[a].reg])-(isZ(b)?9:ORD[T[b].reg])||(a<b?-1:a>b?1:0));

// ================= 役の判定 =================
// 3枚組か：{k:"n" 隣国,"z" ボラード,"a" 属性, t:名前}
function tri(a,b,c){const z=isZ(a)+isZ(b)+isZ(c);if(z)return z===3&&a===b&&b===c?{k:"z",t:"同じボラード"}:null;if(nb(a,b)+nb(b,c)+nb(a,c)>=2)return {k:"n",t:"隣国つながり"};const m=T[a].bit&T[b].bit&T[c].bit;if(!same(m))return null;const B=big(m);return {k:"a",b:B.length>0,t:(B.length?B:small(m).slice(-2)).map(x=>x[1]).join("＋")}}
const okT=(a,b,c)=>{if(isZ(a)||isZ(b)||isZ(c))return a===b&&b===c;return same(T[a].bit&T[b].bit&T[c].bit)||nb(a,b)+nb(b,c)+nb(a,c)>=2};
const okP=(a,b)=>isZ(a)||isZ(b)?a===b:nb(a,b);
// 上がりの形をすべて調べる。cb(組の配列, 2枚組) が true を返したら、そこでやめる
function parts(h,need,cb){const n=h.length,used=new Array(n).fill(false),S=[];let P=null;
  const go=()=>{let i=0;while(i<n&&used[i])i++;if(i===n)return S.length===need&&P?cb(S,P):false;used[i]=true;
    for(let j=i+1;j<n;j++){if(used[j])continue;if(!P&&okP(h[i],h[j])){used[j]=true;P=[h[i],h[j]];if(go())return true;P=null;used[j]=false}
      if(S.length<need)for(let k=j+1;k<n;k++)if(!used[k]&&okT(h[i],h[j],h[k])){used[j]=used[k]=true;S.push([h[i],h[j],h[k]]);if(go())return true;S.pop();used[j]=used[k]=false}}
    used[i]=false;return false};return go()}
// 世界一周：6大陸の国＋ちがうボラード4種類＋どれか1枚が重なる
function worldTour(h){if(h.length!==11)return false;const r=new Set(),z=new Set();let nc=0;for(const t of h)if(isZ(t))z.add(t);else{nc++;r.add(T[t].reg)}return r.size===6&&z.size===4&&(nc===6||nc===7)}
const canWin=(h,nm)=>!nm&&worldTour(h)||parts(h,3-nm,()=>true);
const waits=(h,nm,seen)=>ALL.filter(x=>{if(seen&&seen[x]>=(isZ(x)?4:1))return false;if(!isZ(x)&&h.includes(x))return false;if(isZ(x)&&h.filter(y=>y===x).length===4)return false;return canWin(h.concat(x),nm)});
// 点数：[名前, 点, むずかしさ 1〜4]
function yaku(sets,pair){const all=sets.flat().concat(pair),c=all.filter(t=>!isZ(t)).map(t=>T[t]),Y=[["基本上がり",1000,1]],add=(n,p,l)=>Y.push([n,p,l]),ev=f=>c.length===all.length&&c.every(f),SK=sets.map(s=>tri(...s)),st=(f)=>s=>!isZ(s[0])&&s.every(x=>!isZ(x)&&f(T[x]));
  if(!c.length)return [["ボラードづくし",24000,4]];
  for(const [k,n] of [["r","赤い旗"],["b","青い旗"],["g","緑の旗"],["y","黄色い旗"]])if(ev(t=>t.co.includes(k)))add(n,1500,1);
  if(ev(t=>t.hemi==="N"))add("北半球づくし",1500,1);if(ev(t=>t.hemi==="S"))add("南半球づくし",2000,1);if(sets.some(st(t=>t.size==="M")))add("ミニ国家入り",1500,1);
  for(const [k,n] of [["s","★ 星の旗"],["c","✚ 十字の旗"],["t","三色旗"],["m","☾ 月の旗"]])if(ev(t=>t.mk.includes(k)))add(n,4000,2);
  if(ev(t=>t.reg===c[0].reg))add("大陸ひと色",4000,2);if(ev(t=>t.te==="i"))add("島国づくし",4000,2);if(ev(t=>t.left))add("左側通行づくし",4000,2);if(SK.every(x=>x&&x.k==="n"))add("隣国づくし",4000,2);
  if(sets.filter(st(t=>t.size==="B")).length>=2)add("巨大国家",8000,3);
  for(let i=0;i<3;i++){const o=sets.filter((_,j)=>j!==i);if(st(t=>t.hemi==="E")(sets[i])&&(st(t=>t.hemi==="N")(o[0])&&st(t=>t.hemi==="S")(o[1])||st(t=>t.hemi==="S")(o[0])&&st(t=>t.hemi==="N")(o[1]))){add("赤道ライン",8000,3);break}}
  const b=SK.filter(x=>x&&x.k!=="a").length;if(b)add(`隣国・ボラードの組 ×${b}`,500*b,1);return Y}
// いちばん点が高くなる分け方をえらぶ
function best(h,melds,riichi){let R=null;if(!melds.length&&worldTour(h))R={sets:[],pair:[],y:[["世界一周",24000,4]],p:24000};
  parts(h,3-melds.length,(S,P)=>{const s=melds.concat(S.map(x=>x.slice())),y=yaku(s,P),p=y.reduce((t,x)=>t+x[1],0);if(!R||p>R.p)R={sets:s,pair:P.slice(),y,p};return false});
  if(!R)return null;const man=R.y.some(x=>x[2]===4);if(!man)R.p=Math.min(16000,R.p);if(riichi){R.y.push(["リーチ",1000,1]);R.p+=1000}R.man=man;return R}
// 今の手を、できている組に分ける（画面の色分けと、CPUの考え用）。できるだけ多くの3枚組と2枚組を見つける
function group(h,nm){const n=h.length,used=new Array(n).fill(false);let B=null,S=[],P=null,left=4000;
  const val=()=>{let v=S.length*100+(P?55:0);const r=[];for(let i=0;i<n;i++)if(!used[i])r.push(h[i]);for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++){const a=r[i],b=r[j];if(isZ(a)||isZ(b)){if(a===b)v+=9}else if(nb(a,b))v+=8;else{let m=T[a].bit&T[b].bit,q=0;while(m){m&=m-1;q++}v+=q*1.5}}return v};
  const go=i=>{if(left--<0)return;while(i<n&&used[i])i++;if(i>=n){const v=val();if(!B||v>B.v)B={v,s:S.map(x=>x.slice()),p:P&&P.slice()};return}
    if(S.length<3-nm)for(let j=i+1;j<n;j++)if(!used[j])for(let k=j+1;k<n;k++)if(!used[k]&&okT(h[i],h[j],h[k])){used[i]=used[j]=used[k]=true;S.push([i,j,k]);go(i+1);S.pop();used[i]=used[j]=used[k]=false}
    if(!P)for(let j=i+1;j<n;j++)if(!used[j]&&okP(h[i],h[j])){used[i]=used[j]=true;P=[i,j];go(i+1);P=null;used[i]=used[j]=false}
    go(i+1)};go(0);return B||{v:0,s:[],p:null}}
// ---- そろいそうな役 ----
// h の中で、条件に合う組（3枚組 f3・2枚組 f2）をできるだけ多く作ったとき、あと何組たりないか。want＝必要な3枚組の数
function lack(h,want,f3,f2){const n=h.length,T3=[],T2=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){if(f2&&f2(h[i],h[j]))T2.push(1<<i|1<<j);for(let k=j+1;k<n;k++)if(f3(h[i],h[j],h[k]))T3.push(1<<i|1<<j|1<<k)}
  const goal=want+(f2?1:0);let B=0,left=6000;const pr=m=>f2&&T2.some(q=>!(q&m))?1:0;
  const go=(from,m,c)=>{const v=c+(c<=want?pr(m):0);if(v>B)B=v;if(c===want||B===goal||left--<0)return;for(let i=from;i<T3.length;i++)if(!(T3[i]&m)){go(i+1,m|T3[i],c+1);if(B===goal)return}};go(0,0,0);return goal-B}
// 返すもの：[{n:役の名前, l:あと何組, u:数え方, p:点}]。近い順、同じなら点の高い順
function hints(h,melds){const nm=melds.length,out=[],C=h.filter(t=>!isZ(t)),add=(n,l,p,u)=>{if(l<=1||l===2&&p>=4000)out.push({n,l,p,u:u||"組"})};
  if(!nm){const ev=(n,p,f)=>{const q=C.filter(t=>f(T[t]));if(q.length>=5)add(n,lack(q,3,okT,okP),p)};
    for(const [k,n] of [["r","赤い旗"],["b","青い旗"],["g","緑の旗"],["y","黄色い旗"]])ev(n,1500,t=>t.co.includes(k));
    ev("北半球づくし",1500,t=>t.hemi==="N");ev("南半球づくし",2000,t=>t.hemi==="S");
    for(const [k,n] of [["s","★ 星の旗"],["c","✚ 十字の旗"],["t","三色旗"],["m","☾ 月の旗"]])ev(n,4000,t=>t.mk.includes(k));
    for(const r of new Set(C.map(t=>T[t].reg)))ev(`大陸ひと色（${WC.RG[r]}）`,4000,t=>t.reg===r);
    ev("島国づくし",4000,t=>t.te==="i");ev("左側通行づくし",4000,t=>t.left);
    add("隣国づくし",lack(h,3,(a,b,c)=>!isZ(a)&&!isZ(b)&&!isZ(c)&&nb(a,b)+nb(b,c)+nb(a,c)>=2,okP),4000);
    const hm=k=>lack(C.filter(t=>T[t].hemi===k),1,okT);if(C.filter(t=>T[t].hemi==="E").length>=2)add("赤道ライン",hm("E")+hm("N")+hm("S"),8000);
    const rg=new Set(C.map(t=>T[t].reg)).size,zs=h.filter(isZ),zk=new Set(zs).size,d=6-rg+Math.max(0,4-zk)+(C.length>rg||zs.length>zk?0:1);if(d<=3)out.push({n:"世界一周",l:d,p:24000,u:"枚"})}
  const of=k=>C.filter(t=>T[t].size===k);if(of("B").length>=3)add("巨大国家",lack(of("B"),2,okT),8000);if(of("M").length>=2)add("ミニ国家入り",lack(of("M"),1,okT),1500);
  const zs=h.filter(isZ);if(zs.length+nm*3>=5)add("ボラードづくし",lack(zs,3-nm,okT,okP),24000);
  return out.sort((a,b)=>a.l-b.l||b.p-a.p)}
// CPU：捨てる牌をえらぶ
function think(h,nm,seen,lvl){let B=null;const ws={};for(const t of [...new Set(h)]){const i=h.indexOf(t),r=h.filter((_,k)=>k!==i),g=group(r,nm);let v=g.v+Math.random()*6;if(g.s.length+nm>=2){const w=waits(r,nm,seen);if(w.length){v+=80+w.length*3;ws[t]=w.length}}if(!B||v>B.v)B={v,t}}return {x:B.t,r:ws[B.t]||0}}

// ================= 画面 =================
const svgT=t=>isZ(t)?Z[t][1]:`<img src="${flagURL(t)}" alt="" draggable="false">`;
const tile=(t,x,tag)=>`<${tag||"div"} class="mjt${isZ(t)?" z":""}${x||""}" data-t="${t}">${svgT(t)}<b>${name(t)}</b></${tag||"div"}>`;
function info(t){if(isZ(t))return `<div class="mjin"><div class="mjih">${svgT(t)}<b>${name(t)}</b></div><p>ボラード牌（同じものが4枚ある）。同じ3枚で1組、同じ2枚で2枚組。ポンができる。</p></div>`;
  const c=T[t],CO={r:"赤",b:"青",g:"緑",y:"黄",w:"白",k:"黒",o:"オレンジ"},ns=CT.filter(b=>nb(t,b)).map(b=>T[b].ja);
  const B=big(c.bit),S=small(c.bit),l=[["旗の色",[...c.co].map(k=>CO[k]).join("・")],["そのほか",[c.hemi==="N"?"北半球":"",c.left?"":"右側通行",{l:"ラテン文字",x:"その国の文字"}[c.sc],c.te==="c"?"海沿い":"",c.size?"":"ふつうの大きさ"].filter(Boolean).join("・")],["陸でとなり",ns.join("・")||"なし"]];
  return `<div class="mjin"><div class="mjih">${svgT(t)}<b>${c.ja}</b></div><div class="mjat big"><h5>大属性<small>1つ同じなら3枚組</small></h5><p>${B.map(x=>`<i>${x[1]}</i>`).join("")||"<u>なし</u>"}</p></div><div class="mjat"><h5>小属性<small>2つ以上同じなら3枚組</small></h5><p>${S.map(x=>`<i>${x[1]}</i>`).join("")}</p></div><dl>${l.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl></div>`}
const GC=["#e8453c","#2f6fc4","#3aa56b","#c98a1b"];
const YK=[["易",[["基本上がり","形がそろえばOK",1000],["赤い旗・青い旗・緑の旗・黄色い旗","全部の国旗にその色が入っている",1500],["北半球づくし","全部が北半球の国",1500],["南半球づくし","全部が南半球の国",2000],["ミニ国家入り","ミニ国家だけの3枚組がある",1500],["隣国・ボラードの組","1組につき",500],["リーチ","あと1枚で宣言",1000]]],["中",[["★星の旗・✚十字の旗・三色旗・☾月の旗","全部の国旗にそのもよう",4000],["大陸ひと色","全部が同じ大陸",4000],["島国づくし・左側通行づくし","全部が同じ",4000],["隣国づくし","3枚組が全部、隣国つながり",4000]]],["難",[["巨大国家","巨大国だけの3枚組が2つ以上",8000],["赤道ライン","赤道の国の3枚組＋北だけの組＋南だけの組",8000]]],["役満",[["世界一周","6大陸の国＋ちがうボラード4種類＋どれか1枚が重なる",24000],["ボラードづくし","全部ボラード",24000]]]];
// 大属性・小属性の一覧（遊び方の説明に出す）
const cntA=k=>CT.filter(t=>T[t].bit&BIT[k]).length,chipA=ks=>ks.map(k=>`<i>${AT.find(x=>x[0]===k)[1]}<small>${cntA(k)}</small></i>`).join("");
const attrHTML=`<div class="mjar"><h4>3枚組になる属性</h4>
  <div class="mjat big"><h5>大属性<small>めずらしい属性。<b>1つ</b>同じなら3枚組</small></h5><p>${chipA(AT.map(x=>x[0]).filter(k=>RARE&BIT[k]))}</p><span>例：トルコ・チュニジア・パキスタン →「月の旗」が同じ → ○</span></div>
  <div class="mjat"><h5>小属性<small>よくある属性。<b>2つ以上</b>同じなら3枚組</small></h5><dl><dt>大陸</dt><dd>${chipA(["eu","as","af","na","sa","oc"])}</dd><dt>旗のもよう</dt><dd>${chipA(["s","c","t"])}</dd><dt>地形・場所</dt><dd>${chipA(["i","l","S"])}</dd><dt>通行・文字</dt><dd>${chipA(["L","C","A"])}</dd></dl><span>例：デンマーク・スイス・アイスランド →「ヨーロッパ」と「十字の旗」が同じ → ○<br>「ヨーロッパ」だけ同じ → ×</span></div>
  <div class="mjat non"><h5>組には使わない<small>役にだけ使う</small></h5><p><i>旗の色</i><i>北半球</i><i>右側通行</i><i>ラテン文字</i><i>海沿い</i><i>ふつうの大きさ</i></p></div>
  <p class="mjnt">小さい数字は、その属性をもつ国の数。牌を長く押すと、その国の大属性と小属性が見られます。</p></div>`;
const yakuHTML=`<details class="mjyk"><summary>役と点数の一覧</summary>${YK.map(([l,r])=>`<h4 class="l${l}">${l}</h4>${r.map(([n,d,p])=>`<div><b>${n}</b><span>${d}</span><em>${p.toLocaleString()}</em></div>`).join("")}`).join("")}</details>`;

window.MINI.add("mj",{nm:"国の麻雀",ds:"国旗の牌をそろえる、4人の麻雀",dom:true,four:true,art:'<svg viewBox="0 0 48 48"><rect x="5" y="9" width="17" height="30" rx="4" fill="#fff" stroke="#0f1a2c" stroke-width="3"/><rect x="26" y="9" width="17" height="30" rx="4" fill="#fff" stroke="#0f1a2c" stroke-width="3"/><circle cx="13.500" cy="24" r="5" fill="#e8453c"/><path d="M30 17h9v4h-9z" fill="#2f6fc4"/><path d="M30 27h9v4h-9z" fill="#e8453c"/></svg>',
  rule:["1枚引いて1枚すてる。3枚組を3つと、2枚組を1つ（合わせて11枚）そろえたら上がり","3枚組①：陸でつながる3か国（フランス→ドイツ→ポーランドなど）","3枚組②：同じ属性をもつ3か国。大属性（めずらしい属性）なら1つ、小属性（よくある属性）なら2つ以上同じでそろう。くわしくは下の表","3枚組③：同じボラード3枚","2枚組：陸でとなりの2か国か、同じボラード2枚","ほかの人がすてた牌でも上がれる（ロン）。ボラードは、2枚持っていればポンできる","あと1枚になったらリーチできる。点が増えるが、手は変えられなくなる","4局で25000点から始めて、点がいちばん多い人の勝ち。牌を長く押すと、属性が見られる","そろった組は、手牌の左に自動でならぶ。そろいそうな役も教えてくれる（設定でOFFにできる）"],
  more:attrHTML+yakuHTML,
  async play(m){
    const me=m.me,N=4,R0=rng(m.seed),first=R0()*4|0,pts=[25000,25000,25000,25000],lines=[],dom=$("mgDom"),od=[1,2,3].map(k=>(me+k)%4),nmOf=i=>i===me?"あなた":m.ps[i].name;
    score(m,pts.map(x=>x.toLocaleString()));let G=null,sel=null,ready=null,hint="",hintC={k:"",v:[]};
    // ---- かく ----
    const seenOf=()=>{const s={},a=t=>s[t]=(s[t]||0)+1;G.river.forEach(r=>r.forEach(x=>!x.c&&a(x.t)));G.meld.forEach(l=>l.forEach(x=>x.forEach(a)));return s};
    const seat=i=>{const r=G.river[i];return `<div class="mjs${i===me?" me":""}${G.turn===i?" turn":""}" data-i="${i}"><div class="mjn"><i class="lic">${window.LOOK.ic(m.ps[i].ic||"🌏")}</i><b>${escH(nmOf(i))}</b><em>${pts[i].toLocaleString()}</em>${G.ri[i]?'<u>リーチ</u>':""}${i!==me?`<s>${G.hand[i].length}枚</s>`:""}</div>${G.meld[i].length?`<div class="mjm">${G.meld[i].map(x=>x.map(t=>tile(t," s")).join("")).join('<span></span>')}</div>`:""}<div class="mjr">${r.map(x=>tile(x.t," s"+(x.r?" ri":"")+(x.c?" called":"")+(G.last===x?" last":""))).join("")}</div></div>`};
    const table=()=>{dom.innerHTML=`<div class="mjb"><div class="mjc"><span>第${G.r+1}局</span><b>のこり ${G.wall.length-G.pos}枚</b></div><div class="mjo">${od.map(seat).join("")}</div>${seat(me)}</div>`};
    const hand=(drawn,on)=>{const H0=drawn!=null?(()=>{const h=G.hand[me].slice();h.splice(h.lastIndexOf(drawn),1);return sortT(h)})():sortT(G.hand[me]),g=group(H0,G.meld[me].length),col={},end={},lab=[],H=[];
      // そろった組を左から順にならべて、のこりの牌はその右へ
      const put1=(x,c,t,b)=>{x.forEach(k=>{col[H.length]=c;H.push(H0[k])});end[H.length-1]=1;lab.push([c,t,b])};
      g.s.forEach((x,i)=>{const r=tri(...x.map(k=>H0[k]));put1(x,GC[i],r.t,r.b)});if(g.p)put1(g.p,GC[3],"2枚組");{const u=new Set(g.s.flat().concat(g.p||[]));H0.forEach((t,i)=>u.has(i)||H.push(t))}
      const w=ready&&ready.w,hk=G.hand[me].join()+G.meld[me].length;if(GS.store.mjH!==0&&!G.ri[me]&&hintC.k!==hk)hintC={k:hk,v:hints(G.hand[me],G.meld[me]).slice(0,innerWidth<900?2:3)};
      const yk=GS.store.mjH!==0&&!G.ri[me]&&hintC.v.length?`<div class="mjhn"><em>💡 ねらえる役</em>${hintC.v.map(y=>`<span>${y.l?`あと${y.l}${y.u}で `:"そろっています："}<b>${y.n}</b> ${y.p.toLocaleString()}点</span>`).join("")}</div>`:"";
      return `${yk}<div class="mjg">${lab.map(([c,t,b])=>`<i style="--c:${c}">${b?"<u>大</u>":""}${t}</i>`).join("")||"<span>まだ組がありません</span>"}</div><div class="mjh${on?" on":""}">${H.map((t,i)=>tile(t,"",'button').replace('class="',`style="--g:${col[i]||"transparent"}" class="${end[i]?"ge ":""}`)).join("")}${drawn!=null?tile(drawn," dr","button"):""}</div>${w&&w.length?`<p class="mjw">あと1枚！ 待ち：${w.slice(0,8).map(name).join("・")}${w.length>8?` など${w.length}種類`:""}</p>`:""}${hint?`<p class="mjw sub">${hint}</p>`:""}`};
    // 長押しで属性を出す
    const pop=t=>{let e=$("mjPop");if(!e){e=document.createElement("div");e.id="mjPop";$("mgp").append(e);e.onclick=()=>{e.hidden=true}}e.innerHTML=info(t);e.hidden=false};
    const press=el=>{let tm=0,long=false;el.addEventListener("pointerdown",e=>{const b=e.target.closest(".mjt");if(!b)return;long=false;clearTimeout(tm);tm=setTimeout(()=>{long=true;pop(b.dataset.t)},420)});for(const k of ["pointerup","pointerleave","pointercancel","pointermove"])el.addEventListener(k,e=>{if(k!=="pointermove"||e.movementX*e.movementX+e.movementY*e.movementY>30)clearTimeout(tm)});el.addEventListener("click",e=>{if(long){long=false;e.stopPropagation();e.preventDefault()}},true);el.addEventListener("contextmenu",e=>{const b=e.target.closest(".mjt");if(b){e.preventDefault();pop(b.dataset.t)}})};
    if(!dom.dataset.p){dom.dataset.p=1;press(dom);press($("mgCtl"))}
    const call=async(tx,i,k)=>{SND[k]();const e=document.createElement("div");e.className="mjcall "+k;e.innerHTML=`<b>${tx}</b><span>${escH(nmOf(i))}</span>`;$("mgp").append(e);setTimeout(()=>e.remove(),1100);await wait(m,900)};
    const setCtl=h=>{const el=ctl(h);return el};
    const idle=()=>setCtl(hand(null,false));
    // ---- 自分の番：すてる牌を決める ----
    const myTurn=(drawn,key)=>{const H=G.hand[me],nm=G.meld[me].length,win=drawn!=null&&canWin(H,nm),left=G.wall.length-G.pos;sel=null;hint="";
      const tp={};if(!G.ri[me])for(const t of new Set(H)){const r=H.slice();r.splice(r.indexOf(t),1);const w=waits(r,nm,seenOf());if(w.length)tp[t]=w}
      const canR=!G.ri[me]&&!nm&&left>=4&&Object.keys(tp).length>0;let rm=false;
      return ask(m,G.ri[me]&&!win?1.2:15,done=>{const draw=()=>{const el=setCtl(hand(drawn,!G.ri[me])+`<div class="mjbt">${win?'<button class="start" data-k="w">ツモ！ 上がる</button>':""}${canR?`<button class="start alt${rm?" on":""}" data-k="r">リーチ${rm?"：すてる牌をえらぶ":""}</button>`:""}<button class="start" data-k="d"${sel?"":" disabled"}>${sel?name(sel)+"をすてる":"すてる牌をえらぶ"}</button></div>`);
          el.querySelectorAll(".mjh .mjt").forEach(b=>{const t=b.dataset.t;if(t===sel&&!el.querySelector(".mjt.on"))b.classList.add("on");if(rm&&!tp[t])b.classList.add("dim");if(tp[t]&&canR)b.classList.add("tp");b.onclick=()=>{if(G.ri[me])return;if(rm&&!tp[t]){SND.ng();return}if(sel===t)return done({t:"d",x:t,r:rm&&tp[t]?1:0});sel=t;SND.pick();ready=tp[t]?{w:tp[t]}:null;hint=isZ(t)?"":`${T[t].ja}：${big(T[t].bit).map(x=>`<u class="mjb1">大 ${x[1]}</u>`).join("")}${small(T[t].bit).map(x=>x[1]).join("・")}`;draw()}});
          el.querySelectorAll(".mjbt button").forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(k==="w")done({t:"w"});if(k==="r"){rm=!rm;sel=null;SND.pick();draw()}if(k==="d"&&sel)done({t:"d",x:sel,r:rm&&tp[sel]?1:0})})};draw()},()=>win?{t:"w"}:{t:"d",x:drawn!=null?drawn:H[H.length-1],r:0})};
    const myCall=(t,ron,pon)=>ask(m,10,done=>{SND.pick();const el=setCtl(hand(null,false)+`<div class="mjbt"><span class="mjct">${tile(t," s")}</span>${ron?'<button class="start" data-k="r">ロン！ 上がる</button>':""}${pon?'<button class="start alt" data-k="p">ポン</button>':""}<button class="sub2" data-k="-">見送る</button></div>`);el.querySelectorAll(".mjbt button").forEach(b=>b.onclick=()=>done(b.dataset.k))},()=>ron?"r":"-");
    // ---- 1局 ----
    const round=async r=>{const rg=rng(m.seed+r*7717+13),wall=shuffle(CT.concat(...ZK.map(z=>[z,z,z,z])),rg).slice(0,100);
      G={r,wall,pos:0,hand:[[],[],[],[]],river:[[],[],[],[]],meld:[[],[],[],[]],ri:[0,0,0,0],turn:(first+r)%4,last:null};for(let i=0;i<40;i++)G.hand[i%4].push(wall[G.pos++]);sel=null;hint="";
      const tenpai=()=>{const H=G.hand[me],nm=G.meld[me].length;const w=H.length+nm*3===10?waits(H,nm,seenOf()):[];ready=w.length?{w}:null};
      SND.gong();tenpai();table();idle();msg(`第${r+1}局`,`${nmOf(G.turn)}から始まります`);FX.big(`第${r+1}局`,"cnt",1200);await wait(m,1400);
      let s=0,draw=true;
      const end=async(w,from,h,t)=>{const b=best(h,G.meld[w],G.ri[w]);const d=[0,0,0,0];if(from==null){const q=Math.ceil(b.p/300)*100;for(let i=0;i<4;i++)if(i!==w){d[i]-=q;d[w]+=q}}else{d[from]-=b.p;d[w]+=b.p}
        G.turn=w;table();await call(from==null?"ツモ！":"ロン！",w,"ron");if(w===me&&window.GSX){GSX.mini("mj1",1,"add");if(G.ri[w])GSX.mini("mj2",1);if(b.y.some(x=>x[0]==="大陸ひと色"))GSX.mini("mj3",1);if(b.man)GSX.mini("mj4",1)}
        for(let i=0;i<4;i++)pts[i]+=d[i];score(m,pts.map(x=>x.toLocaleString()));
        const o=document.createElement("div");o.className="mjwin"+(b.man?" man":"");const g=b.sets.length?b.sets.map(x=>`<div>${x.map(q=>tile(q,q===t?" hit":"")).join("")}<small>${tri(...x).t}</small></div>`).join("")+`<div>${b.pair.map(q=>tile(q,q===t?" hit":"")).join("")}<small>2枚組</small></div>`:`<div>${sortT(h).map(q=>tile(q,q===t?" hit":"")).join("")}</div>`;
        o.innerHTML=`<h2>${escH(nmOf(w))}の上がり</h2><div class="mjws">${g}</div><div class="mjwy"></div><p class="mjwp"></p><p class="mjwd"></p>`;$("mgp").append(o);ctl("");msg(`${nmOf(w)}の上がり`,from==null?"自分で引いて上がり（ツモ）":`${nmOf(from)}がすてた${name(t)}で上がり（ロン）`);SND.gong();await wait(m,900);
        for(const [n,p,l] of b.y.filter(x=>x[0]!=="基本上がり"||b.y.length<3)){o.querySelector(".mjwy").insertAdjacentHTML("beforeend",`<b class="l${l}">${n}<em>${p.toLocaleString()}</em></b>`);SND.yaku();if(l>=3)FX.shake(o,1);if(l===4){FX.big(n,"hapf",1600);GS.confetti(true)}await wait(m,l>=3?900:520)}
        o.querySelector(".mjwp").textContent=b.p.toLocaleString()+"点";w===me?SND.win():SND.put();o.querySelector(".mjwd").innerHTML=[0,1,2,3].filter(i=>d[i]).map(i=>`${escH(nmOf(i))} <b class="${d[i]>0?"up":""}">${d[i]>0?"＋":"−"}${Math.abs(d[i]).toLocaleString()}</b>`).join("　");
        lines.push(`第${r+1}局：${escH(nmOf(w))}　${b.y.slice().sort((x,y)=>y[2]-x[2]||y[1]-x[1])[0][0]}　${b.p.toLocaleString()}点`);await wait(m,3600);o.remove()};
      while(true){const p=G.turn;let dr=null;
        if(draw){if(G.pos>=wall.length){tenpai();table();idle();msg("流局","だれも上がれませんでした");FX.big("流局","cnt",1400);SND.put();lines.push(`第${r+1}局：流局`);await wait(m,2200);return}dr=wall[G.pos++];G.hand[p].push(dr);if(p===me)SND.tile()}
        table();let A;const nm=G.meld[p].length,key=`r${r}a${s}`;
        if(p===me){msg("あなたの番",dr!=null?`${name(dr)}を引きました`:"1枚すててください");A=await myTurn(dr,key);put(m,key,A)}
        else{idle();msg(`${nmOf(p)}の番`,"");if(isBot(m,p))await wait(m,620+Math.random()*500);A=await get(m,key,p,()=>{const H=G.hand[p];if(dr!=null&&canWin(H,nm))return {t:"w"};if(G.ri[p])return {t:"d",x:dr,r:0};const q=think(H,nm,seenOf());return {t:"d",x:q.x,r:q.r>=2&&!nm&&wall.length-G.pos>=8?1:0}})}
        if(A.t==="w"&&dr!=null&&canWin(G.hand[p],nm))return end(p,null,G.hand[p],dr);
        let x=A.x;if(!G.hand[p].includes(x)||G.ri[p])x=dr!=null?dr:G.hand[p][G.hand[p].length-1];G.hand[p].splice(G.hand[p].lastIndexOf(x),1);
        if(A.r&&!G.ri[p]&&!nm&&waits(G.hand[p],nm).length){G.ri[p]=1;G.last={t:x,r:1};G.river[p].push(G.last);sel=null;hint="";table();await call("リーチ！",p,"riichi")}else{G.last={t:x};G.river[p].push(G.last);SND.tile()}
        sel=null;hint="";if(p===me)tenpai();table();idle();
        // すてた牌に、ロンかポンができる人だけに聞く
        const q=[1,2,3].map(k=>(p+k)%4).map(i=>({i,ron:canWin(G.hand[i].concat(x),G.meld[i].length),pon:isZ(x)&&!G.ri[i]&&G.pos<wall.length&&G.hand[i].filter(t=>t===x).length>=2})).filter(o=>o.ron||o.pon);
        if(q.length){const ck=`r${r}c${s}`;const an=await Promise.all(q.map(async o=>{if(o.i===me){msg(`${nmOf(p)}が${name(x)}をすてました`,o.ron?"上がれます！":"ポンできます");const v=await myCall(x,o.ron,o.pon);put(m,ck,v);idle();return v}return get(m,ck,o.i,()=>{if(o.ron)return "r";const H=G.hand[o.i],a=group(H,G.meld[o.i].length).v,r2=H.slice();r2.splice(r2.indexOf(x),1);r2.splice(r2.indexOf(x),1);return group(r2,G.meld[o.i].length+1).v+100*(1)>=a-10&&Math.random()<.85?"p":"-"})}));chk(m);
          const ri=q.findIndex((o,k)=>o.ron&&an[k]==="r");if(ri>=0){const w=q[ri].i;G.last.c=1;return end(w,p,G.hand[w].concat(x),x)}
          const pi=q.findIndex((o,k)=>o.pon&&an[k]==="p");if(pi>=0){const w=q[pi].i;for(let k=0;k<2;k++)G.hand[w].splice(G.hand[w].indexOf(x),1);G.meld[w].push([x,x,x]);G.last.c=1;if(w===me)ready=null;G.turn=w;table();await call("ポン！",w,"pon");draw=false;s++;continue}}
        else await wait(m,p===me?260:120);
        G.turn=(p+1)%4;draw=true;s++}};
    try{for(let r=0;r<4;r++){await round(r);if(m.test)m.test.r=r}}finally{document.querySelectorAll("#mgp .mjwin,#mgp .mjcall,#mjPop").forEach(e=>e.remove())}
    const rk=places(pts);return {win:rk[me]>1?-1:rk.filter(x=>x===1).length>1?0:1,rank:rk[me],lines:[...lines,`最後の点：${pts[me].toLocaleString()}点`],card:{sub:`${pts[me].toLocaleString()}点`,rows:[0,1,2,3].sort((a,b)=>pts[b]-pts[a]).map(i=>[nmOf(i),pts[i].toLocaleString()])}};
  }});
Object.assign(window.MINI.test,{mj:{hints,lack,big,small,T,CT,ZK,nb,tri,canWin,waits,best,yaku,group,think,worldTour}});
})();
