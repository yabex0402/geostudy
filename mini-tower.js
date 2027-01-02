// 息抜き：国つみ（国の形を積む。物理の計算は lib/physics.min.js＝matter-js と poly-decomp、どちらもMIT）と、国カード（面積で勝負）
(function(){
const L=window.MINI.lib,{D,PI,rng,shuffle,POOL,SHAPES,FIELD,nm,weight,fmtA,fmtP,drawC,wait,put,get,all,ask,msg,ctl,score,fact,label,places,SND,isBot,$,flagURL,FX,chk}=L;
const byA=window.GS.byA,TURN=PI/4; // 回す向きは45度ずつ（8方向）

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
function cpuDrop(st,a){const c=[];for(let i=0;i<7;i++){const x=(Math.random()-.5)*PW*.5,rot=(Math.random()*8|0)*TURN;const e=world(st);drop(e,a,x,rot);let r="";while(!r)r=step(e);if(r==="ok")c.push([topOf(e)+Math.random()*25,x,rot])}
  // ときどき、よく考えずに置く
  const miss=.05+Math.min(.3,st.length*.016);if(!c.length||Math.random()<miss)return [(Math.random()-.5)*PW*.62,(Math.random()*8|0)*TURN];c.sort((p,q)=>q[0]-p[0]);return [c[0][1],c[0][2]]}
window.MINI.add("tower",{nm:"国つみ",ds:"国の形を積んで、落としたら負け",art:'<svg viewBox="0 0 48 48"><path d="M6 42h36" stroke="#0f1a2c" stroke-width="5" stroke-linecap="round"/><path d="M11 40l3-11 12-3 11 6-2 8z" fill="#2fa894" stroke="#0f1a2c" stroke-width="3" stroke-linejoin="round"/><path d="M15 26l5-9 12 2 3 8z" fill="#ffcc33" stroke="#0f1a2c" stroke-width="3" stroke-linejoin="round"/><path d="M21 15l3-10 8 4-2 8z" fill="#e8453c" stroke="#0f1a2c" stroke-width="3" stroke-linejoin="round"/></svg>',
  rule:["順番に、国の形を台の上へ落として積む（2〜4人）","左右に動かして、45度ずつ回して、「落とす」。20秒たつと自動で落ちる","自分の番で、どれか1つでも台から落ちたら負け。ほかの全員の勝ち","面積が大きい国ほど、形も大きくて重い"],
  async play(m){
    if(!window.Matter)await load("lib/physics.min.js?v=1.8.5");chk(m);
    const r=rng(m.seed),me=m.me,N=m.ps.length,first=r()*N|0,seq=[];while(seq.length<60)seq.push(...shuffle(SHAPES,r));
    let st=[],e=null,hold=null,cam=0;const cnt=m.ps.map(()=>0);FX.tension=0;
    m.draw=(c,W,H,t,dt)=>{const z=Math.min(1.5,W/430,H/470),top=e?topOf(e):Math.min(0,...st.map(s=>s[2]-40)),want=Math.max(0,-top*z-(H*.42));cam+=(want-cam)*Math.min(1,dt*4);const cx=W/2,gy=H-70+cam;m.z=z;
      const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,"#8ec3e6");g.addColorStop(1,"#f2e7cf");c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle="rgba(255,255,255,.8)";for(let i=0;i<6;i++){const y=((i*150+cam*.7)%(H+120))-50,x=(i*211)%W;c.beginPath();c.ellipse(x,y,40,12,0,0,7);c.ellipse(x+20,y-8,22,11,0,0,7);c.fill()}
      c.fillStyle="#2a5f86";c.fillRect(0,gy+46,W,H);c.strokeStyle="#0f1a2c";c.lineWidth=3;c.beginPath();c.moveTo(0,gy+46);c.lineTo(W,gy+46);c.stroke();
      c.fillStyle="#d9cfb4";c.beginPath();c.roundRect(cx-PW/2*z,gy,PW*z,40*z,6);c.fill();c.stroke();c.fillStyle="#0f1a2c";c.fillRect(cx-PW*.18*z,gy+40*z,PW*.36*z,H);
      const ls=e?e.list.map(b=>[b.a,...pose(b)]):st;for(const [a,x,y,q] of ls)drawC(c,a,cx+x*z,gy+y*z,size(a)*z,q);
      if(hold){const y=topOf(e||{list:[]})-26-extent(hold.a,hold.rot)[1],yy=e?y:Math.min(0,...st.map(s=>s.t))-26-extent(hold.a,hold.rot)[1];c.setLineDash([5,7]);c.strokeStyle="rgba(15,26,44,.5)";c.lineWidth=2;c.beginPath();c.moveTo(cx+hold.x*z,gy+yy*z);c.lineTo(cx+hold.x*z,gy);c.stroke();c.setLineDash([]);drawC(c,hold.a,cx+hold.x*z,gy+yy*z,size(hold.a)*z,hold.rot,hold.me?1:.75)}
      c.font="900 14px 'M PLUS Rounded 1c',sans-serif";c.textAlign="left";c.lineWidth=5;c.strokeStyle="#fff";c.fillStyle="#0f1a2c";};
    const cv=m.cv;const mv=ev=>{if(!hold||!hold.me||!(ev.buttons||ev.pointerType==="touch"))return;const b=cv.getBoundingClientRect();hold.x=Math.max(-PW*.75,Math.min(PW*.75,(ev.clientX-b.left-b.width/2)/(m.z||1)))};cv.onpointerdown=ev=>{try{cv.setPointerCapture(ev.pointerId)}catch(_){}mv(Object.assign({},{buttons:1,clientX:ev.clientX,pointerType:ev.pointerType}))};cv.onpointermove=mv;cv.onpointerup=null;
    for(let n=0;n<60;n++){
      const who=(first+n)%N,a=seq[n],nx=label(m,(who+1)%N);document.querySelectorAll("#mgSc .mgp").forEach((x,i)=>x.classList.toggle("turn",i===who));fact([["🧱",`${st.length}か国`,`高さ ${Math.round(-Math.min(0,...st.map(q=>q[2]-30))/10)}m`],["⚖️",`重さ ${weight(a)}`,weight(a)>=7?"重くて大きい":weight(a)<4?"軽くて小さい":"ふつう"]]);e=world(st);hold={a,x:0,rot:0,me:who===me};let x,rot,fin=null;
      if(who===me){msg("あなたの番",`${nm(a)}を積んでください（次は${nx}）`);SND.pick();
        await ask(m,20,done=>{const el=ctl(`<div class="mgtw"><button class="sub2" data-k="l" aria-label="左に回す">⟲ 左に回す</button><button class="sub2" data-k="r" aria-label="右に回す">右に回す ⟳</button></div><button class="start" id="mgGo">落とす</button>`);el.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{SND.turn();hold.rot+=(b.dataset.k==="l"?-1:1)*TURN});$("mgGo").onclick=()=>done(1)},()=>1);
        ctl("");x=hold.x;rot=hold.rot}
      else{msg(`${label(m,who)}の番`,`${nm(a)}を積みます`);
        const bot=isBot(m,who)&&(!m.rt||m.rt.host);if(bot){await wait(m,500);const q=cpuDrop(st,a);for(let i=0;i<24;i++){hold.x+=(q[0]-hold.x)*.16;hold.rot+=(q[1]-hold.rot)*.16;await wait(m,28)}x=hold.x=q[0];rot=hold.rot=q[1];await wait(m,250)}
        else{fin=await get(m,`n${n}`,who,()=>{const q=cpuDrop(st,a),e2=world(st);drop(e2,a,q[0],q[1]);let r2="";while(!r2)r2=step(e2);return {x:q[0],r:q[1],f:r2==="fall"?1:0,s:snap(e2)}});x=+fin.x||0;rot=+fin.r||0;hold.x=x;hold.rot=rot;await wait(m,350)}}
      hold=null;drop(e,a,x,rot);let res="";while(!res){const t0=performance.now();res=step(e);await wait(m,Math.max(0,15-(performance.now()-t0)))}
      const mv={x,r:rot,f:res==="fall"?1:0,s:snap(e)};if(who===me&&m.rt)put(m,`n${n}`,mv);
      if(who!==me&&m.rt&&m.rt.host&&!fin){m.mv[`n${n}`]=[];m.mv[`n${n}`][who]=JSON.stringify(mv);m.rt.ref.child(`mv/n${n}/${m.ps[who].id}`).set(JSON.stringify(mv)).catch(()=>{})}
      if(fin){res=fin.f?"fall":"ok"} // 相手の番は、相手の画面の結果に合わせる（端末による小さなずれをなくす）
      if(res==="fall"){let k=0;SND.fall();FX.shake($("mgSt"));while(k++<50){Matter.Engine.update(e,1000/60);await wait(m,15)}
        if(window.GSX)GSX.mini("mwn",st.length);
        return {win:who===me?-1:1,title:N>2?(who===me?"くずした…":"セーフ！"):"",lines:[`${n+1}か国目の${nm(a)}で、${label(m,who)}がくずしました`,`積めた数：${st.length}か国`],card:{big:`${st.length}か国`,sub:who===me?"":"くずさずに勝ち"}}}
      st=fin&&Array.isArray(fin.s)?fin.s.filter(s=>D[s[0]]):snap(e);e=world(st);cnt[who]++;score(m,cnt);SND.put();FX.tension=st.length;await wait(m,250);
    }
    if(window.GSX)GSX.mini("mwn",60);return {win:0,lines:["60か国を積みきりました。引き分けです"]};
  }});
