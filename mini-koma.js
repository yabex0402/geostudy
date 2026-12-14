// 息抜き：国ゴマ（国の形のコマをぶつける）と、国ぶっ飛ばし（パチンコで国を飛ばす）
(function(){
const L=window.MINI.lib,{D,PI,dsin,dcos,rng,shuffle,SHAPES,nm,weight,round,long,drawC,thumb,bars,wait,put,get,ask,msg,ctl,score,sfx,opp,$,FX}=L;

// 手で選ぶカードのならび。on(a) で選んだ国を返す
function pickRow(list,info,used,on){const el=ctl(`<div class="mgpk"></div>`).firstChild;
  list.forEach(a=>{const b=document.createElement("button");b.className="mgk";b.disabled=used.includes(a);b.dataset.a=a;b.append(thumb(a,54));b.insertAdjacentHTML("beforeend",`<b>${nm(a)}</b>${info(a)}`);b.onclick=()=>{el.querySelectorAll(".mgk").forEach(x=>x.classList.toggle("on",x===b));sfx("tap");on(a)};el.append(b)});return el}

// ================= 国ゴマ =================
const ST=[["まっすぐ攻める","相手に向かって体当たり"],["まん中を守る","まん中でどっしり回る"],["ぐるぐる回る","外がわを走って、すきをねらう"]];
const kinfo=a=>bars("重さ",weight(a))+bars("ねばり",round(a))+bars("とげ",long(a));
const EDGE=(a,b)=>a===b?1:(a===0&&b===2)||(a===2&&b===1)||(a===1&&b===0)?1.2:1;
// 1回分の計算。p＝[{a,st,pw}] 、同じ入力なら必ず同じ結果になる
function spin(p,seed){
  const r=rng(seed),dt=1/120,th=r()*2*PI,f=[],ev=[];
  const o=p.map((q,i)=>{const w=weight(q.a),an=th+i*PI,c=dcos(an),s=dsin(an),v=q.st===0?1.5-.05*w:q.st===1?.5:1.35;
    return {w,m:1.6+w*.75,rd:.12+w*.0085,at:long(q.a),sd:round(q.a),st:q.st,x:c*.74,y:s*.74,vx:q.st===2?-s*v:-c*v,vy:q.st===2?c*v:-s*v,s:74+q.pw*.26,a:0}});
  let res=null,t=0,hitT=0;
  for(let n=0;n<120*30&&!res;n++){t+=dt;
    o.forEach((b,i)=>{const e=o[1-i],kk=b.st===1?5.5:b.st===2?2.4:2.2;let ax=-kk*b.x,ay=-kk*b.y;
      if(b.st===0){const dx=e.x-b.x,dy=e.y-b.y,d=Math.sqrt(dx*dx+dy*dy)||1;ax+=dx/d*(2.6-.08*b.w);ay+=dy/d*(2.6-.08*b.w)}
      const tg=b.st===2?1.05:.5;ax+=-b.y*tg*b.s/60;ay+=b.x*tg*b.s/60;
      ax+=(r()-.5)*2.4;ay+=(r()-.5)*2.4;
      b.vx=(b.vx+ax*dt)*(1-.32*dt);b.vy=(b.vy+ay*dt)*(1-.32*dt);b.x+=b.vx*dt;b.y+=b.vy*dt;b.s-=dt*(4.6-.16*b.sd)*(b.st===1&&e.st===2?1.17:1);b.a+=b.s*dt*.42;
      // ふち：勢いが強いと場外、弱ければはね返る
      const R=Math.sqrt(b.x*b.x+b.y*b.y);if(R>1-b.rd*.4){const nx=b.x/R,ny=b.y/R,vn=b.vx*nx+b.vy*ny;if(vn>2.35){b.out=true}else if(vn>0){b.vx-=1.7*vn*nx;b.vy-=1.7*vn*ny;b.s-=.03;b.x=nx*(1-b.rd*.4);b.y=ny*(1-b.rd*.4)}}});
    const [p0,p1]=o,dx=p1.x-p0.x,dy=p1.y-p0.y,d=Math.sqrt(dx*dx+dy*dy)||1e-6,mn=p0.rd+p1.rd;
    if(d<mn){const nx=dx/d,ny=dy/d,rv=(p0.vx-p1.vx)*nx+(p0.vy-p1.vy)*ny,ms=p0.m+p1.m,ov=(mn-d)/2;p0.x-=nx*ov;p0.y-=ny*ov;p1.x+=nx*ov;p1.y+=ny*ov;
      if(rv>0&&t-hitT>.04){hitT=t;const J=(1.85*rv+.55+(p0.s+p1.s)*.0045)/ms;p0.vx-=J*p1.m*nx;p0.vy-=J*p1.m*ny;p1.vx+=J*p0.m*nx;p1.vy+=J*p0.m*ny;
        // 回し方の相性：攻める→回る に強い、回る→守る に強い、守る→攻める に強い
        const k0=EDGE(p0.st,p1.st),k1=EDGE(p1.st,p0.st);
        // ぶつかると横にもすべる
        const sl=(r()-.5)*.8;p0.vx+=-ny*sl;p0.vy+=nx*sl;p1.vx-=-ny*sl;p1.vy-=nx*sl;
        const pw=1.1+Math.min(3.2,rv);p0.s-=pw*(1.15+p1.at*.2)*(p1.m/ms)*1.7*k1;p1.s-=pw*(1.15+p0.at*.2)*(p0.m/ms)*1.7*k0;ev.push([f.length,p0.x+nx*p0.rd,p0.y+ny*p0.rd,Math.min(1,rv/2.5)])}}
    if(n%2===0)f.push(o.map(b=>[b.x,b.y,b.a,Math.max(0,b.s)]));
    const L0=o[0].out||o[0].s<=0,L1=o[1].out||o[1].s<=0;if(L0||L1)res={win:L0&&L1?(o[0].s===o[1].s?-1:o[0].s>o[1].s?0:1):L0?1:0,out:!!(o[0].out||o[1].out)};
  }
  return {f,ev,rd:o.map(b=>b.rd),win:res?res.win:(o[0].s===o[1].s?-1:o[0].s>o[1].s?0:1),out:res&&res.out};
}
function arena(c,W,H){const R=Math.min(W,H)*.45,cx=W/2,cy=H/2;c.fillStyle="#0f1a2c";c.beginPath();c.arc(cx,cy+5,R*1.06,0,7);c.fill();c.fillStyle="#e8453c";c.beginPath();c.arc(cx,cy,R*1.04,0,7);c.fill();c.lineWidth=3;c.strokeStyle="#0f1a2c";c.stroke();
  const g=c.createRadialGradient(cx,cy,R*.05,cx,cy,R);g.addColorStop(0,"#16243d");g.addColorStop(1,"#3d5f9a");c.fillStyle=g;c.beginPath();c.arc(cx,cy,R*.97,0,7);c.fill();c.stroke();
  c.strokeStyle="rgba(255,255,255,.16)";c.lineWidth=1.5;for(const k of [.3,.6,.85]){c.beginPath();c.arc(cx,cy,R*k,0,7);c.stroke()}for(let i=0;i<12;i++){const a=i*PI/6;c.beginPath();c.moveTo(cx+Math.cos(a)*R*.08,cy+Math.sin(a)*R*.08);c.lineTo(cx+Math.cos(a)*R*.95,cy+Math.sin(a)*R*.95);c.stroke()}return {R,cx,cy}}
function koma(c,a,x,y,size,rot,s,col){const z=size;c.save();c.fillStyle="rgba(0,0,0,.3)";c.beginPath();c.ellipse(x+3,y+6,z*.75,z*.7,0,0,7);c.fill();
  if(s>25){c.strokeStyle=col;c.globalAlpha=Math.min(.55,s/130);c.lineWidth=3;for(let i=0;i<3;i++){c.beginPath();c.arc(x,y,z*(.78+i*.1),rot*1.3+i*2.1,rot*1.3+i*2.1+1.1);c.stroke()}}c.restore();drawC(c,a,x,y,size,rot)}
window.MINI.add("koma",{nm:"国ゴマ",ds:"国の形のコマをぶつけ合う",art:'<svg viewBox="0 0 48 48"><path d="M24 4v8M8 14h32l-9 14-7 16-7-16z" fill="#e8453c" stroke="#0f1a2c" stroke-width="3" stroke-linejoin="round"/><path d="M12 20h24" stroke="#fff" stroke-width="3"/></svg>',
  rule:["5つの国から1つえらんで回す。2回先に勝ったほうの勝ち（使った国は、もう使えない）","面積が大きい国ほど重くて強い。丸い国は長く回り、細長い国は当たると痛い","回し方をえらび、メーターが高いところで止めると、勢いがつく","回転が止まるか、はじき出されたら負け"],
  async play(m){
    const base=rng(m.seed),hand=[0,1].map(()=>{const big=SHAPES.filter(a=>weight(a)>=7),mid=SHAPES.filter(a=>weight(a)<7&&weight(a)>=4.5),sm=SHAPES.filter(a=>weight(a)<4.5);return shuffle([...shuffle(big,base).slice(0,2),...shuffle(mid,base).slice(0,2),...shuffle(sm,base).slice(0,1)],base)});
    const used=[[],[]],pt=[0,0],me=m.me,ot=opp(m),lines=[];let show=null,parts=[];
    m.draw=(c,W,H,t,dt)=>{const {R,cx,cy}=arena(c,W,H);if(!show)return;const {res,p}=show;if(show.go)show.i+=dt*60;const i=Math.min(res.f.length-1,Math.floor(show.i)),fr=res.f[i];
      while(show.e<res.ev.length&&res.ev[show.e][0]<=i){const [,x,y,k]=res.ev[show.e++];sfx(k>.5?"hit":"tap");if(k>.6)FX.shake($("mgSt"));for(let q=0;q<6+k*14;q++){const a=Math.random()*7,v=60+Math.random()*200*(.5+k);parts.push([cx+x*R,cy+y*R,Math.cos(a)*v,Math.sin(a)*v,.45])}}
      p.forEach((q,j)=>{const b=fr[j];let x=b[0],y=b[1],al=1;const end=show.i>=res.f.length-1;if(end&&res.win!==j&&res.win>=0&&res.out){const k=Math.min(1,(show.i-res.f.length+1)/30);x*=1+k*.9;y*=1+k*.9;al=1-k*.7}if(end)show.i+=0;c.globalAlpha=al;koma(c,q.a,cx+x*R,cy+y*R,res.rd[j]*R*1.75,b[2],end&&res.win!==j?0:b[3],j===me?"#ffcc33":"#9fd0ff");c.globalAlpha=1;
        c.font="900 13px 'M PLUS Rounded 1c',sans-serif";c.textAlign="center";c.lineWidth=4;c.strokeStyle="#0f1a2c";c.fillStyle=j===me?"#ffcc33":"#fff";const ty=cy+y*R-res.rd[j]*R*1.35-6;c.strokeText(j===me?"あなた":"相手",cx+x*R,ty);c.fillText(j===me?"あなた":"相手",cx+x*R,ty);
        // 回転の残り
        const bw=Math.min(150,W*.34),bx=j===me?12:W-12-bw;c.fillStyle="#0f1a2c";c.fillRect(bx-2,H-22,bw+4,14);c.fillStyle="#44506a";c.fillRect(bx,H-20,bw,10);c.fillStyle=j===me?"#ffcc33":"#7db8f0";c.fillRect(bx,H-20,bw*Math.min(1,b[3]/100),10)});
      parts=parts.filter(q=>(q[4]-=dt)>0);c.strokeStyle="#ffe08a";c.lineWidth=2.5;for(const q of parts){c.beginPath();c.moveTo(q[0],q[1]);q[0]+=q[2]*dt;q[1]+=q[3]*dt;c.lineTo(q[0]+q[2]*.03,q[1]+q[3]*.03);c.stroke()}};
    for(let k=0;k<3&&Math.max(...pt)<2;k++){
      show=null;msg(`第${k+1}回戦`,"国と回し方をえらんで、メーターを止めてください");
      const mine=await ask(m,25,done=>{let a=null,st=0;pickRow(hand[me],kinfo,used[me],x=>{a=x;go.disabled=false});
        const el=$("mgCtl");el.insertAdjacentHTML("beforeend",`<div class="seg mgst">${ST.map(([n,d],i)=>`<button data-i="${i}" class="${i?"":"on"}">${n}<small>${d}</small></button>`).join("")}</div><div class="mgm"><i id="mgPw"></i></div><button class="start" id="mgGo" disabled>回す！</button>`);
        el.querySelectorAll(".mgst button").forEach(b=>b.onclick=()=>{st=+b.dataset.i;sfx("tap");el.querySelectorAll(".mgst button").forEach(x=>x.classList.toggle("on",x===b))});
        const go=$("mgGo"),t0=performance.now();let pw=0;const iv=setInterval(()=>{const e=$("mgPw");if(!e)return clearInterval(iv);const u=((performance.now()-t0)/900)%2;pw=Math.round((u<1?u:2-u)*100);e.style.width=pw+"%"},16);
        go.onclick=()=>{clearInterval(iv);sfx("attack");done({a,st,pw})}},()=>({a:hand[me].find(a=>!used[me].includes(a)),st:1,pw:50}));
      put(m,k,mine);ctl("");msg("相手を待っています…");
      const its=await get(m,k,()=>{const l=hand[ot].filter(a=>!used[ot].includes(a));return {a:l[Math.random()*l.length|0],st:Math.random()*3|0,pw:45+Math.random()*50|0}});
      const p=[];p[me]=mine;p[ot]=its;used[0].push(p[0].a);used[1].push(p[1].a);
      const res=spin(p,m.seed+k*7919);show={res,p,i:0,e:0,go:false};msg(`${nm(mine.a)}  対  ${nm(its.a)}`,`あなた：${ST[mine.st][0]}（勢い${mine.pw}）　相手：${ST[its.st][0]}（勢い${its.pw}）`);
      for(const n of [3,2,1]){FX.SFX.count(n);FX.big(String(n),"cnt",700);await wait(m,700)}FX.SFX.go();show.go=true;
      await wait(m,res.f.length/60*1000+700);
      if(res.win>=0)pt[res.win]++;sfx(res.win===me?"correct":"wrong");score(m,...pt);
      const tx=res.win<0?"引き分け":res.win===me?"あなたの勝ち！":"相手の勝ち";msg(tx,res.out?"場外にはじき出した":"最後まで回っていた");lines.push(`第${k+1}回戦：${nm(mine.a)} 対 ${nm(its.a)}　${tx}`);await wait(m,1900);
    }
    return {win:Math.sign(pt[me]-pt[ot]),lines};
  }});

// ================= 国ぶっ飛ばし =================
const NEAR=[[400,"東京から大阪くらい"],[1150,"東京からソウルくらい"],[2100,"東京から台北くらい"],[3000,"東京からマニラくらい"],[4600,"東京からバンコクくらい"],[5850,"東京からデリーくらい"],[7800,"東京からシドニーくらい"],[9700,"東京からパリくらい"]];
const near=d=>{let b=null;for(const x of NEAR)if(d>=x[0]*.85)b=x;return b?b[1]:"東京から富士山くらい"};
const tinfo=a=>bars("重さ",weight(a))+bars("ころがり",round(a))+bars("風に乗る",long(a));
// ang＝0〜90度、pw＝0〜100。100をこえて引くと、すっぽ抜ける
function fly(q,wind){
  const w=weight(q.a),rd=round(q.a),lg=long(q.a),dt=1/60,slip=q.pw>100,an=q.an*PI/180,v=(slip?42:14+q.pw*.98)*(1.235-w*.034);
  let x=0,y=1.5,vx=dcos(an)*v,vy=dsin(an)*v,n=0,bn=0,rot=0;const f=[[0,1.5,0]],bo=[],dr=.0026+.0042*(11-w)/10,lf=.0026*lg;
  while(n<60*40){n++;const rx=vx-wind,sp=Math.sqrt(rx*rx+vy*vy);let ax=-dr*sp*rx,ay=-9.8-dr*sp*vy;if(vx>0)ay+=Math.min(6.5,lf*rx*rx*.12); // 細長い国は、つばさのように浮く
    vx+=ax*dt;vy+=ay*dt;x+=vx*dt;y+=vy*dt;rot+=vx*dt*.09;
    if(y<0){y=0;bn++;bo.push(f.length);const e=.28+rd*.03;vy=-vy*e;vx*=.62+rd*.028;if(vy<1.6){vy=0}if(Math.abs(vx)<.8)break}
    if(y===0&&vy===0){vx*=1-dt*(1.9-rd*.11);if(Math.abs(vx)<.8)break}
    f.push([x,y,rot])}
  return {f,bo,km:Math.max(0,Math.round(x*9)),slip};
}
window.MINI.add("toss",{nm:"国ぶっ飛ばし",ds:"パチンコで国を遠くへ飛ばす",art:'<svg viewBox="0 0 48 48"><path d="M16 44V26L8 8M16 26L26 8" fill="none" stroke="#0f1a2c" stroke-width="9" stroke-linecap="round"/><path d="M16 44V26L8 8M16 26L26 8" fill="none" stroke="#c98a4b" stroke-width="4.5" stroke-linecap="round"/><path d="M8 9L34 24 26 9" fill="none" stroke="#e8453c" stroke-width="3"/><circle cx="36" cy="25" r="7" fill="#2fa894" stroke="#0f1a2c" stroke-width="3"/></svg>',
  rule:["3つの国から1つえらび、後ろに引っぱってはなす。3回の合計距離で勝負","引っぱるほど強く飛ぶ。ただし100をこえると、すっぽ抜ける","丸い国はよく転がり、細長い国は風に乗る。軽い国は風の影響が大きい"],
  async play(m){
    const r=rng(m.seed),me=m.me,ot=opp(m),sum=[0,0],lines=[];let S={ph:"aim",a:null,wind:0,dx:0,dy:0,cam:0};
    const aim=()=>{const l=Math.sqrt(S.dx*S.dx+S.dy*S.dy),t=performance.now()/1000,p=l/S.mx*100,wb=Math.max(0,p-35)/65;return {pw:Math.max(0,Math.min(125,Math.round(p+Math.sin(t*6.1)*7*wb))),an:Math.max(5,Math.min(85,Math.round((Math.atan2(S.dy,-S.dx)*180/PI+Math.sin(t*4.3+1)*6*wb)*10)/10))}};
    m.draw=(c,W,H,t,dt)=>{const gy=H-Math.min(90,H*.2),z=Math.min(5.4,Math.max(2.6,W/150));S.mx=Math.min(W*.3,150);
      let cam=0,tops=0;if(S.ph==="fly"){S.i+=dt*60*S.sp;const pos=S.res.map(q=>q.f[Math.min(q.f.length-1,Math.floor(S.i))]);const lead=Math.max(pos[0][0],pos[1][0]);cam=Math.max(0,lead*z-W*.5);tops=Math.max(0,pos[me][1]*z-(gy-90));S.pos=pos}
      S.cam+=(cam-S.cam)*Math.min(1,dt*9);S.cy=(S.cy||0)+(tops-(S.cy||0))*Math.min(1,dt*6);const oy=S.cy,X=x=>90+x*z-S.cam,Y=y=>gy-y*z+oy;
      const g=c.createLinearGradient(0,0,0,H);const hi=Math.min(1,oy/900);g.addColorStop(0,`rgb(${110-hi*90},${180-hi*140},${225-hi*140})`);g.addColorStop(1,"#e6f3f8");c.fillStyle=g;c.fillRect(0,0,W,H);
      c.fillStyle="rgba(255,255,255,.85)";for(let i=0;i<9;i++){const x=((i*260-S.cam*.4)%(W+300)+W+300)%(W+300)-120,y=40+(i*67)%190+oy*.6;if(y<gy-30){c.beginPath();c.ellipse(x,y,44,14,0,0,7);c.ellipse(x+24,y-9,26,13,0,0,7);c.fill()}}
      c.fillStyle="#6fa36a";c.fillRect(0,gy+oy+6,W,H);c.fillStyle="#0f1a2c";c.fillRect(0,gy+oy+4,W,3);
      c.textAlign="center";c.font="800 12px Rubik,'M PLUS Rounded 1c',sans-serif";for(let km=0;km<14000;km+=500){const x=X(km/9);if(x<-40||x>W+40)continue;c.fillStyle="#0f1a2c";c.fillRect(x-1.5,gy+oy+4,3,km%1000?8:15);c.fillText(km.toLocaleString()+"km",x,gy+oy+32)}
      for(let i=0;i<10;i++){const x=(i*171-S.cam*1)%(W+200);const q=x<-60?x+W+200:x;c.fillStyle="#4c7f52";c.beginPath();c.moveTo(q,gy+oy+5);c.lineTo(q+9,gy+oy-18);c.lineTo(q+18,gy+oy+5);c.fill()}
      const sx=X(0),sy=Y(0);
      const band=(px,py)=>{c.strokeStyle="#e8453c";c.lineWidth=5;c.beginPath();c.moveTo(sx-13,sy-46);c.lineTo(px,py);c.lineTo(sx+13,sy-46);c.stroke()};
      const post=()=>{c.lineCap="round";for(const [w,col] of [[13,"#0f1a2c"],[8,"#c98a4b"]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(sx,sy+4);c.lineTo(sx,sy-24);c.lineTo(sx-13,sy-46);c.moveTo(sx,sy-24);c.lineTo(sx+13,sy-46);c.stroke()}};
      const sz=a=>18+weight(a)*3.2;
      if(S.ph==="aim"){post();let px=sx,py=sy-46;if(S.drag){const q=aim(),an=q.an*PI/180,len=Math.min(70,q.pw*.62);px=sx-Math.cos(an)*len;py=sy-46+Math.sin(an)*len;band(px,py);
          c.setLineDash([4,7]);c.strokeStyle=q.pw>100?"#e8453c":"#0f1a2c";c.lineWidth=3;c.beginPath();c.moveTo(sx,sy-46);c.lineTo(sx+Math.cos(an)*q.pw*1.1,sy-46-Math.sin(an)*q.pw*1.1);c.stroke();c.setLineDash([]);
          c.font="900 26px Rubik,sans-serif";c.textAlign="left";c.lineWidth=6;c.strokeStyle="#fff";c.fillStyle=q.pw>100?"#e8453c":"#0f1a2c";const tx=`${q.pw}`,ty=`${Math.round(q.an)}度`;c.strokeText(tx,sx+60,sy-100);c.fillText(tx,sx+60,sy-100);c.font="800 14px 'M PLUS Rounded 1c',sans-serif";c.strokeText(ty,sx+62,sy-80);c.fillText(ty,sx+62,sy-80)}else band(px,py);
        if(S.a)drawC(c,S.a,px,py,sz(S.a),0)}
      if(S.ph==="fly"){post();S.res.forEach((q,j)=>{const b=S.pos[j],x=X(b[0]),y=Y(b[1]);while(q.b<q.bo.length&&q.bo[q.b]<=S.i){q.b++;if(j===me)sfx("tap")}
          c.globalAlpha=j===me?1:.72;drawC(c,q.a,x,y-sz(q.a)*.35,sz(q.a),b[2]);c.globalAlpha=1;c.font="900 13px 'M PLUS Rounded 1c',sans-serif";c.textAlign="center";c.lineWidth=4;c.strokeStyle="#0f1a2c";c.fillStyle=j===me?"#ffcc33":"#fff";const lb=`${j===me?"あなた":"相手"} ${Math.round(b[0]*9).toLocaleString()}km`,xx=Math.max(60,Math.min(W-60,x)),yy=j===me?Math.max(44,y-sz(q.a)-12):Math.max(64,Math.min(H-10,y+sz(q.a)*.75+20));c.strokeText(lb,xx,yy);c.fillText(lb,xx,yy)})}
      // 風
      c.textAlign="right";c.font="900 14px 'M PLUS Rounded 1c',sans-serif";c.lineWidth=5;c.strokeStyle="#fff";c.fillStyle="#0f1a2c";const wt=S.wind===0?"風なし":S.wind>0?`追い風 ${S.wind}m`:`向かい風 ${-S.wind}m`;c.strokeText(wt,W-12,24);c.fillText(wt,W-12,24);
    };
    const cv=m.cv,pd=e=>{if(S.ph!=="aim"||!S.a||!S.done)return;S.drag=true;S.x0=e.clientX;S.y0=e.clientY;S.dx=S.dy=0;try{cv.setPointerCapture(e.pointerId)}catch(_){}},pm=e=>{if(!S.drag)return;S.dx=Math.min(0,e.clientX-S.x0);S.dy=e.clientY-S.y0},pu=()=>{if(!S.drag)return;const q=aim();S.drag=false;if(q.pw<12){msg("もっと後ろに引っぱってください");return}S.done&&S.done({a:S.a,pw:q.pw,an:q.an})};
    cv.onpointerdown=pd;cv.onpointermove=pm;cv.onpointerup=cv.onpointercancel=pu;
    for(let k=0;k<3;k++){
      const ch=shuffle(SHAPES,r).slice(0,3),wind=(r()*17|0)-8;S={ph:"aim",a:ch[0],wind,dx:0,dy:0,cam:0,cy:0};msg(`${k+1}回目`,"国をえらんで、画面を左下へ引っぱってはなす");
      const mine=await ask(m,30,done=>{S.done=done;const el=pickRow(ch,tinfo,[],a=>{S.a=a});el.firstChild.classList.add("on")},()=>({a:S.a,pw:60,an:40}));S.done=null;sfx("attack");
      put(m,k,mine);ctl("");S.drag=false;msg("相手を待っています…");
      const its=await get(m,k,()=>({a:ch[Math.random()*3|0],pw:Math.random()<.1?108:74+Math.random()*25|0,an:30+Math.random()*22|0}));
      const p=[];p[me]=mine;p[ot]=its;const res=p.map(q=>Object.assign(fly(q,wind),{a:q.a,b:0})),len=Math.max(...res.map(q=>q.f.length));S=Object.assign(S,{ph:"fly",i:0,sp:Math.max(1,len/60/6.5),res});sfx("attack");msg(`${nm(mine.a)}  対  ${nm(its.a)}`,res[me].slip?"すっぽ抜けた！":"");
      await wait(m,len/60/S.sp*1000+500);sum[0]+=res[0].km;sum[1]+=res[1].km;score(m,...sum.map(x=>x.toLocaleString()+"km"));const w=res[me].km-res[ot].km;sfx(w>=0?"correct":"wrong");
      msg(`${res[me].km.toLocaleString()}km`,`${near(res[me].km)}　相手は${res[ot].km.toLocaleString()}km`);lines.push(`${k+1}回目：${nm(mine.a)} ${res[me].km.toLocaleString()}km　相手：${nm(its.a)} ${res[ot].km.toLocaleString()}km`);await wait(m,2300);
    }
    lines.push(`合計：${sum[me].toLocaleString()}km　対　${sum[ot].toLocaleString()}km`);return {win:Math.sign(sum[me]-sum[ot]),lines};
  }});
window.MINI.test={spin,fly};
})();
