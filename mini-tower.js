// 息抜き：国つみ（国の形を積む。物理の計算は lib/physics.min.js＝matter-js と poly-decomp、どちらもMIT）と、国カード（面積で勝負）
(function(){
const L=window.MINI.lib,{D,PI,rng,shuffle,POOL,SHAPES,nm,weight,fmtA,fmtP,drawC,thumb,wait,put,get,ask,msg,ctl,score,sfx,opp,$,flagURL,FX,chk}=L;
const byA=window.GS.byA;

// ================= 国つみ =================
const PW=300,FALL=170; // 台のはば。これより下に落ちたら負け
const size=a=>26+weight(a)*4.2; // √面積が何pxか
const shapes=new Map(),NV=14;
// 国の形を、くぼみのない小さい形に分けておく（物理の計算のため）
function parts(a){if(shapes.has(a))return shapes.get(a);const k=size(a)/100,s=D[a].s,v=[];for(let i=0;i<s.length;i+=2)v.push([s[i]*k,s[i+1]*k]);
  // 角を減らして、ごく小さいかけらは使わない（細かすぎると、計算がふるえて勝手にすべり出すため）
  const tri=(p,q,r)=>Math.abs((q[0]-p[0])*(r[1]-p[1])-(r[0]-p[0])*(q[1]-p[1]))/2;while(v.length>NV){let m=1e9,i0=0;for(let i=0;i<v.length;i++){const s=tri(v[(i+v.length-1)%v.length],v[i],v[(i+1)%v.length]);if(s<m){m=s;i0=i}}v.splice(i0,1)}
  const ar=p=>{let s=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];s+=p[i][0]*q[1]-q[0]*p[i][1]}return Math.abs(s/2)},all=ar(v);
  decomp.makeCCW(v);let ps=decomp.quickDecomp(v);ps=ps.filter(p=>p.length>2&&ar(p)>all*.025).map(p=>p.map(([x,y])=>({x,y})));shapes.set(a,ps);return ps}
function body(a,x,y,ang){const {Body,Bodies,Vertices}=Matter,o={friction:.8,frictionStatic:.6,restitution:0,frictionAir:.03,density:.0012,slop:.25},ps=parts(a).map(p=>{const q=p.map(v=>({x:v.x,y:v.y})),c=Vertices.centre(q);return Body.create(Object.assign({position:c,vertices:q},o))});
  const b=ps.length===1?ps[0]:Body.create(Object.assign({parts:ps},o));b.off={x:b.position.x,y:b.position.y};b.a=a;
  // 絵の中心（重心とほぼ同じ）が x,y に来るように置く
  Body.setAngle(b,ang||0);const c=Math.cos(ang||0),s=Math.sin(ang||0);Body.setPosition(b,{x:x+b.off.x*c-b.off.y*s,y:y+b.off.x*s+b.off.y*c});return b}
const pose=b=>{const c=Math.cos(b.angle),s=Math.sin(b.angle);return [b.position.x-(b.off.x*c-b.off.y*s),b.position.y-(b.off.x*s+b.off.y*c),b.angle]};
function world(st){const {Engine,Bodies,Composite}=Matter,e=Engine.create({positionIterations:12,velocityIterations:10});e.gravity.y=1;const fl=Bodies.rectangle(0,20,PW,40,{isStatic:true,friction:.9,frictionStatic:.6});Composite.add(e.world,fl);e.list=[];for(const [a,x,y,r] of st){const b=body(a,x,y,r);e.list.push(b);Composite.add(e.world,b)}return e}
const snap=e=>e.list.map(b=>{const p=pose(b);return [b.a,Math.round(p[0]*100)/100,Math.round(p[1]*100)/100,Math.round(p[2]*1e4)/1e4]});
const topOf=e=>Math.min(0,...e.list.map(b=>b.bounds.min.y));
const extent=(a,rot)=>{const k=size(a)/100,s=D[a].s,c=Math.cos(rot),q=Math.sin(rot);let mn=1e9,mx=-1e9;for(let i=0;i<s.length;i+=2){const y=(s[i]*q+s[i+1]*c)*k;mn=Math.min(mn,y);mx=Math.max(mx,y)}return [mn,mx]};
function drop(e,a,x,rot){const b=body(a,x,topOf(e)-26-extent(a,rot)[1],rot);e.list.push(b);Matter.Composite.add(e.world,b);return b}
// 1コマ進める。落ちたら "fall"、落ち着いたら "ok"
function step(e){for(const b of e.list)Matter.Body.setAngularVelocity(b,b.angularVelocity*.96);Matter.Engine.update(e,1000/60);e.n=(e.n||0)+1;if(e.list.some(b=>b.position.y>FALL))return "fall";
  const mv=e.list.some(b=>b.speed>.18||Math.abs(b.angularVelocity)>.004);e.q=mv?0:(e.q||0)+1;return e.n>50&&e.q>25||e.n>480?"ok":""}
