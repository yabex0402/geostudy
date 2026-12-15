// 息抜き：ジオ・コンボ（2〜4人）。原案：kogayoshihiro「GeoCombo」（https://github.com/kogayoshihiro/GeoCombo、本人の許可をもらって作り直したもの）
// 国カード6枚を1列にならべ、同じ特徴がとなり合うと得点。カードの交換 → ならべかえ → 公開 を、2人・4人は4回、3人は3回くり返す
(function(){
const GS=window.GS,L=window.MINI.lib,{rng,shuffle,wait,put,get,all,ask,msg,ctl,score,label,places,SND,isBot,$,flagURL,escH,FX}=L,byA=GS.byA,store=GS.store;
// ================= データ =================
// 半球（N/S）・文字（l ラテン c キリル a アジアの文字 x そのほか）・英語圏（E）ごとの国。赤道をまたぐ国は、原案の分け方のまま
const RAW="Nl-:al ad at be ba hr cz dk ee fo fi fr de hu is it lv li lt lu mc me nl no pl pt ro sm sk si es se ch tr my vn st sn cr do gl gt mx co xk ax sj ml pm mq pa|Nc-:bg mk rs ua kz kg mn ru by|Nx-:cy gr il jo lb om ps qa ae tn ge af iq eg|NlE:ie im je mt gb ph sg gh ng ug ca cw pr us vi gu mp gi bm|Na-:bd bt kh jp la kr lk tw th mo np cn|NaE:in hk|Sl-:id mg ar bo br cl ec pe uy re py|SlE:bw sz ke ls rw za as au nz cc cx na mu tz fk|NxE:pk";
// 特徴：[名前, {値:[表示, スマホの短い表示, 基本点, 色]}]。基本点は、少ない値ほど高い（原案の自動バランスの式で、134か国から計算した）
const DIM=[["地域",{eu:["ヨーロッパ","欧州",8,"#2f6fc4"],as:["アジア","アジア",11,"#c98a1b"],af:["アフリカ","アフリカ",20,"#8a5a2b"],na:["北米","北米",26,"#7a4fc4"],sa:["南米","南米",35,"#2f9a5b"],oc:["オセアニア","大洋州",48,"#d0447c"]}],
 ["走る側",{R:["右側","右側",4,"#5f7288"],L:["左側","左側",13,"#d9632b"]}],
 ["半球",{N:["北半球","北",4,"#4a7fb0"],S:["南半球","南",17,"#1f9488"]}],
 ["文字",{l:["ラテン","ラテン",4,"#6b7280"],c:["キリル","キリル",26,"#b8322a"],x:["そのほか","その他",17,"#8a6d1f"],a:["アジアの文字","アジア",18,"#b04fa0"]}],
 ["英語",{"-":["非英語圏","非英語",5,"#7d8a6a"],E:["英語圏","英語圏",12,"#2456a8"]}]];
// 特殊役（25個）：同じグループの国がとなり合うとボーナス
const RAWR=`g 旧ソ連:ru ua by ee lv lt kz kg ge|北欧:dk no se fi is fo gl sj ax|スカンジナビア:dk no se|英連邦:gb mt cy in pk bd lk my sg au nz ca za bw sz ls ke ug tz rw na ng gh mu|EU:at be bg hr cy cz dk ee fi fr de gr hu ie it lv lt lu mt nl pl pt ro sk si es se re mq ax|アメリカ領:us pr gu mp as vi|イギリス領:gb gi bm fk im je|フランス領:fr re mq pm|オーストラリア領:au cx cc|中華圏:cn hk mo tw|旧ユーゴ:si hr rs me mk ba xk|アラブ連盟:eg iq jo lb om qa ae tn ps|ポルトガル語圏:pt br st mo|ミニ国家:ad li mc sm mt
f 北欧十字:dk no se fi is fo sj ax|ユニオンジャック:gb au nz bm fk|星条旗型:us my gr uy|赤白:jp ca ch dk at lv pl id mc sg pe gl tr tn hk qa ge|縦の三色:fr re pm it ie be ro ml ng sn pe mx gt ad ca mn af|横の三色:de nl lu ru hu bg lt ee at lv rs sk si hr es eg iq in gh ke ls bo co ec ar lb la py|三角形:cz ph pr jo za st mq ps|三日月:tr tn my sg pk cc np|太陽:ar uy kz kg ph tw na rw np mk|円:jp bd la gl|南十字:au nz br cx cc`;
const ROLE=[];RAWR.split("\n").forEach((l,g)=>l.slice(2).split("|").forEach(x=>{const [n,m]=x.split(":"),a=m.split(" ");ROLE.push({n,g,m:a,s:new Set(a),p:{3:32,4:27,5:24,6:21,7:19,8:18,9:17,10:16,11:15,17:11,24:9,28:8,30:8}[a.length]})}));
const V={};for(const x of RAW.split("|")){const [k,l]=x.split(":");for(const a of l.split(" ")){const c=byA.get(a);if(c)V[a]=[c.reg,c.drive,k[0],k[1],k[2],ROLE.map((r,i)=>r.s.has(a)?i:-1).filter(i=>i>=0)]}}
const DECK=Object.keys(V).sort(),MUL=[0,0,2,4,6,9,13.5],HAND=6,nm=a=>byA.get(a).ja;
const perms=[];(function f(p,r){if(!r.length){perms.push(p);return}r.forEach((x,i)=>f(p.concat(x),r.filter((_,j)=>j!==i)))})([],[0,1,2,3,4,5]);
// ================= 点数 =================
// ならび順の内訳：特徴ごとの [{s,e,v,p}]、役ごとの [{r,s,e,p}]
const pt=(b,n)=>Math.round(b*MUL[n]);
function runs(h){const d=DIM.map(([,o],k)=>{const l=[];for(let i=0;i<h.length;){const v=V[h[i]][k];let j=i+1;while(j<h.length&&V[h[j]][k]===v)j++;if(j-i>1)l.push({s:i,e:j-1,v,p:pt(o[v][2],j-i)});i=j}return l}),q=[];
  for(const r of rolesIn(h))for(let i=0;i<h.length;){if(!ROLE[r].s.has(h[i])){i++;continue}let j=i+1;while(j<h.length&&ROLE[r].s.has(h[j]))j++;if(j-i>1)q.push({r,s:i,e:j-1,p:pt(ROLE[r].p,j-i)});i=j}
  return {d,q,t:d.flat().concat(q).reduce((a,x)=>a+x.p,0)}}
// 手札に2枚以上ある役
const rolesIn=h=>{const c={};h.forEach(a=>V[a][5].forEach(r=>c[r]=(c[r]||0)+1));return Object.keys(c).filter(r=>c[r]>1).map(Number)};
const total=h=>runs(h).t;
// いちばん良いならべ方（6枚なので720通りを全部ためす）
function best(h){const n=h.length,rows=DIM.map(([,o],k)=>{const v=h.map(a=>V[a][k]);return [v,v.map(x=>o[x][2])]});for(const r of rolesIn(h))rows.push([h.map((a,i)=>ROLE[r].s.has(a)?1:-1-i),h.map(a=>ROLE[r].p)]);
  let b=-1,bp=null;for(const p of perms){let t=0;for(const [v,w] of rows){let i=0;while(i<n){const x=v[p[i]];let j=i+1;while(j<n&&v[p[j]]===x)j++;if(j-i>1)t+=pt(w[p[i]],j-i);i=j}}if(t>b){b=t;bp=p}}
  return {p:b,h:bp.map(i=>h[i])}}
// CPU：場のカードと交換して、いちばん点がのびる手をえらぶ。q は、てきとうな手をえらぶ割合（CPUの強さ）
const CQ=n=>/ソラ/.test(n)?.65:/ゲン/.test(n)?.12:.38; // ソラ＝見習い、ハル＝ふつう、ゲン＝本気
function think(h,mk,lq=.38){const b0=best(h).p,o=[];h.forEach(a=>mk.forEach(x=>{const p=best(h.map(y=>y===a?x:y)).p;if(p>b0)o.push([p,a,x])}));o.sort((a,b)=>b[0]-a[0]);
  if(o.length){const q=o[Math.random()<lq?Math.random()*o.length|0:0];return {t:"s",h:q[1],k:q[2]}}
  if(Math.random()<.5){let w=h[0],s=-1;for(const a of h){const p=total(best5(h.filter(y=>y!==a)));if(p>s){s=p;w=a}}return {t:"d",h:w}}return {t:"p"}}
const best5=h=>{let b=-1,r=h;for(const p of perms){if(p[5]!==5)continue;const q=[0,1,2,3,4].map(i=>h[p[i]]),t=total(q);if(t>b){b=t;r=q}}return r};
// ================= 絵 =================
const chip=(k,v,c)=>{const o=DIM[k][1][v];return `<i class="gcc ${c||""}" style="--c:${o[3]}"><u>${o[0]}</u><s>${o[1]}</s></i>`};
// カードを列、特徴を行にした表。o={k:"h"か"m"（押せる列）, sel, sc（点も出す）, hide（国旗だけ）, rel（役のなかまを光らせる）}
function grid(h,o){const R=o.sc?runs(h):null,n=h.length,rl=R?rolesIn(h).sort((a,b)=>ROLE[a].g-ROLE[b].g):[],cls=(l,i)=>{const r=l.find(x=>i>=x.s&&i<=x.e);return r?"on"+(i===r.s?" rs":"")+(i===r.e?" re":""):""};
  const head=h.map((a,i)=>`<button class="gch${o.sel===a?" sel":""}${o.rel&&o.rel.has(a)?" rel":""}${o.new===a?" new":""}" ${o.k?`data-${o.k}="${a}"`:"tabindex=-1"} data-a="${a}" data-i="${i}" aria-label="${o.hide?`${i+1}枚目の国旗`:escH(nm(a))}"><img src="${flagURL(a)}" alt="" draggable="false">${o.hide?"":`<b>${escH(nm(a))}</b>`}</button>`).join("");
  return `<div class="gcg${o.hide?" hide":""}${R?" sc":""}${o.k==="m"?" mk":""}" style="--n:${n}"><span></span>${head}${R?"<span></span>":""}${o.hide?"":DIM.map(([t],k)=>`<em>${t}</em>${h.map((a,i)=>chip(k,V[a][k],R?cls(R.d[k],i):"")).join("")}${R?`<strong>${R.d[k].reduce((a,x)=>a+x.p,0)||0}</strong>`:""}`).join("")
    +rl.map(r=>{const l=R.q.filter(x=>x.r===r);return `<em class="rl">${ROLE[r].n}</em>${h.map((a,i)=>ROLE[r].s.has(a)?`<i class="gcc rl ${cls(l,i)}" style="--c:#c8332a"><u>◆</u><s>◆</s></i>`:"<i></i>").join("")}<strong>${l.reduce((a,x)=>a+x.p,0)||0}</strong>`}).join("")}</div>`}
const info=a=>`<div class="mjin"><div class="mjih"><img src="${flagURL(a)}" alt=""><b>${nm(a)}</b></div><dl>${DIM.map(([t,o],k)=>`<dt>${t}</dt><dd>${o[V[a][k]][0]}（${o[V[a][k]][2]}点）</dd>`).join("")}<dt>役</dt><dd>${V[a][5].map(r=>`${ROLE[r].n}（${ROLE[r].p}点）`).join("・")||"なし"}</dd></dl></div>`;
const cntD=(k,v)=>DECK.filter(a=>V[a][k]===v).length;
// 点の表。fl＝役のなかまの国旗も出す
const legend=fl=>`<div class="gclg"><h4>特徴と基本点</h4><p>少ない特徴ほど点が高い。小さい数字は国の数</p>${DIM.map(([t,o],k)=>`<div class="gcld"><em>${t}</em><div>${Object.keys(o).map(v=>`<span style="--c:${o[v][3]}">${o[v][0]} <b>${o[v][2]}点</b><small>${cntD(k,v)}</small></span>`).join("")}</div></div>`).join("")}
  <h4>コンボの倍率</h4><p>同じ特徴が、とぎれずに何枚つながったか</p><div class="gcmu">${[2,3,4,5,6].map(n=>`<span>${n}枚<b>×${MUL[n]}</b></span>`).join("")}</div>
  <h4>特殊役（25個）</h4><p>同じグループの国がとなり合うとボーナス。倍率は上と同じ</p>${["国のグループ","国旗のにた国"].map((t,g)=>`<h5>${t}</h5><div class="gcro">${ROLE.filter(r=>r.g===g).map(r=>`<div><b>${r.n}</b><em>${r.p}点</em>${fl?`<p>${r.m.map(a=>`<img src="${flagURL(a)}" alt="${escH(nm(a))}" title="${escH(nm(a))}" loading="lazy">`).join("")}</p>`:`<small>${r.m.length}か国</small>`}</div>`).join("")}</div>`).join("")}</div>`;

window.MINI.add("geo",{nm:"ジオ・コンボ",ds:"国カードをならべて、特徴をつなぐ",dom:true,md:{t:"特徴の見せ方",o:["ふつう","国旗だけ"],d:["カードに特徴が書いてあります","国の名前と特徴は、公開までひみつ。国旗を覚える練習になります"]},art:'<svg viewBox="0 0 48 48"><g stroke="#0f1a2c" stroke-width="3"><rect x="3" y="10" width="15" height="22" rx="3.500" fill="#ffcc33"/><rect x="16.500" y="10" width="15" height="22" rx="3.500" fill="#fff"/><rect x="30" y="10" width="15" height="22" rx="3.500" fill="#3aa58f"/></g><path d="M7 39h34" stroke="#e8453c" stroke-width="6" stroke-linecap="round"/></svg>',
  rule:["国カードを6枚ずつ配る。1列にならべて、<b>同じ特徴がとなり合う</b>と得点","特徴は5つ：地域・走る側・半球・文字・英語圏。どの特徴も、同じならび順で数える","点は「基本点 × 倍率」。少ない特徴ほど基本点が高く、長くつながるほど倍率が上がる","順番に、手札1枚を「場のカード」と交換するか、すてて山札から引く。しなくてもよい。出したカードは場に残り、ほかの人も取れる（2人なら3回ずつ、3・4人なら2回ずつ）","交換が終わったら、全員同時にならべかえて公開。北欧や三日月の国旗など、同じグループがとなり合うと<b>特殊役</b>のボーナス","2人・4人は4ラウンド、3人は3ラウンド。合計点がいちばん多い人の勝ち","カードは、ドラッグか、2回タップ（動かすカード → 置きたい場所）で動かせる。長く押すと、くわしい特徴が見られる"],
  get more(){return `<details class="gcdt"><summary>点の表・特殊役の一覧</summary>${legend(true)}</details><p class="gccr">原案：kogayoshihiro『GeoCombo』</p>`},
  async play(m){
    const me=m.me,N=m.ps.length,RD=N===3?3:4,SW=N===2?3:2,hide=!!(m.opt&&m.opt.md),tot=m.ps.map(()=>0),lines=[],dom=$("mgDom"),box=$("mgCtl"),who=i=>i===me?"あなた":escH(m.ps[i].name);
    let G=null,ord=[],selH=null,selM=null,ph="idle",nw=null,cb=null,cx=null,bestMe=0,tm=0,dg=null,skip=false;
    // ---- かく ----
    const turn=p=>document.querySelectorAll("#mgSc .mgp").forEach(e=>e.classList.toggle("turn",+e.dataset.i===p));
    const rel=()=>{const a=selM||selH;return a&&!hide?new Set([...G.mk,...ord].filter(x=>x!==a&&V[x][5].some(r=>V[a][5].includes(r)))):null};
    const board=()=>{dom.innerHTML=`<div class="gcb"><div class="gct"><b>第${G.r+1}ラウンド</b><span>${ph==="ar"||G.q>=SW*N?"ならべかえ":`交換 ${Math.floor(G.q/N)+1}/${SW}`}</span><span>山札 ${G.pile.length}枚</span><button class="gclb" data-l="1">点の表</button></div><h3>場のカード</h3>${grid(G.mk,{k:"m",sel:selM,hide,rel:rel(),new:nw})}</div>`};
    const tip=()=>{const a=selM||selH;if(hide)return "";if(!a)return `<p class="gcti">カードを押すと、その国の役が出ます</p>`;const l=V[a][5].map(r=>{const n=ord.filter(x=>x!==a&&ROLE[r].s.has(x)).length;return `<b>${ROLE[r].n}</b>${n?`（手札に${n}枚）`:""}`});return `<p class="gcti">${nm(a)}の役：${l.join("・")||"なし"}</p>`};
    const bot=()=>{if(dg)return;const t=hide?"":`<div class="gcto">いまのならびで <b>${total(ord)}</b>点</div>`;
      const b=ph==="ex"?`<div class="mjbt"><button class="start" data-k="s"${selH&&selM?"":" disabled"}>${selH&&selM?"この2枚を交換":"手札と場を1枚ずつえらぶ"}</button><button class="start alt" data-k="d"${selH&&G.pile.length?"":" disabled"}>山札から引く</button><button class="sub2" data-k="p">パス</button></div>`:ph==="ar"?`<div class="mjbt"><button class="start" data-k="ok">このならびで決定</button></div>`:"";
      ctl(t+grid(ord,{k:"h",sel:selH,sc:!hide,hide,rel:rel(),new:nw})+tip()+b)};
    const draw=()=>{board();bot()};
    const move=(a,b)=>{const i=ord.indexOf(a),j=ord.indexOf(b);if(i<0||j<0||i===j)return;ord.splice(i,1);ord.splice(j,0,a);selH=null;SND.card();draw()};
    const pop=h=>{let e=$("mjPop");if(!e){e=document.createElement("div");e.id="mjPop";$("mgp").append(e);e.onclick=()=>{e.hidden=true}}e.innerHTML=h;e.hidden=false};
    // ---- さわったとき ----
    const tapH=a=>{if(ph==="done")return;if(ph==="ex"){selH=selH===a?null:a;SND.pick();return draw()}if(selH&&selH!==a)return move(selH,a);selH=selH===a?null:a;SND.pick();draw()};
    const tap=e=>{if(skip){skip=false;return}const b=e.target.closest("button");if(!b)return;if(b.dataset.l)return pop(`<div class="mjin gcpl">${legend(!hide)}</div>`);if(b.dataset.h)return tapH(b.dataset.h);if(b.dataset.m){if(ph==="done")return;selM=selM===b.dataset.m?null:b.dataset.m;SND.pick();return draw()}if(b.dataset.k&&!b.disabled&&cb)cb(b.dataset.k)};
    const down=e=>{const b=e.target.closest(".gch");skip=false;if(!b)return;clearTimeout(tm);tm=setTimeout(()=>{if(hide&&!b.closest(".gcrs"))return;skip=true;cx=dg=null;pop(info(b.dataset.a))},450);if(b.dataset.h&&ph!=="done")cx={a:b.dataset.h,x:e.clientX,y:e.clientY,el:b,id:e.pointerId}};
    const mv=e=>{if(!cx)return;if(!e.buttons&&!dg){cx=null;clearTimeout(tm);return}const dx=e.clientX-cx.x,dy=e.clientY-cx.y;if(!dg&&Math.hypot(dx,dy)>10){clearTimeout(tm);dg=cx;try{box.setPointerCapture(cx.id)}catch(_){}cx.el.classList.add("drag")}if(dg)dg.el.style.transform=`translate(${dx}px,${Math.max(-40,Math.min(40,dy))}px)`};
    const upp=e=>{clearTimeout(tm);const d=dg,c=cx;cx=dg=null;if(!d)return;skip=true;setTimeout(()=>{skip=false},60);d.el.style.transform="";d.el.classList.remove("drag");
      if(e.type==="pointerup"&&ph!=="done"){let t=null,q=1e9;box.querySelectorAll(".gch[data-h]").forEach(x=>{const r=x.getBoundingClientRect(),w=Math.abs(r.left+r.width/2-e.clientX);if(w<q){q=w;t=x.dataset.h}});if(t&&t!==c.a)return move(c.a,t)}bot()};
    const mn=e=>{if(e.target.closest(".gch"))e.preventDefault()},EV=[["click",tap],["pointerdown",down],["pointermove",mv],["pointerup",upp],["pointercancel",upp],["contextmenu",mn]];for(const el of [dom,box])EV.forEach(([k,f])=>el.addEventListener(k,f));
    const clean=()=>{clearTimeout(tm);for(const el of [dom,box])EV.forEach(([k,f])=>el.removeEventListener(k,f));const e=$("mjPop");if(e)e.remove()};
    // ---- 交換1回 ----
    const myEx=()=>ask(m,25,done=>{ph="ex";cb=k=>{if(k==="p")done({t:"p"});if(k==="s"&&selH&&selM)done({t:"s",h:selH,k:selM});if(k==="d"&&selH)done({t:"d",h:selH})};draw()},()=>({t:"p"}));
    const act=(p,A)=>{const h=G.hand[p],i=h.indexOf(A.h);nw=null;if(A.t==="s"&&i>=0&&G.mk.includes(A.k)){const j=G.mk.indexOf(A.k);h[i]=A.k;G.mk[j]=A.h;if(p===me)ord[ord.indexOf(A.h)]=A.k;nw=p===me?A.k:A.h;SND.card();return hide?"手札1枚と、場の1枚を交換":`${nm(A.h)}を出して、${nm(A.k)}を取った`}
      if(A.t==="d"&&i>=0&&G.pile.length){const x=G.pile.shift();h[i]=x;if(p===me){ord[ord.indexOf(A.h)]=x;nw=x}SND.tile();return p===me&&!hide?`${nm(A.h)}をすてて、${nm(x)}を引いた`:"1枚すてて、山札から引いた"}return "パス"};
    // ---- 1ラウンド ----
    const round=async r=>{const d=shuffle(DECK,rng(m.seed+r*9973+31)),hand=m.ps.map(()=>d.splice(0,HAND));G={r,q:0,hand,mk:d.splice(0,N+2),pile:d};ord=hand[me].slice();selH=selM=nw=null;ph="idle";draw();SND.gong();FX.big(`第${r+1}ラウンド`,"cnt",1200);const st=r%N;turn(-1);msg(`第${r+1}ラウンド`,`${st===me?"あなた":m.ps[st].name}から交換します`);await wait(m,1500);
      for(G.q=0;G.q<SW*N;G.q++){const p=(st+G.q)%N,key=`r${r}e${G.q}`;turn(p);let A;selM=null;
        if(p===me){msg("あなたの番",hide?"国旗を見て、交換するカードをえらんでください":"手札1枚と、場のカード1枚をえらんで交換");A=await myEx();ph="idle";cb=null;put(m,key,A)}
        else{ph="idle";draw();msg(`${who(p)}の番`,"待つあいだも、手札はならべかえられます");if(isBot(m,p))await wait(m,700+Math.random()*500);A=await get(m,key,p,()=>think(G.hand[p],G.mk,CQ(m.ps[p].name)))}
        const tx=act(p,A||{t:"p"});selH=selM=null;draw();msg(p===me?"交換しました":`${who(p)}`,tx);if(A&&A.t==="p"&&p===me)msg("パスしました","");await wait(m,p===me?500:1100)}
      // ならべかえ（全員同時）
      nw=null;turn(-1);ph="ar";msg("ならべかえ",hide?"同じ特徴の国がとなり合うように。点は公開までひみつ":"カードをドラッグするか、2回タップで動かす");
      const mine=await ask(m,45,done=>{cb=k=>k==="ok"&&done(ord.slice());draw()},()=>ord.slice());ph="done";cb=null;ord=mine.slice();selH=null;draw();msg("ほかの人を待っています…","");
      const o=await all(m,`r${r}a`,mine,i=>{const h=G.hand[i],b=best(h);if(Math.random()>CQ(m.ps[i].name))return b.h;let q=h,s=-1;for(let k=0;k<40;k++){const x=shuffle(h,Math.random),t=total(x);if(t>s){s=t;q=x}}return q});
      o.forEach((h,i)=>{const c=G.hand[i];if(!Array.isArray(h)||h.length!==HAND||new Set(h).size!==HAND||!h.every(a=>c.includes(a)))o[i]=c.slice()});
      // 公開
      const R=o.map(runs),mx=Math.max(...R.map(x=>x.t)),bs=best(o[me]),od=[me,...m.ps.map((_,i)=>i).filter(i=>i!==me)];dom.innerHTML=`<div class="gcrs"><h2>第${r+1}ラウンドの結果</h2></div>`;dom.scrollTop=0;ctl("");msg("公開！","");SND.gong();const W=dom.firstChild;
      for(const i of od){await wait(m,650);const e=document.createElement("section");e.className=R[i].t===mx?"top":"";e.innerHTML=`<header><i class="lic">${window.LOOK.ic(m.ps[i].ic||"🌏")}</i><b>${who(i)}</b><strong>${R[i].t}点</strong></header>${grid(o[i],{sc:1})}`;W.append(e);R[i].t===mx?SND.ally():SND.card();tot[i]+=R[i].t;score(m,tot)}
      if(bs.p>R[me].t)W.children[1].insertAdjacentHTML("beforeend",`<details class="gcbs"><summary>いちばん良いならべ方なら ${bs.p}点</summary>${grid(bs.h,{sc:1})}</details>`);else{W.children[1].insertAdjacentHTML("beforeend",'<p class="gcpf">⭐ いちばん良いならべ方です！</p>');FX.big("PERFECT!","win",1300)}
      bestMe+=bs.p===R[me].t?1:0;
      if(window.GSX){GSX.mini("gcp",R[me].t);if(bs.p===R[me].t)GSX.mini("gcb",1,"add")}
      const top=R.map((x,i)=>x.t===mx?i:-1).filter(i=>i>=0);lines.push(`第${r+1}ラウンド：${R[me].t}点（${1+R.filter(x=>x.t>R[me].t).length}位）`);msg(top.includes(me)?"このラウンドは1位！":`1位は${who(top[0])}`,"カードを長く押すと、くわしい特徴が見られます");
      await ask(m,40,done=>{cb=k=>k==="nx"&&done(1);ctl(`<div class="mjbt"><button class="start" data-k="nx">${r+1<RD?"次のラウンドへ":"結果へ"}</button></div>`)},()=>1);cb=null;ctl("");msg("ほかの人を待っています…","");await all(m,`r${r}n`,1,()=>1)};
    try{score(m,tot);for(let r=0;r<RD;r++){await round(r);if(m.test)m.test.r=r}}finally{clean()}
    const rk=places(tot),win=rk[me]>1?-1:rk.filter(x=>x===1).length>1?0:1;if(window.GSX&&win>0){GSX.mini("gcw",1,"add");if(hide)GSX.mini("gcf",1,"add")}
    return {win,rank:rk[me],lines:[...lines,`合計：${tot[me].toLocaleString()}点${bestMe?`　いちばん良いならべ方 ${bestMe}回`:""}`],card:{sub:`${tot[me].toLocaleString()}点${hide?"（国旗だけ）":""}`,rows:m.ps.map((_,i)=>i).sort((a,b)=>tot[b]-tot[a]).map(i=>[label(m,i),tot[i].toLocaleString()])}};
  }});
(window.MINI.test=window.MINI.test||{}).geo={V,ROLE,DIM,DECK,runs,total,best,think,MUL};
})();
