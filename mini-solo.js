// 1人で遊ぶ息抜き：世界地図パズル・国の合体・世界一周タイムアタック
(function(){
const GS=window.GS,L=window.MINI.lib,{D,PI,nm,shuffle,rng,sprite,drawC,thumb,wait,msg,ctl,fact,SND,$,flagURL,FX}=L,{store}=GS,RG=window.WORLDC.RG,F9="'M PLUS Rounded 1c',sans-serif";
const REGS=["eu","as","af","na","sa","oc"],fmt=ms=>{const s=ms/1000,h=s/60|0;return `${h}:${(s%60).toFixed(1).padStart(4,"0")}`};
const best=(k,r)=>store.tm&&store.tm[k+":"+(r||"all")];
// 大陸をえらぶメニュー
const regMenu=(k,count)=>(el,go)=>{el.innerHTML=`<h3 class="oh">どこで遊ぶ？</h3><button class="start" data-r="">全世界（${count("")}か国）${best(k)?`<small>ベスト ${fmt(best(k))}</small>`:""}</button><div class="mgrg">${REGS.map(r=>`<button class="sub2" data-r="${r}"><b>${RG[r]}</b><span>${count(r)}か国${best(k,r)?`・ベスト ${fmt(best(k,r))}`:""}</span></button>`).join("")}</div>`;el.querySelectorAll("button").forEach(b=>b.onclick=()=>go({reg:b.dataset.r}))};
const hud=l=>{$("mgSc").innerHTML=l.map(([k,v])=>`<div class="mgp"><span>${k}</span><b>${v}</b></div>`).join("");$("mgSc").dataset.n=l.length};
const PAL=["#3aa58f","#e8805c","#5c8fd6","#e0b23a","#a77fd0","#6fb04e","#d66a8e","#4fb0c4"];
const color=a=>PAL[window.MAPV.colors().get(a)||0]; // となりの国とは、必ずちがう色になる
// 地図の大きさが変わったら作り直す
function viewer(m,codes,reg){let V=null;m.fit=(W,H)=>{if(W<20||H<20)return;const o=V;V=window.MAPV.make({W,H,reg,codes});if(o&&o.k>o.k0*1.001){const g=o.pj.invert(o.map(o.W/2,o.H/2)),q=g&&V.pj(g);V.k=o.k;if(q){V.x=W/2-q[0]*V.k;V.y=H/2-q[1]*V.k}V.lim()}};m.fit(...m.size());return ()=>V}

// ================= 世界地図パズル =================
// 地図に形がない国・点のように小さい国は、つかめないので出さない
const pzCodes=reg=>window.MAPV.codes(reg).filter(a=>!window.WORLDC.SMALL.has(a)&&!window.WORLDC.PT[a]);
window.MINI.add("puzzle",{nm:"世界地図パズル",ds:"国のピースで地図を完成",solo:true,art:'<svg viewBox="0 0 48 48"><path d="M6 10h15c-2 5 7 5 5 0h16v15c-5-2-5 7 0 5v12H26c2-5-7-5-5 0H6V28c5 2 5-7 0-5z" fill="#2fa894" stroke="#0f1a2c" stroke-width="3" stroke-linejoin="round"/><path d="M13 18l6-3 4 4-3 5-6-1z" fill="#ffcc33"/></svg>',
  rule:["下にならんだ国のピースを、地図の正しい場所へ引っぱって置く","ピースを1回押してから、地図を押しても置ける","ぴったりの場所に近ければ、カチッとはまる","全部はめるまでの時間を記録する。とても小さい国は出ない","ピースは島もふくめた形（ごく小さい島や、遠くはなれた領土は省いてある）"],
  menu:regMenu("pz",r=>pzCodes(r).length),
  async play(m){
    const reg=m.opt&&m.opt.reg||"",list=shuffle(pzCodes(reg),rng(m.seed)),N=list.length,done=new Set(),get=viewer(m,list,reg),NT=()=>innerWidth<900?10:12;let drag=null,sel=null,miss=0,t0=performance.now(),over=null,flash=null;
    const left=()=>list.filter(a=>!done.has(a)),time=()=>performance.now()-t0;
    // ピースの絵：地図と同じ形を、ますに合わせてかく
    const piece=(a,px)=>{const V=get(),pc=V.piece(V.by.get(a)),cv=document.createElement("canvas"),q=px*2,[[x0,y0],[x1,y1]]=pc.b,k=q*.86/Math.max(x1-x0,y1-y0);cv.width=cv.height=q;cv.style.width=cv.style.height=px+"px";const c=cv.getContext("2d");c.translate(q/2,q/2);c.scale(k,k);c.translate(-(x0+x1)/2,-(y0+y1)/2);c.lineJoin="round";c.lineWidth=7/k;c.strokeStyle="#0f1a2c";c.stroke(pc.path);c.fillStyle=color(a);c.fill(pc.path);return cv};
    const tray=()=>{const el=ctl('<div class="pztr"></div>').firstChild;left().slice(0,NT()).forEach(a=>{const b=document.createElement("button");b.className="pzp"+(sel===a?" on":"");b.dataset.a=a;b.append(piece(a,56));b.insertAdjacentHTML("beforeend",`<b>${nm(a)}</b>`);el.append(b);
      b.onpointerdown=e=>{const x=e.clientX,y=e.clientY;let on=false;const mv=v=>{if(v.pointerId!==e.pointerId)return;if(!on&&Math.hypot(v.clientX-x,v.clientY-y)>8){on=true;SND.pick();sel=null;drag={a,x:0,y:0};b.classList.add("lift")}if(on){const r=m.cv.getBoundingClientRect();drag={a,x:v.clientX-r.left,y:v.clientY-r.top-(e.pointerType==="touch"?34:0)}}},
        up=v=>{if(v.pointerId!==e.pointerId)return;removeEventListener("pointermove",mv);removeEventListener("pointerup",up);removeEventListener("pointercancel",up);b.classList.remove("lift");if(on){const d=drag;drag=null;if(v.type==="pointerup"&&d.y>-10)drop(d.a,d.x,d.y)}else if(v.type==="pointerup"){sel=sel===a?null:a;SND.pick();tray()}};
        addEventListener("pointermove",mv);addEventListener("pointerup",up);addEventListener("pointercancel",up)}})};
    const mid=it=>{const b=get().piece(it).b;return get().scr((b[0][0]+b[1][0])/2,(b[0][1]+b[1][1])/2)},psz=it=>{const b=get().piece(it).b;return Math.max(b[1][0]-b[0][0],b[1][1]-b[0][1])};
    const drop=(a,x,y)=>{if(!m.on||done.has(a))return;const V=get(),it=V.by.get(a),[cx,cy]=mid(it),d=Math.hypot(cx-x,cy-y),ok=d<=Math.max(20,Math.min(54,psz(it)*V.k*.4));
      if(ok){done.add(a);sel=null;SND.fit();flash=[a,1];tray();if(done.size===N){SND.clap();over&&over()}}else{miss++;SND.ng();flash=[a,-1];FX.shake($("mgCtl"),.4)}};
    window.MAPV.control(m.cv,get,(x,y)=>{if(sel)drop(sel,x,y)});
    m.draw=(c,W,H,t,dt)=>{const V=get();if(!V)return;V.draw(c,{sea:"#2a5f86",globe:"#3c7ba6",rest:"#6b7f8f",line:"rgba(15,26,44,.75)",noDot:true,fill:it=>done.has(it.a)?color(it.a):"#f6f1e4"});
      if(flash){flash[1]-=Math.sign(flash[1])*dt*1.5;const it=V.by.get(flash[0]);if(Math.abs(flash[1])<.05)flash=null;else if(flash[1]>0){const [x,y]=mid(it);c.strokeStyle="#ffcc33";c.lineWidth=6*flash[1];c.beginPath();c.arc(x,y,20+(1-flash[1])*60,0,7);c.stroke();c.font=`900 20px ${F9}`;c.textAlign="center";c.lineWidth=5;c.strokeStyle="#0f1a2c";c.fillStyle="#fff";c.strokeText(it.ja,x,y-24);c.fillText(it.ja,x,y-24)}}
      if(drag){const it=V.by.get(drag.a),{path:pp,b:pb}=V.piece(it),k=Math.max(V.k,20/psz(it));c.save();c.translate(drag.x,drag.y);c.scale(k,k);c.translate(-(pb[0][0]+pb[1][0])/2,-(pb[0][1]+pb[1][1])/2);c.lineJoin="round";c.globalAlpha=.92;c.lineWidth=6/k;c.strokeStyle="#0f1a2c";c.stroke(pp);c.lineWidth=3/k;c.strokeStyle="#fff";c.stroke(pp);c.fillStyle=color(drag.a);c.fill(pp);c.restore()}};
    const iv=setInterval(()=>{if(!m.on)return clearInterval(iv);hud([["時間",fmt(time()).slice(0,-2)],["のこり",N-done.size],["ミス",miss]])},200);
    msg(reg?RG[reg]:"全世界","ピースを地図へ。2本指（ホイール）で拡大できます");tray();
    m.test={drop,get,mid,left};
    await new Promise((ok,ng)=>{over=ok;const w=()=>m.on?setTimeout(w,300):ng(0);w()}).catch(()=>new Promise(()=>{}));
    const ms=Math.round(time()),rec=window.GSX&&GSX.mini("pz:"+(reg||"all"),ms,"min");await wait(m,700);
    return {win:1,title:rec?"新記録！":"完成！",lines:[`${reg?RG[reg]:"全世界"}：${N}か国`,`ミス ${miss}回`,`時間 ${fmt(ms)}`],foot:`ベスト ${fmt(best("pz",reg))}`,card:{big:fmt(ms),sub:`${reg?RG[reg]:"全世界"} ${N}か国を完成`,rows:[["ミス",miss+"回"],["ベスト",fmt(best("pz",reg))]]}};
  }});

// ================= 国の合体 =================
// 小さい国から順。面積の小さい順にならべてある
const LV=["sg","lu","ch","uy","pl","fr","eg","in","au","br","ru"],SZ=[30,38,48,59,72,86,102,121,142,166,196],BW=380,BH=480,LINE=70;
window.MINI.add("merge",{nm:"国の合体",ds:"同じ国をくっつけて大きな国へ",solo:true,art:'<svg viewBox="0 0 48 48"><path d="M5 16h38v25H5z" fill="#c98a4b" stroke="#0f1a2c" stroke-width="3" stroke-linejoin="round"/><path d="M17 16v-6h14v6" fill="none" stroke="#0f1a2c" stroke-width="3"/><path d="M11 33l5-8 8 2 1 8-8 3zM26 34l3-9 9 3-1 8z" fill="#ffcc33" stroke="#0f1a2c" stroke-width="2.5" stroke-linejoin="round"/></svg>',
  rule:["国を旅行トランクの中へ落とす。同じ国どうしがくっつくと、ひとつ大きい国に変わる",`順番：${LV.map(a=>nm(a)).join(" → ")}`,"いちばん大きいロシアを作れたら大成功。ロシアどうしがくっつくと、消えて大きな点が入る","国がトランクのふち（赤い線）をこえたままになると終わり"],
  menu(el,go){const b=store.mg.merge&&store.mg.merge.hi;el.innerHTML=`<button class="start">はじめる</button><p class="note" style="text-align:center">${b?`最高 ${b.toLocaleString()}点`:"まだ記録がありません"}</p><div class="mglv">${LV.map(a=>`<span data-a="${a}"><b>${nm(a)}</b></span>`).join("")}</div>`;el.querySelectorAll("[data-a]").forEach((s,i)=>s.prepend(thumb(s.dataset.a,26+i*3)));el.querySelector(".start").onclick=()=>go({})},
  async play(m){
    if(!window.Matter)await GS.loadScript("lib/physics.min.js?v=1.7.1");L.chk(m);
    const {Engine,Bodies,Body,Composite,Events,Vertices}=Matter,e=Engine.create({positionIterations:10,velocityIterations:8}),W2=BW/2;e.gravity.y=1.05;const wl=(x,y,w,h)=>Bodies.rectangle(x,y,w,h,{isStatic:true,friction:.4});
    Composite.add(e.world,[wl(W2,BH+200,BW+900,400),wl(-200,BH/2-300,400,BH+900),wl(BW+200,BH/2-300,400,BH+900)]);
    const hull=LV.map((a,i)=>{const k=SZ[i]/100,v=[];for(let j=0;j<D[a].s.length;j+=2)v.push({x:D[a].s[j]*k,y:D[a].s[j+1]*k});return Vertices.hull(Vertices.clockwiseSort?v:v)});
    const ext=hull.map(h=>[Math.min(...h.map(p=>p.x)),Math.max(...h.map(p=>p.x)),Math.max(...h.map(p=>p.y))]);
    const list=[],mk=(lv,x,y,ang)=>{const h=hull[lv].map(p=>({x:p.x,y:p.y})),c=Vertices.centre(h),b=Body.create({position:{x:c.x,y:c.y},vertices:h,friction:.35,frictionStatic:.4,restitution:.06,frictionAir:.006,density:.001});b.off={x:c.x,y:c.y};b.lv=lv;b.t=0;b.over=0;Body.setPosition(b,{x:x+c.x,y:y+c.y});if(ang)Body.setAngle(b,ang);list.push(b);Composite.add(e.world,b);return b};
    const r=Math.random,pick=()=>r()<.34?0:r()<.5?1:r()<.6?2:r()<.65?3:4;let cur=pick(),next=pick(),x=W2,cool=0,score=0,top=0,ru=0,n=0,pops=[],over=null,dead=false,acc=0;const del=b=>{const i=list.indexOf(b);if(i>=0)list.splice(i,1);Composite.remove(e.world,b)};let join=[];
    const near=ev=>{for(const p of ev.pairs){const a=p.bodyA,b=p.bodyB;if(a.lv!=null&&a.lv===b.lv&&!a.gone&&!b.gone){a.gone=b.gone=true;join.push([a,b])}}};Events.on(e,"collisionStart",near);Events.on(e,"collisionActive",near);
    const show=()=>hud([["点",score.toLocaleString()],["最高",Math.max(score,store.mg.merge&&store.mg.merge.hi||0).toLocaleString()],["いちばん大きい国",nm(LV[top])]]);
    const step=()=>{Engine.update(e,1000/60);for(const [a,b] of join){const X=(a.position.x+b.position.x)/2,Y=(a.position.y+b.position.y)/2,lv=a.lv+1;del(a);del(b);SND.pop(lv);if(lv<LV.length){const q0=SZ[lv]*.56,q=mk(lv,Math.max(q0,Math.min(BW-q0,X)),Math.min(BH-q0,Y),(a.angle+b.angle)/2);q.born=1;score+=lv*(lv+1)/2*10;if(lv>top){top=lv;if(lv>=5)FX.big(`${nm(LV[lv])}！`,"hapf",900)}if(lv===LV.length-1){ru++;SND.win();GS.confetti(true);if(window.GSX)GSX.mini("mm1",1)}}else{score+=2000;FX.big("＋2000","hapf",1000)}pops.push([X,Y,0,SZ[Math.min(lv,10)],lv]);show()}join=[];
      for(const b of list){b.t++;if(b.bounds.max.x<30||b.bounds.min.x>BW-30||b.position.y>BH+20)Body.setPosition(b,{x:Math.max(60,Math.min(BW-60,b.position.x)),y:Math.min(BH-60,b.position.y)}); // かべにめりこんだら、中にもどす
        const hi=b.bounds.min.y<LINE&&b.t>50&&b.speed<2.5;b.over=hi?b.over+1:0;if(b.over>95&&!dead){dead=true;SND.fall();over&&over()}}};
    const drop=()=>{if(cool>0||dead||!m.on)return;const l=-ext[cur][0]+2,g=BW-ext[cur][1]-2;mk(cur,Math.max(l,Math.min(g,x)),LINE-ext[cur][2]-8);SND.plop();n++;cur=next;next=pick();cool=.55};
    let G={z:1,ox:0,oy:0};const at=ev=>{const b=m.cv.getBoundingClientRect();x=Math.max(0,Math.min(BW,(ev.clientX-b.left-G.ox)/G.z))};m.cv.onpointerdown=ev=>{try{m.cv.setPointerCapture(ev.pointerId)}catch(_){}at(ev)};m.cv.onpointermove=at;m.cv.onpointerup=ev=>{at(ev);drop()};
    const body=(c,b)=>{const s=b.born&&b.born>0?(b.born=Math.max(0,b.born-.07),1-b.born*.25):1,co=Math.cos(b.angle),si=Math.sin(b.angle);drawC(c,LV[b.lv],b.position.x-(b.off.x*co-b.off.y*si),b.position.y-(b.off.x*si+b.off.y*co),SZ[b.lv]*s,b.angle)};
    m.draw=(c,W,H,t,dt)=>{if(!dead){acc=Math.min(.1,acc+dt);while(acc>=1/60){acc-=1/60;step()}}cool-=dt;const z=G.z=Math.min((W-30)/BW,(H-24)/(BH+46));G.ox=(W-BW*z)/2;G.oy=H-BH*z-16;
      c.fillStyle="#24395c";c.fillRect(0,0,W,H);c.strokeStyle="rgba(255,255,255,.07)";c.lineWidth=2;for(let i=0;i<W;i+=36){c.beginPath();c.moveTo(i,0);c.lineTo(i,H);c.stroke()}
      c.save();c.translate(G.ox,G.oy);c.scale(z,z);
      // トランク
      c.fillStyle="#0f1a2c";c.beginPath();c.roundRect(-13,LINE-6,BW+26,BH-LINE+20,16);c.fill();c.fillStyle="#b3743a";c.beginPath();c.roundRect(-9,LINE-2,BW+18,BH-LINE+12,13);c.fill();c.fillStyle="#f3e6cb";c.fillRect(0,LINE,BW,BH-LINE);c.strokeStyle="rgba(179,116,58,.25)";c.lineWidth=2;for(let i=-BH;i<BW;i+=26){c.beginPath();c.moveTo(Math.max(0,i),LINE+Math.max(0,-i));const l=Math.min(BW-Math.max(0,i),BH-LINE-Math.max(0,-i));if(l>0)c.lineTo(Math.max(0,i)+l,LINE+Math.max(0,-i)+l);c.stroke()}
      c.fillStyle="#ffcc33";for(const px of [40,BW-64]){c.fillRect(px,BH-3,24,12);c.strokeStyle="#0f1a2c";c.strokeRect(px,BH-3,24,12)}
      const warn=list.some(b=>b.over>25);c.setLineDash([10,8]);c.strokeStyle=warn&&Math.sin(t*14)>0?"#fff":"#e8453c";c.lineWidth=4;c.beginPath();c.moveTo(0,LINE);c.lineTo(BW,LINE);c.stroke();c.setLineDash([]);
      for(const b of list)body(c,b);
      if(!dead){const l=-ext[cur][0]+2,g=BW-ext[cur][1]-2,px=Math.max(l,Math.min(g,x));c.globalAlpha=cool>0?.35:1;c.strokeStyle="rgba(15,26,44,.3)";c.lineWidth=2;c.setLineDash([4,7]);c.beginPath();c.moveTo(px,LINE);c.lineTo(px,BH);c.stroke();c.setLineDash([]);drawC(c,LV[cur],px,LINE-ext[cur][2]-8,SZ[cur],0);c.globalAlpha=1}
      pops=pops.filter(p=>(p[2]+=dt*2.4)<1);for(const p of pops){c.strokeStyle=`rgba(232,69,60,${1-p[2]})`;c.lineWidth=7*(1-p[2]);c.beginPath();c.arc(p[0],p[1],p[3]*(.5+p[2]*.6),0,7);c.stroke()}c.restore();
      const s=Math.min(62,W*.15);c.fillStyle="#f6f1e4";c.strokeStyle="#0f1a2c";c.lineWidth=3;c.beginPath();c.roundRect(W-s-12,10,s,s+18,10);c.fill();c.stroke();c.fillStyle="#0f1a2c";c.font=`900 13px ${F9}`;c.textAlign="center";c.fillText("つぎ",W-12-s/2,26);drawC(c,LV[next],W-12-s/2,30+s/2,Math.min(34,s*.5),0)};
    show();msg("左右に動かして、はなすと落ちる","同じ国どうしをくっつけよう");ctl(`<div class="mglv bar">${LV.map(a=>`<span data-a="${a}"></span>`).join("")}</div>`).querySelectorAll("[data-a]").forEach((q,i)=>q.append(thumb(q.dataset.a,22+i*2)));m.test={list,drop,set:v=>{x=v},mk,get score(){return score}};
    await new Promise((ok,ng)=>{over=ok;const w=()=>m.on?setTimeout(w,300):ng(0);w()}).catch(()=>new Promise(()=>{}));await wait(m,1200);
    const q=store.mg.merge=store.mg.merge||{},rec=score>(q.hi||0);if(rec){q.hi=score;GS.save()}
    return {win:rec||ru?1:0,big:"NICE!",title:`${score.toLocaleString()}点`,lines:[rec?"最高記録を更新！":`最高 ${q.hi.toLocaleString()}点`,`いちばん大きい国：${nm(LV[top])}`,`落とした国：${n}`],card:{big:`${score.toLocaleString()}点`,sub:`いちばん大きい国：${nm(LV[top])}`,rows:[["最高",q.hi.toLocaleString()+"点"],["落とした国",n]]}};
  }});

// ================= 世界一周タイムアタック =================
window.MINI.add("tour",{nm:"世界一周",ds:"国名を見て地図を押す",solo:true,art:"",
  rule:["国の名前が出たら、地図でその国を押す","まちがえると3秒プラス。3回まちがえると、場所が光る","わからないときは「あとまわし」（3秒プラス）。最後にもう一度出る","地図は、指2本（パソコンはホイール）で拡大、引っぱって移動できる。小さい国は丸い印を押す","全世界と大陸ごとに、全国ランキングがある（毎月1日にリセット）。その月のいちばん速い時間がのる"],
  menu(el,go){regMenu("tr",r=>window.MAPV.codes(r).length)(el,go);el.insertAdjacentHTML("beforeend",'<button class="sub2" id="trRk">🏆 全国ランキング</button>');$("trRk").onclick=()=>{FX.SFX.tap();GS.showRank("tr:all")}},
  async play(m){
    const reg=m.opt&&m.opt.reg||"",list=shuffle(window.MAPV.codes(reg),rng(m.seed)),get=viewer(m,list,reg),N=list.length,done=new Map(),q=list.slice();let t0=performance.now(),pen=0,miss=0,bad=0,over=null,fl=null,last="",busy=false;FX.prog=0;
    const time=()=>performance.now()-t0+pen;
    const ask=()=>{bad=0;const a=q[0];msg(`<span class="trq"><img src="${flagURL(a)}" alt="">${nm(a)}</span>`,last)};
    const next=()=>{FX.prog=done.size/N;if(!q.length){over&&over();return}ask()};
    const penal=()=>{pen+=3000;const e=$("trP");if(e){e.classList.remove("go");void e.offsetWidth;e.classList.add("go")}};
    const tap=(x,y)=>{if(!m.on||!q.length||busy)return;const a=get().hit(x,y);if(!a)return;if(done.has(a)){return}
      if(a===q[0]){done.set(a,bad);q.shift();fl=[a,1,"#ffcc33"];last=`正解！ ${nm(a)}`;const rg=window.WORLDC.by.get(a).reg;if(!reg&&!q.some(b=>window.WORLDC.by.get(b).reg===rg)){SND.area();FX.big(`${RG[rg]} 完成！`,"hapf",1000)}else SND.ok();next()}
      else{miss++;bad++;penal();SND.ng();fl=[a,1,"#e8453c"];last=`そこは ${nm(a)} です`;msg(`<span class="trq"><img src="${flagURL(q[0])}" alt="">${nm(q[0])}</span>`,last);if(bad===3){const V=get(),it=V.by.get(q[0]),[sx,sy]=V.scr(...it.c);if(sx<20||sy<20||sx>V.W-20||sy>V.H-20||it.dot&&V.k<3)V.focus(q[0],Math.max(V.k,it.dot?5:2))}}};
    window.MAPV.control(m.cv,get,tap);
    m.draw=(c,W,H,t,dt)=>{const V=get();if(!V)return;const hint=bad>=3?q[0]:"";V.draw(c,{sea:"#1f4468",globe:"#2a5f86",rest:"#53677a",line:"rgba(15,26,44,.8)",fill:it=>fl&&fl[0]===it.a?fl[2]:hint===it.a?(Math.sin(t*9)>0?"#ffcc33":"#f6f1e4"):done.has(it.a)?"#3aa58f":"#f6f1e4",label:it=>fl&&fl[0]===it.a?{t:it.ja,s:17}:done.has(it.a)&&(it.sz||0)*V.k>70?{t:it.ja,s:12,c:"#fff",h:"rgba(15,26,44,.85)"}:""});if(fl&&(fl[1]-=dt*.9)<=0)fl=null};
    ctl(`<div class="trb"><button class="sub2" id="trSkip">あとまわし</button><button class="sub2" id="trAll">全体を見る</button></div><div class="trp" id="trP">＋3秒</div>`);
    $("trSkip").onclick=()=>{if(q.length<2)return;penal();SND.turn();last=`${nm(q[0])}は、あとでもう一度出ます`;q.push(q.shift());ask()};$("trAll").onclick=()=>get().full();
    const iv=setInterval(()=>{if(!m.on)return clearInterval(iv);hud([["時間",fmt(time())],["のこり",q.length],["ミス",miss]])},100);m.test={get,tap,q,done};next();
    await new Promise((ok,ng)=>{over=ok;const w=()=>m.on?setTimeout(w,300):ng(0);w()}).catch(()=>new Promise(()=>{}));clearInterval(iv);
    const ms=Math.round(time()),rec=window.GSX&&GSX.mini("tr:"+(reg||"all"),ms,"min"),b=best("tr",reg),sent=GS.rankTour(reg||"all",N,miss,ms);await wait(m,600);
    return {win:1,title:rec?"新記録！":"一周達成！",lines:[`${reg?RG[reg]:"全世界"}：${N}か国`,`ミス ${miss}回（＋${pen/1000}秒）`,`時間 ${fmt(ms)}`,...(sent?["今月の記録を、ランキングに送りました"]:[])],rk:"tr:"+(reg||"all"),foot:`ベスト ${fmt(b)}`,card:{big:fmt(ms),sub:`${reg?RG[reg]:"全世界"} ${N}か国を一周`,rows:[["ミス",miss+"回"],["ベスト",fmt(b)]]}};
  }});
Object.assign(window.MINI.test,{LV,SZ,pzCodes});
})();