function cpuDrop(st,a){const c=[];for(let i=0;i<7;i++){const x=(Math.random()-.5)*PW*.5,rot=Math.round(Math.random()*12)*PI/6;const e=world(st);drop(e,a,x,rot);let r="";while(!r)r=step(e);if(r==="ok")c.push([topOf(e)+Math.random()*25,x,rot])}
  // ときどき、よく考えずに置く
  const miss=.05+Math.min(.3,st.length*.016);if(!c.length||Math.random()<miss)return [(Math.random()-.5)*PW*.62,Math.round(Math.random()*12)*PI/6];c.sort((p,q)=>q[0]-p[0]);return [c[0][1],c[0][2]]}
window.MINI.add("tower",{nm:"国つみ",ds:"国の形を積んで、落としたら負け",art:'<svg viewBox="0 0 48 48"><path d="M6 42h36" stroke="#0f1a2c" stroke-width="5" stroke-linecap="round"/><path d="M11 40l3-11 12-3 11 6-2 8z" fill="#2fa894" stroke="#0f1a2c" stroke-width="3" stroke-linejoin="round"/><path d="M15 26l5-9 12 2 3 8z" fill="#ffcc33" stroke="#0f1a2c" stroke-width="3" stroke-linejoin="round"/><path d="M21 15l3-10 8 4-2 8z" fill="#e8453c" stroke="#0f1a2c" stroke-width="3" stroke-linejoin="round"/></svg>',
  rule:["かわりばんこに、国の形を台の上へ落として積む","左右に動かして、回して、「落とす」。20秒たつと自動で落ちる","自分の番で、どれか1つでも台から落ちたら負け","面積が大きい国ほど、形も大きくて重い"],
  async play(m){
    if(!window.Matter)await load("lib/physics.min.js?v=1.4.0");chk(m);
    const r=rng(m.seed),me=m.me,ot=opp(m),first=r()<.5?0:1,seq=[];while(seq.length<60)seq.push(...shuffle(SHAPES,r));
    let st=[],e=null,hold=null,cam=0;const cnt=[0,0];
    m.draw=(c,W,H,t,dt)=>{const z=Math.min(1.5,W/430,H/470),top=e?topOf(e):Math.min(0,...st.map(s=>s[2]-40)),want=Math.max(0,-top*z-(H*.42));cam+=(want-cam)*Math.min(1,dt*4);const cx=W/2,gy=H-70+cam;m.z=z;
      const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,"#8ec3e6");g.addColorStop(1,"#f2e7cf");c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle="rgba(255,255,255,.8)";for(let i=0;i<6;i++){const y=((i*150+cam*.7)%(H+120))-50,x=(i*211)%W;c.beginPath();c.ellipse(x,y,40,12,0,0,7);c.ellipse(x+20,y-8,22,11,0,0,7);c.fill()}
      c.fillStyle="#2a5f86";c.fillRect(0,gy+46,W,H);c.strokeStyle="#0f1a2c";c.lineWidth=3;c.beginPath();c.moveTo(0,gy+46);c.lineTo(W,gy+46);c.stroke();
      c.fillStyle="#d9cfb4";c.beginPath();c.roundRect(cx-PW/2*z,gy,PW*z,40*z,6);c.fill();c.stroke();c.fillStyle="#0f1a2c";c.fillRect(cx-PW*.18*z,gy+40*z,PW*.36*z,H);
      const ls=e?e.list.map(b=>[b.a,...pose(b)]):st;for(const [a,x,y,q] of ls)drawC(c,a,cx+x*z,gy+y*z,size(a)*z,q);
      if(hold){const y=topOf(e||{list:[]})-26-extent(hold.a,hold.rot)[1],yy=e?y:Math.min(0,...st.map(s=>s.t))-26-extent(hold.a,hold.rot)[1];c.setLineDash([5,7]);c.strokeStyle="rgba(15,26,44,.5)";c.lineWidth=2;c.beginPath();c.moveTo(cx+hold.x*z,gy+yy*z);c.lineTo(cx+hold.x*z,gy);c.stroke();c.setLineDash([]);drawC(c,hold.a,cx+hold.x*z,gy+yy*z,size(hold.a)*z,hold.rot,hold.me?1:.75)}
      c.font="900 14px 'M PLUS Rounded 1c',sans-serif";c.textAlign="left";c.lineWidth=5;c.strokeStyle="#fff";c.fillStyle="#0f1a2c";const tx=`${st.length}か国・高さ ${Math.round(-top/10)}m`;c.strokeText(tx,12,24);c.fillText(tx,12,24)};
    const cv=m.cv;const mv=ev=>{if(!hold||!hold.me||!(ev.buttons||ev.pointerType==="touch"))return;const b=cv.getBoundingClientRect();hold.x=Math.max(-PW*.75,Math.min(PW*.75,(ev.clientX-b.left-b.width/2)/(m.z||1)))};cv.onpointerdown=ev=>{try{cv.setPointerCapture(ev.pointerId)}catch(_){}mv(Object.assign({},{buttons:1,clientX:ev.clientX,pointerType:ev.pointerType}))};cv.onpointermove=mv;cv.onpointerup=null;
    for(let n=0;n<60;n++){
      const who=(first+n)%2,a=seq[n];e=world(st);hold={a,x:0,rot:0,me:who===me};let x,rot,fin=null;
      if(who===me){msg("あなたの番",`${nm(a)}（${fmtA(D[a].a)}）を積んでください`);
        await ask(m,20,done=>{const el=ctl(`<div class="mgtw"><button class="sub2" data-k="l" aria-label="左に回す">⟲ 左に回す</button><button class="sub2" data-k="r" aria-label="右に回す">右に回す ⟳</button></div><button class="start" id="mgGo">落とす</button>`);el.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{sfx("tap");hold.rot+=(b.dataset.k==="l"?-1:1)*PI/12});$("mgGo").onclick=()=>done(1)},()=>1);
        ctl("");x=hold.x;rot=hold.rot}
      else{msg("相手の番",`${nm(a)}（${fmtA(D[a].a)}）`);
        if(!m.rt){await wait(m,500);const q=cpuDrop(st,a);for(let i=0;i<24;i++){hold.x+=(q[0]-hold.x)*.16;hold.rot+=(q[1]-hold.rot)*.16;await wait(m,28)}x=hold.x=q[0];rot=hold.rot=q[1];await wait(m,250)}
        else{fin=await get(m,n);x=+fin.x||0;rot=+fin.r||0;hold.x=x;hold.rot=rot;await wait(m,350)}}
      hold=null;sfx("attack");drop(e,a,x,rot);let res="";while(!res){const t0=performance.now();res=step(e);await wait(m,Math.max(0,15-(performance.now()-t0)))}
      if(who===me&&m.rt)put(m,n,{x,r:rot,f:res==="fall"?1:0,s:snap(e)});
      if(fin){res=fin.f?"fall":"ok"} // 相手の番は、相手の画面の結果に合わせる（端末による小さなずれをなくす）
      if(res==="fall"){let k=0;sfx("ko");FX.shake($("mgSt"));while(k++<50){Matter.Engine.update(e,1000/60);await wait(m,15)}
        return {win:who===me?-1:1,lines:[`${n+1}か国目の${nm(a)}で、${who===me?"あなた":"相手"}がくずしました`,`積めた数：${st.length}か国`]}}
      st=fin&&Array.isArray(fin.s)?fin.s.filter(s=>D[s[0]]):snap(e);e=world(st);cnt[who]++;score(m,...cnt);sfx("hit2");await wait(m,250);
    }
    return {win:0,lines:["60か国を積みきりました。引き分けです"]};
  }});
