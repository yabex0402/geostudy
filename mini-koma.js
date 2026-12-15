// 息抜き：国ゴマ（国の形のコマをぶつける）と、国ぶっ飛ばし（パチンコで国を飛ばす）。どちらも2〜4人
(function(){
const L=window.MINI.lib,{D,PI,dsin,dcos,rng,shuffle,SHAPES,nm,weight,round,long,drawC,sprite,thumb,bars,wait,put,get,all,ask,msg,ctl,score,fact,label,places,SND,isBot,$,FX}=L;
const COL=["#ffcc33","#7db8f0","#f08a7d","#8fd6a8"],F9="'M PLUS Rounded 1c',sans-serif";
const colOf=(m,i)=>i===m.me?COL[0]:COL[1+(i>m.me?i-1:i)];
const inkText=(c,t,x,y,w)=>{c.lineWidth=w||4;c.lineJoin="round";c.strokeStyle="#0f1a2c";c.strokeText(t,x,y);c.fillText(t,x,y)};

// 手で選ぶカードのならび。on(a) で選んだ国を返す
function pickRow(list,info,used,on){const el=ctl(`<div class="mgpk"></div>`).firstChild;
  list.forEach(a=>{const b=document.createElement("button");b.className="mgk";b.disabled=used.includes(a);b.dataset.a=a;b.append(thumb(a,54));b.insertAdjacentHTML("beforeend",`<b>${nm(a)}</b>${info(a)}`);b.onclick=()=>{el.querySelectorAll(".mgk").forEach(x=>x.classList.toggle("on",x===b));SND.pick();on(a)};el.append(b)});return el}

// ---------- 地形（国カードの「場」と、国ゴマの「スタジアム」で使う。その国の代表的な地形で分けた） ----------
const FIELD={
  sea:{nm:"海",ic:"🌊",d:"島国と、海にかこまれた国",s:"jp ph id gb ie is nz mg lk cu do pr mt cy mu st sg gl fo bm vi gu as mp cw im tw au my dk gr it"},
  mt:{nm:"山",ic:"⛰️",d:"高い山がある国",s:"np bt ch at ad li pe bo ec co cl ge kg af pk it si me mk al ls rw no mx gt cn in tr ar"},
  des:{nm:"砂漠",ic:"🏜️",d:"砂漠がある国",s:"eg jo ae qa om tn bw na ml mn au il iq kz pk sn us mx cl pe cn za ps"},
  snow:{nm:"雪",ic:"❄️",d:"寒くて雪が多い国",s:"no se fi is gl ca ru ee lv lt kz mn by ua fo kg pl jp ch at us"}};
for(const k in FIELD)FIELD[k].s=new Set(FIELD[k].s.split(" "));
window.MINI.lib.FIELD=FIELD;
const STAD={"":["🏟️","ふつうのスタジアム","どの国も同じ条件"],sea:["🌊","海のスタジアム","島国に有利。ほかの国は、まん中の水で回転が落ちる"],mt:["⛰️","山のスタジアム","高い山がある国に有利。ほかの国は、まん中の山から転げ落ちる"],des:["🏜️","砂漠のスタジアム","砂漠がある国に有利。ほかの国は、砂で早く止まる"],snow:["🧊","氷のスタジアム","雪国に有利。すべりやすく、場外に飛び出しやすい"]};
// ---------- 必殺技：大陸で種類が決まり、人口が多いほど強い ----------
const SPN={eu:["🛡️","鉄壁","2秒間、こわれず重くなる。ぶつかる直前に"],as:["🌪️","大回転","2秒間、攻撃が2倍。相手が近いときに"],af:["⚡","突撃","いちばん近い相手に体当たり。相手がふちにいるときに"],na:["💥","衝撃波","まわりをはね飛ばす。囲まれたときに"],sa:["💚","復活","回転と体を回復。弱ったときに"],oc:["🦘","大ジャンプ","とび上がってよけ、相手の上に落ちる。危ないときに"]};
const regOf=a=>window.GS.byA.get(a).reg;
const spPow=a=>Math.max(.7,Math.min(1.45,.45+(Math.log10(Math.max(1e4,D[a].p))-4)*.2));

// ================= 国ゴマ =================
const kinfo=a=>bars("重さ",weight(a))+bars("ねばり",round(a))+bars("攻撃",long(a))+`<em class="mgsk">${SPN[regOf(a)][0]}${SPN[regOf(a)][1]}</em>`;
// 計算は1秒（60コマ）ずつ進める。p＝[{a,pw（勢い0〜100）,an（角度-70〜70）}]。同じ入力なら必ず同じ結果になる
function arenaSim(p,seed,field){
  const r=rng(seed),dt=1/120,th=r()*2*PI,N=p.length,f=[],ev=[],dead=[];let t=0,n=0;const hitT={};
  const o=p.map((q,i)=>{const w=weight(q.a),an=th+i*2*PI/N,dir=an+PI+q.an*PI/180,v=(.55+q.pw*.0125)*(1.2-w*.04),g=!field||FIELD[field].s.has(q.a);
    return {i,a:q.a,w,m:3.4+w*.42,rd:(.12+w*.0085)*(N>2?.86:1),at:long(q.a),sd:round(q.a),x:dcos(an)*.76,y:dsin(an)*.76,vx:dcos(dir)*v,vy:dsin(dir)*v,s:66+q.pw*.34,rot:0,hp:46+w*2.2,hp0:46+w*2.2,good:g&&!!field,bad:!!field&&!g,sp:0,used:false,hop:0,st:"",k:regOf(q.a),z:spPow(q.a),cpu:20+r()*45,by:-1}});
  const alive=()=>o.filter(b=>!b.st);
  const kill=(b,st)=>{if(b.st)return;b.st=st;b.t=t;dead.push(b.i);ev.push([f.length,st,b.i,b.x,b.y,b.by])};
  const near=b=>{let e=null,m=9;for(const q of alive())if(q!==b){const d=Math.sqrt((q.x-b.x)*(q.x-b.x)+(q.y-b.y)*(q.y-b.y));if(d<m){m=d;e=q}}return [e,m]};
  const hurt=(b,d,by)=>{if(b.k==="eu"&&b.sp>0)d*=.08;if(b.hop>0)d=0;d*=b.good?.86:1;b.hp-=d;if(d>1)b.by=by;return d};
  function special(b){if(b.st||b.used)return;b.used=true;ev.push([f.length,"sp",b.i,b.x,b.y]);const [e,d]=near(b);
    if(b.k==="eu"||b.k==="as")b.sp=2*b.z;
    if(b.k==="af"&&e){b.sp=.7;const k=4.1*b.z/(d||1);b.vx=(e.x-b.x)*k*Math.max(.5,d);b.vy=(e.y-b.y)*k*Math.max(.5,d)}
    if(b.k==="na")for(const q of alive())if(q!==b){const dx=q.x-b.x,dy=q.y-b.y,l=Math.sqrt(dx*dx+dy*dy)||1,k=Math.max(0,1.05-l)*4.2*b.z/Math.sqrt(q.m/4);if(q.hop>0)continue;q.vx+=dx/l*k;q.vy+=dy/l*k;hurt(q,k*5,b.i);q.by=b.i}
    if(b.k==="sa"){b.s=Math.min(110,b.s+9*b.z);b.hp=Math.min(b.hp0,b.hp+b.hp0*.28*b.z)}
    if(b.k==="oc"){b.hop=.75;b.land=true}}
  function sub(){t+=dt;n++;const L0=alive();
    for(const b of L0){const e=near(b)[0];if(b.sp>0)b.sp-=dt;
      if(b.hop>0){b.hop-=dt;if(e){b.x+=(e.x-b.x)*dt*2.6;b.y+=(e.y-b.y)*dt*2.6}if(b.hop<=0){b.vx*=.2;b.vy*=.2;ev.push([f.length,"land",b.i,b.x,b.y]);for(const q of alive())if(q!==b&&q.hop<=0){const dx=q.x-b.x,dy=q.y-b.y,l=Math.sqrt(dx*dx+dy*dy)||1;if(l<.36){hurt(q,5*b.z,b.i);q.s-=2*b.z;q.vx+=dx/l*.8*b.z;q.vy+=dy/l*.8*b.z;q.by=b.i}}}b.rot+=b.s*dt*.42;continue}
      const R0=Math.sqrt(b.x*b.x+b.y*b.y),ice=field==="snow";
      let kk=2.5;if(field==="mt"&&R0<.5)kk=b.good?4.6:-2.6;let ax=-kk*b.x,ay=-kk*b.y;
      if(e){const dx=e.x-b.x,dy=e.y-b.y,d=Math.sqrt(dx*dx+dy*dy)||1,q=1.35+(b.k==="as"&&b.sp>0?3:0);ax+=dx/d*q;ay+=dy/d*q}
      const tg=.62;ax+=-b.y*tg*b.s/60+(r()-.5)*2.4;ay+=b.x*tg*b.s/60+(r()-.5)*2.4;
      const dr=ice?(b.good?.3:.1):.32;b.vx=(b.vx+ax*dt)*(1-dr*dt);b.vy=(b.vy+ay*dt)*(1-dr*dt);b.x+=b.vx*dt;b.y+=b.vy*dt;
      let dc=4.7-.19*b.sd;if(b.good)dc*=.87;if(b.bad){if(field==="des")dc*=1.32;if(field==="sea"&&R0<.42)dc*=1.85}b.s-=dt*dc;b.rot+=b.s*dt*.42;
      const R=Math.sqrt(b.x*b.x+b.y*b.y),lim=1-b.rd*.4;if(R>lim){const nx=b.x/R,ny=b.y/R,vn=b.vx*nx+b.vy*ny;if(vn>(ice&&b.bad?1.95:2.45)*(b.k==="eu"&&b.sp>0?1.8:1))kill(b,"out");else if(vn>0){b.vx-=1.7*vn*nx;b.vy-=1.7*vn*ny;b.s-=.03;b.x=nx*lim;b.y=ny*lim}}}
    const A=alive();for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const p0=A[i],p1=A[j];if(p0.hop>0||p1.hop>0)continue;const dx=p1.x-p0.x,dy=p1.y-p0.y,d=Math.sqrt(dx*dx+dy*dy)||1e-6,mn=p0.rd+p1.rd;if(d>=mn)continue;
      const nx=dx/d,ny=dy/d,rv=(p0.vx-p1.vx)*nx+(p0.vy-p1.vy)*ny,m0=p0.m*(p0.k==="eu"&&p0.sp>0?2.4:1),m1=p1.m*(p1.k==="eu"&&p1.sp>0?2.4:1),ms=m0+m1,ov=(mn-d)/2,key=p0.i*4+p1.i;p0.x-=nx*ov;p0.y-=ny*ov;p1.x+=nx*ov;p1.y+=ny*ov;
      if(rv<=0||t-(hitT[key]||0)<.05)continue;hitT[key]=t;const J=(1.8*rv+.5+(p0.s+p1.s)*.0045)/ms,sl=(r()-.5)*.8;
      p0.vx-=J*m1*nx+ny*sl;p0.vy-=J*m1*ny-nx*sl;p1.vx+=J*m0*nx+ny*sl;p1.vy+=J*m0*ny-nx*sl;
      const pw=1+Math.min(3.4,rv),at=b=>(1+b.at*.13)*(b.good?1.14:1)*((b.k==="as"||b.k==="af")&&b.sp>0?1+b.z:1);
      const h0=pw*at(p1)*(m1/ms)*1.75,h1=pw*at(p0)*(m0/ms)*1.75;p0.s-=h0*(p0.k==="eu"&&p0.sp>0?.2:1);p1.s-=h1*(p1.k==="eu"&&p1.sp>0?.2:1);
      const d0=hurt(p0,h0*1.9,p1.i),d1=hurt(p1,h1*1.9,p0.i);ev.push([f.length,"hit",p0.i,p0.x+nx*p0.rd,p0.y+ny*p0.rd,Math.min(1,rv/2.6),p1.i,d0/p0.hp0,d1/p1.hp0])}
    for(const b of alive())if(b.hp<=0)kill(b,"brk");else if(b.s<=0)kill(b,"stop")}
  // press＝この1秒のはじめに必殺技を出す人（番号の配列）。cpus＝自動で出す人
  const run=(press,cpus)=>{for(const i of press||[])special(o[i]);
    for(const i of cpus||[]){const b=o[i],[e,d]=near(b);if(b.st||b.used||t<2)continue;const weak=b.s<b.cpu+14||b.hp<b.hp0*.5;if(b.k==="sa"?b.s<48||b.hp<b.hp0*.45:b.k==="oc"||b.k==="eu"?weak:weak||d<.5&&t>b.cpu/7)special(b)}
    for(let q=0;q<120;q++){if(alive().length>1)sub();else{t+=dt;for(const b of alive())b.rot+=b.s*dt*.42}if(q%2===0)f.push(o.map(b=>[b.x,b.y,b.rot,Math.max(0,b.s),Math.max(0,b.hp/b.hp0),b.st,b.hop>0?b.hop:0,b.sp>0?1:0]));}
    return alive().length<2||t>=32};
  // 順位：残った順。時間切れなら、回転が多く残っているほう
  const rank=()=>{const L=alive().sort((a,b)=>b.s-a.s).map(b=>b.i).concat(dead.slice().reverse()),r=[];L.forEach((i,k)=>r[i]=k+1);return r};
  return {o,f,ev,run,rank,alive,dead,get t(){return t}};
}
// まとめて最後まで計算する（テスト用）
function spin(p,seed,field){const s=arenaSim(p,seed,field||""),ids=p.map((_,i)=>i);while(!s.run([],ids));const r=s.rank();return {rank:r,win:r.indexOf(1),s}}

// ---------- 絵 ----------
const GRD={"":["#16243d","#3d5f9a"],sea:["#1d7fb8","#8fd3ea"],mt:["#7d8f5a","#c8cf9b"],des:["#e0b565","#f3dca4"],snow:["#a9d8ee","#f1fbff"]};
function stadium(c,W,H,fd,t){const R=Math.min(W,H)*.46,cx=W/2,cy=H/2;c.fillStyle="#0f1a2c";c.beginPath();c.arc(cx,cy+6,R*1.07,0,7);c.fill();c.fillStyle="#e8453c";c.beginPath();c.arc(cx,cy,R*1.05,0,7);c.fill();c.lineWidth=3;c.strokeStyle="#0f1a2c";c.stroke();
  const g=c.createRadialGradient(cx,cy,R*.05,cx,cy,R);g.addColorStop(0,GRD[fd][0]);g.addColorStop(1,GRD[fd][1]);c.save();c.beginPath();c.arc(cx,cy,R*.97,0,7);c.fillStyle=g;c.fill();c.clip();
  c.lineWidth=2;
  if(fd==="sea"){c.strokeStyle="rgba(255,255,255,.55)";for(let i=0;i<5;i++){const q=((t*.12+i/5)%1)*R;c.globalAlpha=1-q/R;c.beginPath();for(let a=0;a<=64;a++){const an=a/64*2*PI,w=q+Math.sin(an*9+t*2+i)*R*.02;c.lineTo(cx+Math.cos(an)*w,cy+Math.sin(an)*w)}c.stroke()}c.globalAlpha=1;c.fillStyle="rgba(10,70,120,.35)";c.beginPath();c.arc(cx,cy,R*.42,0,7);c.fill()}
  else if(fd==="mt"){for(const [k,a] of [[.5,.16],[.36,.2],[.22,.26],[.1,.5]]){c.fillStyle=`rgba(86,66,40,${a})`;c.beginPath();for(let i=0;i<=40;i++){const an=i/40*2*PI,w=R*k*(1+.09*Math.sin(an*5+k*9));c.lineTo(cx+Math.cos(an)*w,cy+Math.sin(an)*w)}c.fill();c.strokeStyle="rgba(60,44,24,.4)";c.stroke()}c.fillStyle="#fff";c.beginPath();c.arc(cx,cy,R*.05,0,7);c.fill()}
  else if(fd==="des"){c.strokeStyle="rgba(150,100,40,.4)";for(let i=-5;i<6;i++){c.beginPath();for(let x=-R;x<=R;x+=R/14)c.lineTo(cx+x,cy+i*R*.19+Math.sin(x/R*5+i*1.7)*R*.05);c.stroke()}}
  else if(fd==="snow"){c.strokeStyle="rgba(60,130,170,.4)";for(let i=0;i<9;i++){const a=i*2.4,b=R*(.2+i*.085);c.beginPath();c.moveTo(cx+Math.cos(a)*b,cy+Math.sin(a)*b);c.lineTo(cx+Math.cos(a+.5)*b*1.1,cy+Math.sin(a+.5)*b*1.1);c.lineTo(cx+Math.cos(a+.7)*b*.8,cy+Math.sin(a+.7)*b*.8);c.stroke()}c.fillStyle="rgba(255,255,255,.5)";c.beginPath();c.ellipse(cx-R*.35,cy-R*.45,R*.3,R*.1,-.6,0,7);c.fill()}
  else{c.strokeStyle="rgba(255,255,255,.16)";for(const k of [.3,.6,.85]){c.beginPath();c.arc(cx,cy,R*k,0,7);c.stroke()}for(let i=0;i<12;i++){const a=i*PI/6;c.beginPath();c.moveTo(cx+Math.cos(a)*R*.08,cy+Math.sin(a)*R*.08);c.lineTo(cx+Math.cos(a)*R*.95,cy+Math.sin(a)*R*.95);c.stroke()}}
  c.restore();c.strokeStyle="#0f1a2c";c.lineWidth=3;c.beginPath();c.arc(cx,cy,R*.97,0,7);c.stroke();return {R,cx,cy}}
// こわれていくコマの絵。国の形の写しに、欠けとヒビを足していく
function chipArt(a){const s=sprite(a),cv=document.createElement("canvas");cv.width=s.cv.width;cv.height=s.cv.height;const c=cv.getContext("2d"),put=()=>{c.globalCompositeOperation="source-over";c.clearRect(0,0,cv.width,cv.height);c.drawImage(s.cv,0,0)};put();const A={a,s,cv,c,log:[],ok:s.ok};
  A.sync=()=>{if(!A.ok&&s.ok){A.ok=true;put();for(const f of A.log)f()}};
  A.hit=(ang,k)=>{const pt=D[a].s;let bx=0,by=0,m=-1e9;for(let i=0;i<pt.length;i+=2){const v=pt[i]*Math.cos(ang)+pt[i+1]*Math.sin(ang)+Math.random()*12;if(v>m){m=v;bx=pt[i];by=pt[i+1]}}
    const x=s.o+bx*s.k,y=s.o+by*s.k,q=9+k*26,sd=[0,1,2,3,4].map(()=>.6+Math.random()*.7),cr=[];{let px=x,py=y;for(let i=0;i<3;i++){px+=(s.o-x)*(.16+k*.16)+(Math.random()-.5)*26;py+=(s.o-y)*(.16+k*.16)+(Math.random()-.5)*26;cr.push([px,py])}}
    const f=()=>{c.globalCompositeOperation="source-atop";c.lineJoin="round";for(const [w,co] of [[5,"#0f1a2c"],[1.8,"#fff"]]){c.lineWidth=w;c.strokeStyle=co;c.beginPath();c.moveTo(x,y);cr.forEach(p=>c.lineTo(...p));c.stroke()}c.globalCompositeOperation="destination-out";c.beginPath();sd.forEach((v,i)=>{const n=i/5*2*PI;c.lineTo(x+Math.cos(n)*q*v,y+Math.sin(n)*q*v)});c.fill();c.globalCompositeOperation="source-over"};A.log.push(f);f()};
  return A}
function drawA(c,A,x,y,size,rot){A.sync();const s=A.s,z=size/100/s.k;c.save();c.translate(x,y);c.rotate(rot);c.scale(z,z);c.drawImage(A.cv,-s.o,-s.o);c.restore()}

window.MINI.add("koma",{nm:"国ゴマ",ds:"国の形のコマをぶつけ合う",art:'<svg viewBox="0 0 48 48"><path d="M24 4v8M8 14h32l-9 14-7 16-7-16z" fill="#e8453c" stroke="#0f1a2c" stroke-width="3" stroke-linejoin="round"/><path d="M12 20h24" stroke="#fff" stroke-width="3"/></svg>',
  rule:["14か国から1つえらんで回す。回転が止まる・こわれる・場外に出ると負け。最後まで回っていた人の勝ち","2人なら2回先に勝ったほう、3〜4人なら3回戦の合計点で決まる（使った国は、もう使えない）","面積が大きい国は重い。とがった国は攻撃が強い。丸い国は長く回る","2つのメーターを止めて、角度と勢いを決める","スタジアムの地形に合う国は有利","必殺技は1回戦につき1回だけ。押してから1〜2秒ためて出る"],
  async play(m){
    const N=m.ps.length,me=m.me,base=rng(m.seed),big=SHAPES.filter(a=>weight(a)>=7),mid=SHAPES.filter(a=>weight(a)<7&&weight(a)>=4.5),sm=SHAPES.filter(a=>weight(a)<4.5);
    const hand=m.ps.map(()=>shuffle([...shuffle(big,base).slice(0,4),...shuffle(mid,base).slice(0,6),...shuffle(sm,base).slice(0,4)],base));
    const used=m.ps.map(()=>[]),pt=m.ps.map(()=>0),lines=[],fds=shuffle(["sea","mt","des","snow"],base).slice(0,2);fds.splice(base()*3|0,0,"");
    let S=null,fd="",parts=[],rings=[],shards=[];
    const burst=(x,y,n,v0,co)=>{for(let q=0;q<n;q++){const a=Math.random()*7,v=v0*(.35+Math.random());parts.push([x,y,Math.cos(a)*v,Math.sin(a)*v,.35+Math.random()*.3,co])}};
    m.draw=(c,W,H,t,dt)=>{const {R,cx,cy}=stadium(c,W,H,fd,t);if(!S)return;const X=x=>cx+x*R,Y=y=>cy+y*R,{sim,p,art}=S;
      if(S.go)S.i=Math.min(sim.f.length-1,S.i+dt*60);const i=Math.floor(S.i),fr=sim.f[i];if(!fr)return;
      while(S.e<sim.ev.length&&sim.ev[S.e][0]<=i){const [,k,a,x,y,v,b,d0,d1]=sim.ev[S.e++],px=X(x),py=Y(y);
        if(k==="hit"){SND.clash(v);burst(px,py,5+v*20,90+v*260,"#ffe08a");if(v>.45){rings.push([px,py,0,v]);FX.shake($("mgSt"),.35+v*.8)}for(const [j,d] of [[a,d0],[b,d1]])if(d>.035){const q=fr[j];art[j].hit(Math.atan2(y-q[1],x-q[0])-q[2],Math.min(1,d*5));if(d>.07){SND.crack();burst(px,py,5,150,"#fff")}}}
        if(k==="sp"){const g=SPN[regOf(p[a].a)];SND.special();rings.push([px,py,0,1.6]);FX.big(`${g[0]} ${g[1]}！`,"hapf",800)}
        if(k==="land"){SND.land();rings.push([px,py,0,1.3]);FX.shake($("mgSt"),1.2)}
        if(k==="brk"){SND.crack();SND.bomb();FX.shake($("mgSt"),1.6);burst(px,py,40,320,"#ffe08a");rings.push([px,py,0,1.6]);const q=fr[a];for(let w=0;w<9;w++)shards.push({j:a,w,x:px,y:py,a:q[2],vx:Math.cos(w/9*2*PI+q[2])*R*(.5+Math.random()*.5),vy:Math.sin(w/9*2*PI+q[2])*R*(.5+Math.random()*.5),r:0,vr:(Math.random()-.5)*9,l:1.3})}
        if(k==="out"){SND.balloon();FX.shake($("mgSt"),1.2)}if(k==="stop")SND.put()}
      rings=rings.filter(q=>(q[2]+=dt*2.6)<1);for(const q of rings){c.strokeStyle=`rgba(255,255,255,${.8*(1-q[2])})`;c.lineWidth=7*(1-q[2])+1;c.beginPath();c.arc(q[0],q[1],q[2]*R*.34*q[3],0,7);c.stroke()}
      const last=i>=sim.f.length-1&&S.over,win=S.over?S.rank.indexOf(1):-1;if(last)S.spin+=dt*38;
      p.forEach((q,j)=>{const b=fr[j];let x=b[0],y=b[1],st=b[5],z=sim.o[j].rd*R*1.75,rot=b[2];if(st==="brk")return;S.dt[j]=st?S.dt[j]+dt:0;
        c.save();let al=1;if(st==="out"){const k=Math.min(1,S.dt[j]*1.5);x*=1+k*1.3;y*=1+k*1.3;al=1-k;rot+=k*4}if(st==="stop")al=.75;if(last&&j===win)rot+=S.spin;const hop=b[6]>0?Math.sin(Math.min(1,b[6]/.75)*PI)*.5:0,px=X(x),py=Y(y);
        c.globalAlpha=al*.35;c.fillStyle="#000";c.beginPath();c.ellipse(px+4+hop*40,py+7+hop*60,z*.7,z*.62,0,0,7);c.fill();c.globalAlpha=al;
        if(!st&&b[3]>18){c.strokeStyle=colOf(m,j);c.globalAlpha=Math.min(.75,b[3]/110);c.lineWidth=3.5;for(let w=0;w<3;w++){c.beginPath();c.arc(px,py,z*(.8+w*.1),rot*1.3+w*2.1,rot*1.3+w*2.1+1.25);c.stroke()}c.globalAlpha=al}
        if(b[7]){c.strokeStyle="#fff";c.lineWidth=5;c.beginPath();c.arc(px,py,z*(1.05+Math.sin(t*20)*.05),0,7);c.stroke()}
        if(st==="stop"){c.translate(px,py);c.scale(1,.8);drawA(c,art[j],0,0,z,rot);c.scale(1,1.25);c.translate(-px,-py)}else drawA(c,art[j],px,py,z*(1+hop),rot);
        if(st!=="out"){c.font=`900 15px ${F9}`;c.textAlign="center";c.fillStyle=colOf(m,j);inkText(c,label(m,j),px,py-z*(.82+hop)-6)}c.restore()});
      for(const q of shards){q.l-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=1-dt*2;q.vy*=1-dt*2;q.r+=q.vr*dt;if(q.l<=0)continue;const z=sim.o[q.j].rd*R*1.75;c.save();c.globalAlpha=Math.min(1,q.l*1.6);c.translate(q.x,q.y);c.rotate(q.r+q.a);c.beginPath();c.moveTo(0,0);c.arc(0,0,z*1.6,q.w/9*2*PI-.02,(q.w+1)/9*2*PI+.02);c.closePath();c.clip();drawA(c,art[q.j],0,0,z,0);c.restore()}
      parts=parts.filter(q=>(q[4]-=dt)>0);c.lineWidth=2.5;for(const q of parts){c.strokeStyle=q[5];c.beginPath();c.moveTo(q[0],q[1]);q[0]+=q[2]*dt;q[1]+=q[3]*dt;c.lineTo(q[0]+q[2]*.035,q[1]+q[3]*.035);c.stroke()}
      // それぞれの「回転」と「体」の残り
      const bw=Math.min(170,(W-14)/N-10);p.forEach((q,j)=>{const b=fr[j],x=8+j*(bw+10),y=H-46;c.globalAlpha=b[5]?.45:1;c.fillStyle="rgba(15,26,44,.92)";c.beginPath();c.roundRect(x,y,bw,40,8);c.fill();c.textAlign="left";c.font=`900 12.5px ${F9}`;c.fillStyle=colOf(m,j);c.fillText(label(m,j).slice(0,9),x+7,y+14,bw-14);for(const [k,v,co] of [[19,b[5]==="stop"?0:Math.min(1,b[3]/100),"#7db8f0"],[29,b[5]==="brk"?0:b[4],"#f08a7d"]]){c.fillStyle="#44506a";c.fillRect(x+7,y+k,bw-14,6);c.fillStyle=co;c.fillRect(x+7,y+k,(bw-14)*v,6)}c.globalAlpha=1})};
    const need=N===2?2:99;
    for(let k=0;k<3&&Math.max(...pt)<need;k++){
      S=null;fd=fds[k];parts=[];rings=[];shards=[];const sd=STAD[fd];fact([[sd[0],sd[1],sd[2],"big"]]);msg(`第${k+1}回戦`,"国をえらんで、メーターを2回止めてください");
      const mine=await ask(m,40,done=>{let a=null,an=0;const el0=pickRow(hand[me],kinfo,used[me],x=>{a=x;go.disabled=false;const s=SPN[regOf(x)];$("mgSp").innerHTML=`必殺技：<b>${s[0]}${s[1]}</b>　${s[2]}`});
        if(fd)el0.querySelectorAll(".mgk").forEach(b=>{if(FIELD[fd].s.has(b.dataset.a))b.insertAdjacentHTML("beforeend",`<u class="mgfit">${FIELD[fd].ic}有利</u>`)});
        const el=$("mgCtl");el.insertAdjacentHTML("beforeend",`<p class="mgspd" id="mgSp">国をえらぶと、必殺技が出ます</p><div class="mgm an" id="mgGa"><em>角度</em><i class="pt" id="mgAn"></i></div><div class="mgm" id="mgGp"><em>勢い</em><i id="mgPw"></i></div><button class="start" id="mgGo" disabled>角度を止める</button>`);
        const go=$("mgGo");let t0=performance.now(),ph=0,pw=0;$("mgGp").classList.add("off");const iv=setInterval(()=>{const e=$("mgAn");if(!e||!m.on)return clearInterval(iv);const u=((performance.now()-t0)/(ph?620:1000))%2,v=u<1?u:2-u;if(!ph){an=Math.round(v*140-70);e.style.left=v*100+"%"}else{pw=Math.round(v*v*100);$("mgPw").style.width=pw+"%"}},16);
        go.onclick=()=>{if(!ph){ph=1;t0=performance.now();SND.pick();$("mgGp").classList.remove("off");el0.querySelectorAll(".mgk").forEach(b=>b.disabled=true);go.textContent="勢いを止めて、回す！";return}clearInterval(iv);SND.launch();done({a,an,pw})}},()=>({a:hand[me].find(a=>!used[me].includes(a)),an:20,pw:45}));
      ctl("");msg("ほかの人を待っています…");
      const p=await all(m,`k${k}`,mine,i=>{const l=hand[i].filter(a=>!used[i].includes(a)),g=l.filter(a=>fd&&FIELD[fd].s.has(a)),q=(g.length&&Math.random()<.6?g:l).sort((a,b)=>weight(b)-weight(a));return {a:q[Math.random()*Math.min(q.length,6)|0],an:Math.round((Math.random()-.5)*110),pw:35+Math.random()*60|0}});
      p.forEach((q,i)=>used[i].push(q.a));const sim=arenaSim(p,m.seed+k*7919,fd),bots=()=>m.ps.map((x,i)=>i).filter(i=>m.ps[i].cpu);let over=sim.run([],bots());
      S={sim,p,art:p.map(q=>chipArt(q.a)),i:0,e:0,go:false,over:false,spin:0,dt:p.map(()=>0)};fact();msg(p.map(q=>nm(q.a)).join(" 対 "),`あなた：${nm(mine.a)}（勢い${mine.pw}）`);
      for(const n of [3,2,1]){SND.count();FX.big(String(n),"cnt",600);await wait(m,600)}SND.go();SND.launch();S.go=true;
      // 1秒ごとに、必殺技を押したかどうかを送り合う。押した技は、次の次の1秒のはじめに出る
      let press=0,sent=false;const sp=SPN[regOf(mine.a)];ctl(`<button class="start mgspb" id="mgSpb">${sp[0]} 必殺技「${sp[1]}」</button><p class="mgspd">${sp[2]}</p>`);$("mgSpb").onclick=()=>{if(sent||press)return;press=1;SND.spinup();$("mgSpb").disabled=true;$("mgSpb").textContent="ためている…"};
      for(let w=0;!over&&w<40;w++){
        while(S.i<sim.f.length-2)await wait(m,16);
        const left=i=>!sim.o[i].st&&!sim.o[i].used&&!m.ps[i].cpu;
        if(left(me)){put(m,`k${k}w${w}`,press&&!sent?1:0);if(press)sent=true}else if($("mgSpb"))ctl("");
        const fire=[];if(w>=1)for(let i=0;i<N;i++)if(left(i)&&(i!==me||m.mv[`k${k}w${w-1}`])&&+await get(m,`k${k}w${w-1}`,i,()=>sim.o[i].s<40?1:0)===1)fire.push(i);
        over=sim.run(fire,bots());
      }
      ctl("");while(S.i<sim.f.length-2)await wait(m,16);
      const rk=sim.rank();S.rank=rk;S.over=true;rk.forEach((v,i)=>{pt[i]+=N===2?(v===1?1:0):N-v});const wi=rk.indexOf(1),lo=sim.o[me].st;score(m,pt);SND.spinup();
      const last=sim.dead[sim.dead.length-1],bk=last!=null?sim.o[last]:null,why=!bk?["⏱️","時間切れ","回転が多く残っていた"]:bk.st==="brk"?["💥","こわした！",`${nm(p[last].a)}がこなごなに`]:bk.st==="out"?["🌬️","場外にはじき出した！",`${nm(p[last].a)}が飛んでいった`]:["🌀","最後まで回っていた！",`${nm(p[last].a)}の回転が止まった`];
      const lead=[];const W0=weight(p[wi].a);if(fd&&FIELD[fd].s.has(p[wi].a))lead.push([FIELD[fd].ic,"地形が有利",STAD[fd][1]]);if(W0>=7)lead.push(["🪨","重い国",`重さ ${W0}`]);else if(long(p[wi].a)>=6)lead.push(["🗡️","攻撃が強い",`攻撃 ${long(p[wi].a)}`]);else if(round(p[wi].a)>=6)lead.push(["🌀","よくねばる",`ねばり ${round(p[wi].a)}`]);
      fact([why.concat("big"),...lead.slice(0,2)]);
      const tx=N===2?(wi===me?"あなたの勝ち！":"相手の勝ち"):`${label(m,wi)}が1位（あなたは${rk[me]}位）`;msg(tx,`${nm(p[wi].a)}が残りました`);lines.push(`第${k+1}回戦：${nm(mine.a)}　${N===2?(wi===me?"勝ち":"負け"):rk[me]+"位"}${lo==="brk"?"（こわされた）":lo==="out"?"（場外）":""}`);
      if(wi===me){if(window.GSX){if(sim.o.some(b=>b.st==="brk"&&b.by===me))GSX.mini("mk2",1);if(weight(mine.a)<=3&&p.some((q,i)=>i!==me&&weight(q.a)>=8))GSX.mini("mk3",1)}SND.clap()}
      await wait(m,3300);fact();
    }
    const rk=places(pt);if(rk[me]===1&&window.GSX&&rk.filter(x=>x===1).length===1)GSX.mini("mk1",1,"add");
    return {win:rk[me]>1?-1:rk.filter(x=>x===1).length>1?0:1,rank:rk[me],lines};
  }});

// ================= 国ぶっ飛ばし =================
const NEAR=[[400,"東京から大阪くらい"],[1150,"東京からソウルくらい"],[2100,"東京から台北くらい"],[3000,"東京からマニラくらい"],[4600,"東京からバンコクくらい"],[5850,"東京からデリーくらい"],[7800,"東京からシドニーくらい"],[9700,"東京からパリくらい"],[10900,"東京からニューヨークくらい"],[18500,"東京からブエノスアイレスくらい"],[20000,"地球を半周"]];
const near=d=>{let b=null;for(const x of NEAR)if(d>=x[0]*.85)b=x;return b?b[1]:"東京から富士山くらい"};
const tinfo=a=>bars("重さ",weight(a))+bars("ころがり",round(a))+bars("風に乗る",long(a));
// アイテム：[絵, 名前, 説明, 音, はずれか]
const ITEM={bomb:["💣","爆弾","爆発して大きく前へ","bomb"],banana:["🍌","バナナ","着地ですべる","banana"],balloon:["🎈","風船","しばらく浮く","balloon"],wind:["🌀","つむじ風","上に巻き上げる","wind"],magnet:["🧲","磁石","後ろに引きもどされる","magnet",1],rock:["🪨","岩","ぶつかって止まりかける","rock",1],eagle:["🦅","ワシ","つかんで運んでくれる","eagle"],rocket:["🚀","ロケット","一気に加速","rocket"],wave:["🌊","大波","海の上をはずんで進む","wave"],star:["⭐","スター","何にもじゃまされない","star"]};
const IK=Object.keys(ITEM);
// コースに落ちているアイテムの場所と中身。人によって中身がちがう
function course(seed){const r=rng(seed),l=[];let x=42+r()*26;while(x<3200){l.push([x,IK[r()*IK.length|0]]);x+=46+r()*58}return l}
// ang＝0〜90度、pw＝0〜100。100をこえて引くと、すっぽ抜ける
function fly(q,wind,items){
  const w=weight(q.a),rd=round(q.a),lg=long(q.a),dt=1/60,slip=q.pw>100,an=q.an*PI/180,v=(slip?42:14+q.pw*.98)*(1.235-w*.034),it=items||[];
  let x=0,y=1.5,vx=dcos(an)*v,vy=dsin(an)*v,n=0,rot=0,k=0;const f=[[0,1.5,0,0]],bo=[],got=[],dr=.0026+.0042*(11-w)/10,lf=.0026*lg,E={};
  while(n<60*45){n++;for(const i in E)if((E[i]-=dt)<=0)delete E[i];
    while(k<it.length&&x>=it[k][0]){const t=it[k][1],bad=ITEM[t][4];got.push([f.length,t,bad&&E.star?1:0,it[k][0]]);k++;if(bad&&E.star)continue;
      if(t==="bomb"){vx=Math.max(vx,4)+15;vy=Math.max(0,vy)+15;y=Math.max(y,.1)}if(t==="banana")E.banana=6;if(t==="balloon"){E.balloon=2.4;vy=Math.max(vy,3);y=Math.max(y,.2);vx=Math.max(vx,9)}
      if(t==="wind"){vy=Math.max(0,vy)+25;y=Math.max(y,.1)}if(t==="magnet"){vx=-Math.abs(vx)*.35-5;E.mag=1.1}if(t==="rock"){vx*=.22;vy=Math.min(0,vy*.3)}
      if(t==="eagle"){E.eagle=1.9;E.ey=Math.max(y,14);E.ev=Math.max(26,vx)}if(t==="rocket"){E.rocket=.9;y=Math.max(y,.1)}if(t==="wave")E.wave=5;if(t==="star")E.star=4}
    if(E.eagle){vx=E.ev;vy=(E.ey-y)*2.4;E.ey&&(E.ey=Math.max(E.ey,1)+dt)}
    else{const rx=E.star?0:vx-wind,sp=Math.sqrt(rx*rx+vy*vy);let ax=E.star?0:-dr*sp*rx,ay=-9.8-(E.star?0:dr*sp*vy);if(vx>0&&!E.star)ay+=Math.min(6.5,lf*rx*rx*.12); // 細長い国は、つばさのように浮く
      if(E.mag)ax+=9;if(E.balloon)ay=ay*.06-vy*.5;if(E.rocket){ax+=34;ay+=11}vx+=ax*dt;vy+=ay*dt}
    x+=vx*dt;y+=vy*dt;rot+=vx*dt*.09;if(x<0){x=0;vx=Math.abs(vx)*.4}
    if(y<0){y=0;bo.push([f.length,E.wave?1:0]);const e=E.wave?.82:.28+rd*.03;vy=-vy*e;if(E.wave){vy=Math.max(vy,7);vx=Math.max(vx*.97,13)}else vx*=E.star?.97:E.banana?.95:.62+rd*.028;if(vy<1.6)vy=0;if(Math.abs(vx)<.8&&!E.mag)break}
    if(y===0&&vy===0){vx*=1-dt*(E.star?.1:E.banana?.35:1.9-rd*.11);if(Math.abs(vx)<.8&&!E.mag)break}
    f.push([x,y,rot,E.star?1:E.balloon?2:E.eagle?3:E.rocket?4:E.wave?5:0])}
  return {f,bo,got,km:Math.max(0,Math.round(x*9)),slip};
}
window.MINI.add("toss",{nm:"国ぶっ飛ばし",ds:"パチンコで国を遠くへ飛ばす",art:'<svg viewBox="0 0 48 48"><path d="M16 44V26L8 8M16 26L26 8" fill="none" stroke="#0f1a2c" stroke-width="9" stroke-linecap="round"/><path d="M16 44V26L8 8M16 26L26 8" fill="none" stroke="#c98a4b" stroke-width="4.5" stroke-linecap="round"/><path d="M8 9L34 24 26 9" fill="none" stroke="#e8453c" stroke-width="3"/><circle cx="36" cy="25" r="7" fill="#2fa894" stroke="#0f1a2c" stroke-width="3"/></svg>',
  rule:["12か国から1つえらび、後ろに引っぱってはなす。3回の合計距離で勝負","引っぱるほど強く飛ぶ。ただし100をこえると、すっぽ抜ける","丸い国はよく転がり、細長い国は風に乗る。軽い国は風の影響が大きい","とちゅうの「？」を通ると、10種類のアイテムのどれかが起きる（中身は人によってちがう）"],
  more:`<div class="mgit">${IK.map(k=>`<span class="${ITEM[k][4]?"bad":""}"><i>${ITEM[k][0]}</i>${ITEM[k][2]}</span>`).join("")}</div>`,
  async play(m){
    const r=rng(m.seed),me=m.me,N=m.ps.length,sum=m.ps.map(()=>0),lines=[];let S={ph:"aim",a:null,wind:0,dx:0,dy:0,cam:0},fl=[];
    const aim=()=>{const l=Math.sqrt(S.dx*S.dx+S.dy*S.dy),t=performance.now()/1000,p=l/S.mx*100,wb=Math.max(0,p-35)/65;return {pw:Math.max(0,Math.min(125,Math.round(p+Math.sin(t*6.1)*7*wb))),an:Math.max(5,Math.min(85,Math.round((Math.atan2(S.dy,-S.dx)*180/PI+Math.sin(t*4.3+1)*6*wb)*10)/10))}};
    m.draw=(c,W,H,t,dt)=>{const gy=H-Math.min(90,H*.2),z=Math.min(7.4,Math.max(3.7,W/112));S.mx=Math.min(W*.3,150);
      let cam=0,tops=0;if(S.ph==="fly"){S.i+=dt*60*S.sp;S.pos=S.res.map(q=>q.f[Math.min(q.f.length-1,Math.floor(S.i))]);cam=Math.max(0,S.pos[me][0]*z-W*.42);tops=Math.max(0,S.pos[me][1]*z-(gy-120))}
      S.cam+=(cam-S.cam)*Math.min(1,dt*9);S.cy=(S.cy||0)+(tops-(S.cy||0))*Math.min(1,dt*6);const oy=S.cy,X=x=>90+x*z-S.cam,Y=y=>gy-y*z+oy;
      const g=c.createLinearGradient(0,0,0,H);const hi=Math.min(1,oy/1100);g.addColorStop(0,`rgb(${110-hi*90},${180-hi*140},${225-hi*140})`);g.addColorStop(1,"#e6f3f8");c.fillStyle=g;c.fillRect(0,0,W,H);
      c.fillStyle="rgba(255,255,255,.85)";for(let i=0;i<9;i++){const x=((i*260-S.cam*.4)%(W+300)+W+300)%(W+300)-120,y=40+(i*67)%190+oy*.6;if(y<gy-30){c.beginPath();c.ellipse(x,y,50,16,0,0,7);c.ellipse(x+27,y-10,30,15,0,0,7);c.fill()}}
      const my=S.ph==="fly"?S.pos[me]:null,sea=my&&my[3]===5;c.fillStyle=sea?"#3b8fc2":"#6fa36a";c.fillRect(0,gy+oy+6,W,H);c.fillStyle="#0f1a2c";c.fillRect(0,gy+oy+4,W,3);
      if(sea){c.strokeStyle="#fff";c.lineWidth=3;c.beginPath();for(let x=0;x<=W;x+=8)c.lineTo(x,gy+oy+14+Math.sin((x+S.cam)/22+t*6)*5);c.stroke()}
      c.textAlign="center";c.font="800 14px Rubik,'M PLUS Rounded 1c',sans-serif";const k0=Math.max(0,Math.floor((S.cam-130)/z*9/500)*500);for(let km=k0;km<k0+(W+260)/z*9+500;km+=500){const x=X(km/9);c.fillStyle="#0f1a2c";c.fillRect(x-1.5,gy+oy+4,3,km%1000?8:15);c.fillText(km.toLocaleString()+"km",x,gy+oy+33)}
      if(!sea)for(let i=0;i<10;i++){const x=((i*171-S.cam)%(W+200)+W+200)%(W+200)-60;c.fillStyle="#4c7f52";c.beginPath();c.moveTo(x,gy+oy+5);c.lineTo(x+11,gy+oy-22);c.lineTo(x+22,gy+oy+5);c.fill()}
      const sx=X(0),sy=Y(0),sz=a=>26+weight(a)*4;
      const band=(px,py)=>{c.strokeStyle="#e8453c";c.lineWidth=6;c.beginPath();c.moveTo(sx-16,sy-56);c.lineTo(px,py);c.lineTo(sx+16,sy-56);c.stroke()};
      const post=()=>{if(sx<-40)return;c.lineCap="round";for(const [w,col] of [[15,"#0f1a2c"],[9,"#c98a4b"]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(sx,sy+4);c.lineTo(sx,sy-30);c.lineTo(sx-16,sy-56);c.moveTo(sx,sy-30);c.lineTo(sx+16,sy-56);c.stroke()}c.lineCap="butt"};
      // アイテムの「？」の柱（自分のコース）
      const ci=S.ph==="fly"?S.its[me]:S.prev;if(ci)for(const [x0,kind] of ci){const x=X(x0);if(x<-30||x>W+30)continue;const passed=S.ph==="fly"&&S.hit>=x0;c.strokeStyle=passed?"rgba(15,26,44,.15)":"rgba(232,69,60,.5)";c.lineWidth=3;c.setLineDash([6,8]);c.beginPath();c.moveTo(x,0);c.lineTo(x,gy+oy);c.stroke();c.setLineDash([]);if(passed)continue;
        const by=Math.max(60,Math.min(gy+oy-28,my?Y(my[1])-10:gy-70))+Math.sin(t*4+x0)*5;c.fillStyle="#ffcc33";c.strokeStyle="#0f1a2c";c.lineWidth=3.5;c.beginPath();c.roundRect(x-21,by-21,42,42,10);c.fill();c.stroke();c.fillStyle="#0f1a2c";c.font="900 27px Rubik,sans-serif";c.fillText("？",x,by+10)}
      if(S.ph==="aim"){post();let px=sx,py=sy-56;if(S.drag){const q=aim(),an=q.an*PI/180,len=Math.min(80,q.pw*.7);px=sx-Math.cos(an)*len;py=sy-56+Math.sin(an)*len;band(px,py);
          c.setLineDash([5,8]);c.strokeStyle=q.pw>100?"#e8453c":"#0f1a2c";c.lineWidth=3.5;c.beginPath();c.moveTo(sx,sy-56);c.lineTo(sx+Math.cos(an)*q.pw*1.4,sy-56-Math.sin(an)*q.pw*1.4);c.stroke();c.setLineDash([]);
          c.font="900 36px Rubik,sans-serif";c.textAlign="left";c.lineWidth=7;c.strokeStyle="#fff";c.fillStyle=q.pw>100?"#e8453c":"#0f1a2c";const tx=`${q.pw}`,ty=`${Math.round(q.an)}度`;c.strokeText(tx,sx+66,sy-120);c.fillText(tx,sx+66,sy-120);c.font=`800 18px ${F9}`;c.strokeText(ty,sx+68,sy-96);c.fillText(ty,sx+68,sy-96)}else band(px,py);
        if(S.a)drawC(c,S.a,px,py,sz(S.a),0)}
      if(S.ph==="fly"){post();const od=S.res.map((q,j)=>j).sort((a,b)=>(a===me)-(b===me));
        for(const j of od){const q=S.res[j],b=S.pos[j],x=X(b[0]),y=Y(b[1]),mine=j===me,z0=sz(q.a),end=S.i>=q.f.length-1;
          while(q.b<q.bo.length&&q.bo[q.b][0]<=S.i){if(mine){q.bo[q.b][1]?SND.wave():SND.land();for(let w=0;w<7;w++)fl.push([x,y,(Math.random()-.5)*160,-Math.random()*150,.5,q.bo[q.b][1]?"#fff":"#a98b5c"])}q.b++}
          while(q.g<q.got.length&&q.got[q.g][0]<=S.i){const [,it,no,xx]=q.got[q.g++];if(mine){S.hit=xx;const I=ITEM[it];no?SND.star():SND[I[3]]();FX.big(`${I[0]} ${no?"スターで無効！":I[1]}`,"hapf",800);if(it==="bomb")FX.shake($("mgSt"),1.2);S.lb=[I[0],1.3];for(let w=0;w<16;w++){const a=Math.random()*7;fl.push([x,y-z0*.3,Math.cos(a)*190,Math.sin(a)*190,.5,it==="bomb"?"#e8453c":"#ffcc33"])}}}
          if(!mine&&(x<-60||x>W+60)){continue}
          c.globalAlpha=mine?1:.62;const yy=y-z0*.35;if(b[3]===2){c.font="44px sans-serif";c.textAlign="center";c.strokeStyle="#0f1a2c";c.lineWidth=2;c.beginPath();c.moveTo(x,yy-z0*.5);c.lineTo(x,yy-z0-12);c.stroke();c.fillText("🎈",x,yy-z0-12)}if(b[3]===3){c.font="48px sans-serif";c.textAlign="center";c.fillText("🦅",x,yy-z0*.65)}
          if(b[3]===4){c.fillStyle="#ff9a3c";for(let w=0;w<5;w++){c.beginPath();c.arc(x-z0*.6-w*11,yy+Math.sin(t*40+w)*5,10-w*1.6,0,7);c.fill()}}if(b[3]===1){c.strokeStyle=`hsl(${t*500%360} 90% 60%)`;c.lineWidth=5;c.beginPath();c.arc(x,yy,z0*.85,0,7);c.stroke()}
          drawC(c,q.a,x,yy,z0,b[2]);c.globalAlpha=1;c.font=`900 ${mine?18:14}px ${F9}`;c.textAlign="center";c.fillStyle=colOf(m,j);const lb=`${label(m,j)} ${Math.round(b[0]*9).toLocaleString()}km`,xx=Math.max(80,Math.min(W-80,x)),yl=mine?Math.max(96,yy-z0*.8-10):Math.min(H-10,y+30+16*j);inkText(c,lb,xx,yl)}
        // 画面の外にいる人
        let ky=26;for(const j of od)if(j!==me){const x=X(S.pos[j][0]);if(x<-60||x>W+60){c.font=`900 14px ${F9}`;c.textAlign=x>W?"right":"left";c.fillStyle=colOf(m,j);inkText(c,`${x>W?"":"◀ "}${label(m,j)} ${Math.round(S.pos[j][0]*9).toLocaleString()}km${x>W?" ▶":""}`,x>W?W-10:10,H-12-ky*.7);ky+=26}}}
      fl=fl.filter(q=>(q[4]-=dt)>0);for(const q of fl){q[0]+=q[2]*dt;q[1]+=q[3]*dt;q[3]+=260*dt;c.fillStyle=q[5];c.beginPath();c.arc(q[0],q[1],4,0,7);c.fill()}
    };
    const cv=m.cv,pd=e=>{if(S.ph!=="aim"||!S.a||!S.done)return;S.drag=true;S.x0=e.clientX;S.y0=e.clientY;S.dx=S.dy=0;try{cv.setPointerCapture(e.pointerId)}catch(_){}},pm=e=>{if(!S.drag)return;S.dx=Math.min(0,e.clientX-S.x0);S.dy=e.clientY-S.y0},pu=()=>{if(!S.drag)return;const q=aim();S.drag=false;if(q.pw<12){msg("もっと後ろに引っぱってください");return}S.done&&S.done({a:S.a,pw:q.pw,an:q.an})};
    cv.onpointerdown=pd;cv.onpointermove=pm;cv.onpointerup=cv.onpointercancel=pu;
    for(let k=0;k<3;k++){
      const ch=shuffle(SHAPES,r).slice(0,12),wind=(r()*17|0)-8,its=m.ps.map((_,i)=>course(m.seed+k*101+i*17+5));S={ph:"aim",a:ch[0],wind,dx:0,dy:0,cam:0,cy:0,prev:its[me]};
      fact([wind?["💨",`${wind>0?"追い風":"向かい風"} ${Math.abs(wind)}m`,wind>0?"軽い国・細長い国がよく飛ぶ":"重い国・丸い国が向いている",wind>0?"good":"bad"]:["🍃","風なし","国の形だけの勝負"],["🎁","「？」を通るとアイテム"]]);msg(`${k+1}回目`,"国をえらんで、画面を左下へ引っぱってはなす");
      const mine=await ask(m,35,done=>{S.done=done;const el=pickRow(ch,tinfo,[],a=>{S.a=a});el.firstChild.classList.add("on")},()=>({a:S.a,pw:60,an:40}));S.done=null;SND.boing();ctl("");S.drag=false;msg("ほかの人を待っています…");
      const p=await all(m,`t${k}`,mine,()=>({a:ch[Math.random()*12|0],pw:Math.random()<.1?108:70+Math.random()*29|0,an:28+Math.random()*26|0}));
      const res=p.map((q,i)=>Object.assign(fly(q,wind,its[i]),{a:q.a,b:0,g:0})),len=Math.max(...res.map(q=>q.f.length));S=Object.assign(S,{ph:"fly",i:0,sp:Math.max(1,Math.min(2.2,len/60/12)),res,its,hit:-1});SND.boing();msg(p.map(q=>nm(q.a)).join(" ・ "),res[me].slip?"すっぽ抜けた！":"");
      await wait(m,len/60/S.sp*1000+500);res.forEach((q,i)=>sum[i]+=q.km);score(m,sum.map(x=>x.toLocaleString()+"km"));const best=Math.max(...res.map(q=>q.km)),my=res[me].km;my>=best?SND.area():SND.land();
      fact([["📏",`${my.toLocaleString()}km`,near(my),"big"],[my>=best?"🥇":"🎯",my>=best?"この回は1位！":`1位は ${best.toLocaleString()}km`,""]]);if(window.GSX){GSX.mini("mtk",my);GSX.mini("mti",res[me].got.length)}
      msg(`${my.toLocaleString()}km`,near(my));lines.push(`${k+1}回目：${nm(mine.a)} ${my.toLocaleString()}km${res[me].got.length?`（アイテム${res[me].got.length}個）`:""}`);await wait(m,2900);
    }
    lines.push(`合計 ${sum[me].toLocaleString()}km`);const rk=places(sum);return {win:rk[me]>1?-1:rk.filter(x=>x===1).length>1?0:1,rank:rk[me],lines,card:{rows:m.ps.map((q,i)=>[label(m,i),sum[i].toLocaleString()+"km"])}};
  }});
window.MINI.test={spin,arenaSim,fly,course,ITEM,FIELD,hand0:SHAPES};
})();
