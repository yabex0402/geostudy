// キャンバスに地図をかく部品（世界一周・世界地図パズル・収集地図で使う）。指やマウスでの移動と拡大もここ
(function(){
const GS=window.GS,WC=window.WORLDC;
// 地域ごとに見せる範囲（経度・緯度）と、まん中の経度
const BOX={eu:[[-24,35],[44,35],[-24,71],[60,68],[10,72]],as:[[28,-10],[145,-10],[40,54],[145,50],[90,55]],af:[[-25,-35],[60,-35],[-25,37],[60,37]],na:[[-165,8],[-55,8],[-165,72],[-20,80]],sa:[[-82,-55],[-34,-55],[-82,12],[-34,12]],oc:[[112,-47],[-150,-47],[112,20],[-150,20]]};
const MID={eu:15,as:90,af:18,na:-95,sa:-58,oc:165};
const feat=id=>GS.feats.find(f=>String(f.id)===id);
// o={W,H,reg（なしは全世界）,codes（使う国コードの配列）,pad}
function make(o){
  const {W,H,reg}=o,pad=o.pad||14,pj=d3.geoNaturalEarth1();if(reg)pj.rotate([-MID[reg],0]);
  pj.fitExtent([[pad,pad],[W-pad,H-pad]],reg?{type:"MultiPoint",coordinates:BOX[reg]}:{type:"Sphere"});
  const gp=d3.geoPath(pj),V={W,H,reg,pj,k:1,x:0,y:0,items:[],by:new Map()},use=new Set();
  for(const a of o.codes){const c=WC.by.get(a);if(!c)continue;const f=feat(c.id),pt=WC.PT[a],it={a,ja:c.ja};
    if(f){use.add(f);const big=GS.largestPart(f);it.path=new Path2D(gp(f)||"");it.b=gp.bounds(big);it.c=gp.centroid(big);it.main=new Path2D(gp(big)||"");it.sz=Math.max(it.b[1][0]-it.b[0][0],it.b[1][1]-it.b[0][1])}
    if(pt)it.c=pj(pt);if(!it.c||!isFinite(it.c[0]))continue;
    it.dot=!f||!!pt||WC.SMALL.has(a)||it.sz<5;V.items.push(it);V.by.set(a,it)}
  V.rest=new Path2D();for(const f of GS.feats)if(!use.has(f)){const s=gp(f);if(s)V.rest.addPath(new Path2D(s))}
  V.sphere=new Path2D(gp({type:"Sphere"})||"");
  V.dotR=()=>Math.min(11,6.5+V.k*.8);
  V.scr=(x,y)=>[x*V.k+V.x,y*V.k+V.y];V.map=(x,y)=>[(x-V.x)/V.k,(y-V.y)/V.k];
  V.lim=()=>{V.k=Math.max(1,Math.min(26,V.k));const m=.35;V.x=Math.min(W*m,Math.max(W-W*V.k-W*m,V.x));V.y=Math.min(H*m,Math.max(H-H*V.k-H*m,V.y));if(V.k===1&&!V.drag){V.x=0;V.y=0}};
  V.zoom=(z,cx,cy)=>{const [mx,my]=V.map(cx,cy);V.k=Math.max(1,Math.min(26,V.k*z));V.x=cx-mx*V.k;V.y=cy-my*V.k;V.lim()};
  V.focus=(a,k)=>{const it=V.by.get(a);if(!it)return;V.k=Math.max(1,Math.min(26,k||Math.min(8,W/Math.max(40,(it.sz||8)*3))));V.x=W/2-it.c[0]*V.k;V.y=H/2-it.c[1]*V.k;V.lim()};
  const cc=document.createElement("canvas").getContext("2d");
  // 押した場所の国。小さい国の点を先に見る
  V.hit=(x,y)=>{const [mx,my]=V.map(x,y);let best=null,bd=Math.max(17,V.dotR()+7);for(const it of V.items)if(it.dot){const [sx,sy]=V.scr(...it.c),d=Math.hypot(sx-x,sy-y);if(d<bd){bd=d;best=it}}if(best&&bd<=V.dotR()+3)return best.a;
    for(const it of V.items)if(it.path&&cc.isPointInPath(it.path,mx,my))return best&&bd<12?best.a:it.a;if(best)return best.a;
    let n=null,nd=16;for(const it of V.items){const [sx,sy]=V.scr(...it.c),d=Math.hypot(sx-x,sy-y);if(d<nd&&(it.sz||0)*V.k<26){nd=d;n=it}}return n&&n.a};
  // fill(it) → 色。label(it) → 文字（なければ出さない）
  V.draw=(c,s)=>{const q=c.getTransform();c.fillStyle=s.sea;c.fillRect(0,0,W,H);c.save();c.translate(V.x,V.y);c.scale(V.k,V.k);c.lineJoin="round";
    if(s.globe){c.fillStyle=s.globe;c.fill(V.sphere)}c.fillStyle=s.rest;c.fill(V.rest);c.lineWidth=.7/V.k;c.strokeStyle=s.line;c.stroke(V.rest);
    for(const it of V.items)if(it.path&&!(s.skip&&s.skip(it))){c.fillStyle=s.fill(it);c.fill(it.path);c.lineWidth=(s.lw||1)/V.k;c.strokeStyle=s.line;c.stroke(it.path)}c.restore();
    for(const it of V.items)if(it.dot&&!s.noDot){const [x,y]=V.scr(...it.c);if(x<-20||y<-20||x>W+20||y>H+20)continue;c.beginPath();c.arc(x,y,V.dotR(),0,7);c.fillStyle=s.fill(it);c.fill();c.lineWidth=2.2;c.strokeStyle=s.dotLine||"#0f1a2c";c.stroke()}
    if(s.label){c.textAlign="center";c.lineJoin="round";for(const it of V.items){const t=s.label(it);if(!t)continue;const [x,y]=V.scr(...it.c),o=typeof t==="object"?t:{t};c.font=`900 ${o.s||13}px 'M PLUS Rounded 1c',sans-serif`;c.lineWidth=4;c.strokeStyle=o.h||"rgba(255,255,255,.95)";c.fillStyle=o.c||"#0f1a2c";const yy=y+(it.dot?-V.dotR()-5:5);c.strokeText(o.t,x,yy);c.fillText(o.t,x,yy)}}};
  return V}
// 1本指で移動、2本指・ホイールで拡大。動かさずにはなしたら tap(x,y)
function control(cv,getV,tap,redraw){const P=new Map();let mv=0,last=null;const pos=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]},rd=()=>redraw&&redraw();
  cv.style.touchAction="none";
  cv.onpointerdown=e=>{try{cv.setPointerCapture(e.pointerId)}catch(_){}P.set(e.pointerId,pos(e));if(P.size===1)mv=0;else mv=99;last=null;const V=getV();if(V)V.drag=true};
  cv.onpointermove=e=>{const V=getV();if(!V||!P.has(e.pointerId))return;const a=P.get(e.pointerId),b=pos(e);
    if(P.size===1){const dx=b[0]-a[0],dy=b[1]-a[1];mv+=Math.abs(dx)+Math.abs(dy);if(mv>7){V.x+=dx;V.y+=dy;V.lim();rd()}}
    P.set(e.pointerId,b);if(P.size===2){const [p,q]=[...P.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]),cx=(p[0]+q[0])/2,cy=(p[1]+q[1])/2;if(last){V.x+=cx-last[1];V.y+=cy-last[2];V.zoom(d/last[0],cx,cy);rd()}last=[d,cx,cy]}};
  const up=e=>{if(!P.has(e.pointerId))return;const b=pos(e);P.delete(e.pointerId);last=null;const V=getV();if(V&&!P.size){V.drag=false;V.lim();rd()}if(e.type==="pointerup"&&!P.size&&mv<=7&&tap)tap(b[0],b[1])};
  cv.onpointerup=up;cv.onpointercancel=up;
  cv.onwheel=e=>{const V=getV();if(!V)return;e.preventDefault();const [x,y]=pos(e);V.zoom(Math.exp(-e.deltaY*.0016),x,y);rd()}}
const codes=reg=>WC.S.filter(c=>!reg||c.reg===reg).map(c=>c.a);
window.MAPV={make,control,codes};
})();