function load(src){return new Promise((ok,ng)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=ng;document.head.append(s)})}

// ================= 国カード =================
const RG={eu:"ヨーロッパ",as:"アジア",af:"アフリカ",na:"北アメリカ・中米",sa:"南アメリカ",oc:"オセアニア"};
// 手札10枚：となりの国・同じ大陸が入りやすいように配る
const HAND=10;
function deal(r,ban){const P=POOL.filter(a=>!ban.has(a)),h=[],ad=l=>{const x=shuffle(l.filter(a=>!h.includes(a)&&!ban.has(a)),r)[0];if(x)h.push(x);return x};
  const a=ad(P.filter(a=>D[a].n.some(b=>!ban.has(b)))),reg=byA.get(a).reg;ad(D[a].n);ad(P.filter(x=>byA.get(x).reg===reg));const b=ad(P.filter(x=>D[x].n.some(y=>!ban.has(y))));ad(D[b].n);ad(P.filter(x=>D[x].a<3000));while(h.length<HAND)ad(P);return shuffle(h,r)}
const small1=h=>h.reduce((x,y)=>D[y].a<D[x].a?y:x),big1=h=>h.reduce((x,y)=>D[y].a>D[x].a?y:x);
// 1回の勝負。c＝それぞれが出した国、pre＝それまでに出した国、small＝小さいほうが勝ち、hands＝それぞれの最初の手札
function judge(c,pre,f,small,hands){
  const eff=c.map(()=>[]),pw=c.map((a,i)=>{let k=1;if(f&&FIELD[f].s.has(a)){k*=3;eff[i].push(["field",FIELD[f].ic+"場に合う ×3"])}
    const last=pre[i][pre[i].length-1];if(last&&D[last].n.includes(a)){k*=2;eff[i].push(["ally","🤝同盟コンボ ×2"])}
    if(pre[i].filter(x=>byA.get(x).reg===byA.get(a).reg).length===2){k*=10;eff[i].push(["cont","🌍大陸そろえ ×10"])}
    return small?D[a].a/k:D[a].a*k}); // 「小さいほうが勝ち」のときは、その分だけ小さくなる
  const top=small?Math.min(...pw):Math.max(...pw),W=pw.map((v,i)=>v===top?i:-1).filter(i=>i>=0);let w=W.length>1?-1:W[0],sp=null;
  if(w>=0&&!small&&c[w]===big1(hands[w])){const k=c.map((a,i)=>i!==w&&a===small1(hands[i])?i:-1).filter(i=>i>=0).sort((x,y)=>D[c[x]].a-D[c[y]].a)[0];if(k!=null){sp=["crit","⚡まさかの一撃！",nm(c[k])+"が、"+nm(c[w])+"をたおした"];w=k}}
  if(w>=0&&!sp){const k=c.map((a,i)=>i!==w&&D[a].p>=D[c[w]].p*10?i:-1).filter(i=>i>=0).sort((x,y)=>D[c[y]].p-D[c[x]].p)[0];if(k!=null){sp=["people","👥人口で逆転！",nm(c[k])+"の人口は、"+nm(c[w])+"の10倍以上"];w=k}}
  return {w,eff,pw,sp};
}
const cardH=(a,x)=>`<div class="mgcd${x||""}" data-a="${a}"><img src="${flagURL(a)}" alt=""><b>${nm(a)}</b><p>面積 <em>${fmtA(D[a].a)}</em></p><p>人口 <em>${fmtP(D[a].p)}</em></p><p class="rg">${RG[byA.get(a).reg]||""}</p></div>`;
window.MINI.add("card",{nm:"国カード",ds:"手札10枚、面積で勝負",dom:true,art:'<svg viewBox="0 0 48 48"><rect x="7" y="12" width="20" height="29" rx="4" transform="rotate(-10 17 26)" fill="#ffcc33" stroke="#0f1a2c" stroke-width="3"/><rect x="21" y="9" width="20" height="29" rx="4" transform="rotate(8 31 24)" fill="#fff" stroke="#0f1a2c" stroke-width="3"/><path d="M31 15c4 0 6 3 5 6-1 4-5 8-5 8s-6-5-5-9c0-3 2-5 5-5z" fill="#e8453c"/></svg>',
  rule:["手札10枚から1枚ずつ、全員が同時に出す。面積がいちばん大きい国が1点。5回で点が多い人の勝ち","ときどき「小さいほうが勝ち」の回がある","場のカード：海・山・砂漠・雪。合う国は強さ3倍","同盟コンボ：すぐ前に出した国と、陸でとなりの国なら2倍","大陸そろえ：同じ大陸の3枚目は10倍","まさかの一撃：自分の手札でいちばん小さい国（⚡）は、相手が「手札でいちばん大きい国」で勝ちそうなときに、たおせる","人口で逆転：負けそうでも、人口が1位の国の10倍以上ならひっくり返せる"],
  async play(m){
    const r=rng(m.seed),me=m.me,N=m.ps.length,hand=[],ban=new Set();for(let i=0;i<N;i++){const h=deal(r,ban);hand.push(h);h.forEach(a=>ban.add(a))}const pre=hand.map(()=>[]),pt=hand.map(()=>0),lines=[],kinds=new Set();let crit=false;
    const fs=shuffle(["sea","mt","des","snow",""],r),sm=[0,1,2,3,4].map(()=>r()<.28);if(!sm.some(Boolean))sm[1+(r()*4|0)]=true;
    const dom=$("mgDom"),mh=()=>hand[me].filter(a=>!pre[me].includes(a)),od=[me,...m.ps.map((_,i)=>i).filter(i=>i!==me)],EF={field:"field",ally:"ally",cont:"cont",crit:"crit",people:"people"};
    const same=(i,x)=>pre[i].filter(y=>byA.get(y).reg===byA.get(x).reg).length===2;
    const fxOn=(el,k,ic)=>{SND[EF[k]]();el.classList.add("fx-"+k);const b=document.createElement("div");b.className="mgfxb "+k;b.innerHTML=Array.from({length:k==="cont"?12:7},(_,i)=>`<i style="--a:${i*(360/(k==="cont"?12:7))}deg;--d:${i*25}ms">${ic}</i>`).join("");el.append(b);setTimeout(()=>b.remove(),1200)};
    for(let k=0;k<5;k++){
      const f=fs[k],small=sm[k];fact();
      const head=`<div class="mgf"><div class="mgfc ${f||"no"}"><i>${f?FIELD[f].ic:"🗺️"}</i><b>${f?FIELD[f].nm:"ふつうの場"}</b><span>${f?FIELD[f].d+"<wbr>が強さ3倍":"場の効果なし"}</span></div><div class="mgfw${small?" sm":""}"><i>${small?"🐜":"🐘"}</i>${small?"小さいほうが勝ち":"大きいほうが勝ち"}</div></div>`;
      const hint=a=>{const o=[];if(f&&FIELD[f].s.has(a))o.push(FIELD[f].ic+"×3");const l=pre[me][pre[me].length-1];if(l&&D[l].n.includes(a))o.push("🤝×2");if(same(me,a))o.push("🌍×10");if(!small&&a===small1(hand[me]))o.push("⚡");return o.length?`<u>${o.join(" ")}</u>`:""};
      dom.innerHTML=head+`<div class="mgtb n${N}">${od.map(i=>`<div class="mgsw"><em style="--pc:${i===me?"var(--yel)":"#fff"}">${i===me?"あなた":window.LOOK.esc(m.ps[i].name)}</em><div class="mgsl" data-i="${i}"></div></div>`).join("")}</div>`;
      msg(`第${k+1}回：1枚えらんでください`,pre[me].length?`前に出した国：${nm(pre[me][pre[me].length-1])}`:"");
      const a=await ask(m,30,done=>{const el=ctl(`<div class="mghd">${mh().map(x=>`<button class="mghb" data-a="${x}">${cardH(x)}${hint(x)}</button>`).join("")}</div>`);el.querySelectorAll(".mghb").forEach(b=>b.onclick=()=>{SND.card();done(b.dataset.a)})},()=>mh()[0]);
      ctl(`<div class="mghd off">${mh().filter(x=>x!==a).map(x=>`<div class="mghb">${cardH(x)}</div>`).join("")}</div>`);const sl=[];dom.querySelectorAll(".mgsl").forEach(x=>sl[+x.dataset.i]=x);sl[me].innerHTML=cardH(a," in");msg("ほかの人を待っています…");
      const c=await all(m,`c${k}`,a,i=>{const l=hand[i].filter(x=>!pre[i].includes(x));if(Math.random()<.2)return l[Math.random()*l.length|0];const sc=l.map(x=>{let q=1;if(f&&FIELD[f].s.has(x))q*=3;const p=pre[i][pre[i].length-1];if(p&&D[p].n.includes(x))q*=2;if(same(i,x))q*=10;return [small?-D[x].a/q:D[x].a*q,x]}).sort((p,q)=>q[0]-p[0]);return sc[Math.min(sc.length-1,Math.random()*Math.random()*4|0)][1]});
      c.forEach((b,i)=>{if(!hand[i].includes(b)||pre[i].includes(b))c[i]=hand[i].find(x=>!pre[i].includes(x))});
      for(const i of od)if(i!==me)sl[i].innerHTML='<div class="mgcd back"></div>';await wait(m,600);for(const i of od)if(i!==me){SND.card();sl[i].innerHTML=cardH(c[i]," in");await wait(m,260)}
      const j=judge(c,pre,f,small,hand);await wait(m,600);
      for(const i of od)for(const [kd,tx] of j.eff[i]){sl[i].querySelector(".mgef")||sl[i].insertAdjacentHTML("beforeend",'<div class="mgef"></div>');sl[i].querySelector(".mgef").insertAdjacentHTML("beforeend",`<div>${tx}</div>`);fxOn(sl[i],kd,kd==="field"?FIELD[f].ic:kd==="ally"?"🤝":"🌍");if(i===me)kinds.add(kd);await wait(m,850)}
      if(j.sp){const [kd,tx,ds]=j.sp;fxOn(sl[j.w],kd,kd==="crit"?"⚡":"👥");if(kd==="crit"){FX.flash("rgba(255,255,255,.8)");FX.shake($("mgSt"),1.4)}fact([[tx.slice(0,2),tx.slice(2),ds,"big"]]);if(j.w===me){kinds.add(kd);if(kd==="crit")crit=true}await wait(m,1900)}
      c.forEach((b,i)=>pre[i].push(b));if(j.w>=0){pt[j.w]++;sl[j.w].classList.add("w")}score(m,pt);const t=j.w<0?"引き分け":j.w===me?"あなたの勝ち！":label(m,j.w)+"の勝ち";j.w===me?SND.ally():SND.put();
      msg(t,j.w>=0?`${nm(c[j.w])}（${fmtA(D[c[j.w]].a)}）`:"");lines.push(`${k+1}回目${small?"（小さいほうが勝ち）":""}：${nm(a)}　${j.w===me?"勝ち":j.w<0?"引き分け":"負け（"+nm(c[j.w])+"）"}`);await wait(m,2300);
    }
    const rk=places(pt),win=rk[me]>1?-1:rk.filter(x=>x===1).length>1?0:1;if(window.GSX){GSX.mini("mcc",kinds.size);if(crit&&win>0)GSX.mini("mc2",1)}
    return {win,rank:rk[me],lines,card:{rows:m.ps.map((_,i)=>[label(m,i),pt[i]+"点"])}};
  }});
Object.assign(window.MINI.test,{judge,deal,world,drop,step,snap,parts,FIELD});
})();