function load(src){return new Promise((ok,ng)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=ng;document.head.append(s)})}

// ================= 国カード =================
// 場のカード：合う国は、強さが3倍になる（分け方は、その国の代表的な地形で決めた）
const FIELD={
  sea:{nm:"海",ic:"🌊",d:"島国と、海にかこまれた国",s:"jp ph id gb ie is nz mg lk cu do pr mt cy mu st sg gl fo bm vi gu as mp cw im tw au my dk gr it"},
  mt:{nm:"山",ic:"⛰️",d:"高い山がある国",s:"np bt ch at ad li pe bo ec co cl ge kg af pk it si me mk al ls rw no mx gt cn in tr ar"},
  des:{nm:"砂漠",ic:"🏜️",d:"砂漠がある国",s:"eg jo ae qa om tn bw na ml mn au il iq kz pk sn us mx cl pe cn za ps"},
  snow:{nm:"雪",ic:"❄️",d:"寒くて雪が多い国",s:"no se fi is gl ca ru ee lv lt kz mn by ua fo kg pl jp ch at us"}};
for(const k in FIELD)FIELD[k].s=new Set(FIELD[k].s.split(" "));
const RG={eu:"ヨーロッパ",as:"アジア",af:"アフリカ",na:"北アメリカ・中米",sa:"南アメリカ",oc:"オセアニア"};
// 手札：となりの国・同じ大陸が入りやすいように配る
function deal(r,ban){const P=POOL.filter(a=>!ban.has(a)),c=shuffle(P.filter(a=>D[a].n.some(b=>!ban.has(b))),r)[0],h=[c],reg=byA.get(c).reg,ad=l=>{const x=shuffle(l.filter(a=>!h.includes(a)&&!ban.has(a)),r)[0];if(x)h.push(x)};ad(D[c].n);ad(P.filter(a=>byA.get(a).reg===reg));while(h.length<5)ad(P);return shuffle(h,r)}
// 1回の勝負。c＝[自分,相手]の国、pre＝それまでに出した国、small＝小さいほうが勝ち
function judge(c,pre,f,small,all){
  const eff=[[],[]],pw=c.map((a,i)=>{let k=1;if(f&&FIELD[f].s.has(a)){k*=3;eff[i].push(`${FIELD[f].ic}場に合う ×3`)}
    const last=pre[i][pre[i].length-1];if(last&&D[last].n.includes(a)){k*=2;eff[i].push("🤝同盟コンボ ×2")}
    if(pre[i].filter(x=>byA.get(x).reg===byA.get(a).reg).length===2){k*=10;eff[i].push(`🌍${RG[byA.get(a).reg]||""}そろえ ×10`)}
    return small?D[a].a/k:D[a].a*k}); // 「小さいほうが勝ち」のときは、その分だけ小さくなる
  let w=pw[0]===pw[1]?-1:(pw[0]>pw[1])!==small?0:1,sp="";
  const so=all.slice().sort((a,b)=>D[a].a-D[b].a),mn=so[0],mx=so[so.length-1];
  if(!small&&c.includes(mn)&&c.includes(mx)){w=c.indexOf(mn);sp="⚡まさかの一撃！ いちばん小さい国が、いちばん大きい国をたおした"}
  else if(w>=0&&D[c[1-w]].p>=D[c[w]].p*10){w=1-w;sp="👥人口で逆転！ 人口が10倍以上"}
  return {w,eff,pw,sp};
}
const cardH=(a,x)=>`<div class="mgcd${x||""}" data-a="${a}"><img src="${flagURL(a)}" alt=""><b>${nm(a)}</b><p>面積 <em>${fmtA(D[a].a)}</em></p><p>人口 <em>${fmtP(D[a].p)}</em></p><p class="rg">${RG[byA.get(a).reg]||""}</p></div>`;
window.MINI.add("card",{nm:"国カード",ds:"手札5枚、面積で勝負",dom:true,art:'<svg viewBox="0 0 48 48"><rect x="7" y="12" width="20" height="29" rx="4" transform="rotate(-10 17 26)" fill="#ffcc33" stroke="#0f1a2c" stroke-width="3"/><rect x="21" y="9" width="20" height="29" rx="4" transform="rotate(8 31 24)" fill="#fff" stroke="#0f1a2c" stroke-width="3"/><path d="M31 15c4 0 6 3 5 6-1 4-5 8-5 8s-6-5-5-9c0-3 2-5 5-5z" fill="#e8453c"/></svg>',
  rule:["手札5枚から1枚ずつ同時に出す。面積が大きいほうが1点。5回で点が多いほうの勝ち","ときどき「小さいほうが勝ち」の回がある","場のカード：海・山・砂漠・雪。合う国は強さ3倍","同盟コンボ：すぐ前に出した国と、陸でとなりの国なら2倍","大陸そろえ：同じ大陸の3枚目は10倍","まさかの一撃：10枚の中でいちばん小さい国は、いちばん大きい国にだけ勝てる","人口で逆転：負けても、人口が相手の10倍以上ならひっくり返せる"],
  async play(m){
    const r=rng(m.seed),me=m.me,ot=opp(m),h0=deal(r,new Set()),h1=deal(r,new Set(h0)),hand=[h0,h1],all=h0.concat(h1),pre=[[],[]],pt=[0,0],lines=[];
    const fs=shuffle(["sea","mt","des","snow",""],r),sm=[0,1,2,3,4].map(()=>r()<.28);if(!sm.some(Boolean))sm[1+(r()*4|0)]=true;
    const dom=$("mgDom"),mh=()=>hand[me].filter(a=>!pre[me].includes(a));
    for(let k=0;k<5;k++){
      const f=fs[k],small=sm[k];
      const head=`<div class="mgf"><div class="mgfc ${f||"no"}"><i>${f?FIELD[f].ic:"🗺️"}</i><b>${f?FIELD[f].nm:"ふつうの場"}</b><span>${f?FIELD[f].d+"が強さ3倍":"場の効果なし"}</span></div><div class="mgfw${small?" sm":""}">${small?"小さいほうが勝ち":"大きいほうが勝ち"}</div></div>`;
      const hint=a=>{const o=[];if(f&&FIELD[f].s.has(a))o.push(FIELD[f].ic+"×3");const l=pre[me][pre[me].length-1];if(l&&D[l].n.includes(a))o.push("🤝×2");if(pre[me].filter(x=>byA.get(x).reg===byA.get(a).reg).length===2)o.push("🌍×10");return o.length?`<u>${o.join(" ")}</u>`:""};
      dom.innerHTML=head+`<div class="mgtb"><div class="mgsl">あなた</div><div class="mgvs">第${k+1}回</div><div class="mgsl">相手</div></div>`;
      msg("1枚えらんでください",pre[me].length?`前に出した国：${nm(pre[me][pre[me].length-1])}`:"");
      const a=await ask(m,30,done=>{const el=ctl(`<div class="mghd">${mh().map(x=>`<button class="mghb" data-a="${x}">${cardH(x)}${hint(x)}</button>`).join("")}</div>`);el.querySelectorAll(".mghb").forEach(b=>b.onclick=()=>{sfx("tap");done(b.dataset.a)})},()=>mh()[0]);
      put(m,k,a);ctl(`<div class="mghd off">${mh().filter(x=>x!==a).map(x=>`<div class="mghb">${cardH(x)}</div>`).join("")}</div>`);const sl=dom.querySelectorAll(".mgsl");sl[0].innerHTML=cardH(a," in");msg("相手を待っています…");
      let b=await get(m,k,()=>{const l=hand[ot].filter(x=>!pre[ot].includes(x));if(Math.random()<.25)return l[Math.random()*l.length|0];const sc=l.map(x=>{let q=1;if(f&&FIELD[f].s.has(x))q*=3;const p=pre[ot][pre[ot].length-1];if(p&&D[p].n.includes(x))q*=2;if(pre[ot].filter(y=>byA.get(y).reg===byA.get(x).reg).length===2)q*=10;return [small?-D[x].a/q:D[x].a*q,x]}).sort((p,q)=>q[0]-p[0]);return sc[Math.random()<.6?0:Math.min(1,sc.length-1)][1]});
      if(!hand[ot].includes(b)||pre[ot].includes(b))b=hand[ot].find(x=>!pre[ot].includes(x));
      sl[1].innerHTML='<div class="mgcd back"></div>';await wait(m,600);sl[1].innerHTML=cardH(b," in");sfx("hit2");
      const c=[];c[me]=a;c[ot]=b;const j=judge(c,pre,f,small,all);await wait(m,700);
      sl[0].insertAdjacentHTML("beforeend",`<div class="mgef">${j.eff[me].join("<br>")}</div>`);sl[1].insertAdjacentHTML("beforeend",`<div class="mgef">${j.eff[ot].join("<br>")}</div>`);if(j.eff[0].length||j.eff[1].length){sfx("attack");await wait(m,1100)}
      if(j.sp){FX.SFX.go();dom.insertAdjacentHTML("beforeend",`<div class="mgsp">${j.sp}</div>`);FX.shake($("mgSt"));await wait(m,1500)}
      pre[0].push(c[0]);pre[1].push(c[1]);if(j.w>=0)pt[j.w]++;score(m,...pt);const t=j.w<0?"引き分け":j.w===me?"あなたの勝ち！":"相手の勝ち";sfx(j.w===me?"correct":"wrong");sl[j.w===me?0:1].classList.add(j.w<0?"":"w");
      msg(t,`${nm(a)} ${fmtA(D[a].a)}　対　${nm(b)} ${fmtA(D[b].a)}`);lines.push(`${k+1}回目${small?"（小さいほうが勝ち）":""}：${nm(a)} 対 ${nm(b)}　${t}`);await wait(m,2200);
    }
    return {win:Math.sign(pt[me]-pt[ot]),lines};
  }});
Object.assign(window.MINI.test,{judge,deal,world,drop,step,snap,parts,FIELD});
})();
