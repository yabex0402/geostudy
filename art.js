// 問題の図を部品から組み立てる（背景＋物）。絵はすべて自作。
// 書き方： "=背景 部品:引数:引数@x,y,大きさ …"  文字の中の空白は _
(function(){
const C={w:"#f4f4f2",k:"#1b1b1b",r:"#d7262e",y:"#f2c200",b:"#1f4fa8",lb:"#5aa9e6",g:"#1f8a4c",dg:"#2f5d34",lg:"#8fb35a",o:"#f08a1c",br:"#8a5a3a",tan:"#c9a878",gr:"#8d9196",lgr:"#c9ccce",dgr:"#4a4d52",cr:"#efe4c8",pk:"#e58fa8",pu:"#7a4fc4",te:"#1a9aa0",rs:"#b0503a",sd:"#e2cc99",mr:"#7d1b33",silver:"#cfd5da",lime:"#b9d81f"};
const c=(v,d)=>v?(C[v]||(v[0]==="#"?v:C[d]||d)):(C[d]||d);
const R=(x,y,w,h,f,extra="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${extra}/>`;
const P=(d,f,extra="")=>`<path d="${d}" fill="${f}" ${extra}/>`;
const L=(d,s,w=2,extra="")=>`<path d="${d}" stroke="${s}" stroke-width="${w}" fill="none" ${extra}/>`;
const O=(x,y,r,f,extra="")=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${extra}/>`;
const E=(x,y,a,b,f,extra="")=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${extra}/>`;
const T=(x,y,t,s=14,f="#1b1b1b",extra="")=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="800" fill="${f}" font-family="sans-serif" ${extra}>${t}</text>`;
const fit=(t,w,max)=>Math.min(max,Math.floor(w/Math.max(1,[...t].reduce((n,ch)=>n+(ch.charCodeAt(0)>255?1:.62),0))));
const seq=n=>[...Array(n).keys()];
const rnd=seed=>{let h=2166136261;for(const ch of seed){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return ()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return (h>>>0)/4294967296}};

// ---- 遠くの景色（地平線 y に置く） ----
const far={
  conifer:(y,r)=>seq(17).map(i=>{const x=i*13+r()*6-4,h=14+r()*18;return P(`M${x} ${y-h}L${x+7} ${y}L${x-7} ${y}Z`,i%2?"#2f5d3a":"#3c6b45")}).join(""),
  birch:(y,r)=>seq(12).map(i=>{const x=i*18+r()*8,h=22+r()*14;return R(x,y-h,2.5,h,"#eceae4")+E(x+1,y-h,8,11,"#7ca34e")}).join(""),
  broad:(y,r)=>seq(11).map(i=>{const x=i*21+r()*9-4,h=9+r()*9;return O(x,y-h*.7,h*.8,i%2?"#4f7f3c":"#628f46")}).join(""),
  palm:(y,r)=>seq(6).map(i=>{const x=i*38+r()*14,h=30+r()*22;return L(`M${x} ${y}q4 ${-h*.5} 1 ${-h}`,"#7a5a3a",2.6)+seq(5).map(k=>L(`M${x+1} ${y-h}q${(k-2)*7} ${-8+Math.abs(k-2)*3} ${(k-2)*11} ${Math.abs(k-2)*4}`,"#3f7a35",2.4)).join("")}).join(""),
  jungle:(y,r)=>seq(20).map(i=>{const x=i*11+r()*6,h=12+r()*22;return E(x,y-h*.5,9+r()*5,h*.65,["#2f6b34","#3d7f3b","#24592c"][i%3])}).join(""),
  acacia:(y,r)=>seq(4).map(i=>{const x=18+i*56+r()*16,h=22+r()*12;return L(`M${x} ${y}L${x} ${y-h}`,"#5a4030",2.5)+E(x,y-h,19,5,"#5f7a35")}).join(""),
  scrub:(y,r)=>seq(16).map(i=>E(i*13+r()*9,y-2-r()*3,5+r()*5,3+r()*3,i%2?"#7d8a55":"#96915c")).join(""),
  olive:(y,r)=>seq(12).map(i=>{const x=i*18+r()*5;return R(x-1,y-7,2,7,"#6b5340")+E(x,y-10,7,6,"#7f9165")}).join(""),
  cypress:(y,r)=>far.olive(y,r)+seq(5).map(i=>E(12+i*44+r()*14,y-20,4,20,"#2f4d32")).join(""),
  mountain:(y)=>P(`M-10 ${y}L42 ${y-58}L74 ${y-26}L122 ${y-72}L168 ${y-30}L190 ${y-48}L215 ${y}Z`,"#7f93a8")+P(`M42 ${y-58}L53 ${y-46}L45 ${y-47}L37 ${y-49}L32 ${y-47}ZM122 ${y-72}L136 ${y-58}L126 ${y-60}L118 ${y-56}L108 ${y-57}Z`,"#f4f7fa"),
  hills:(y)=>P(`M-10 ${y}Q30 ${y-38} 75 ${y-10}Q120 ${y-48} 165 ${y-14}Q190 ${y-30} 215 ${y}Z`,"#7e9c66"),
  drymt:(y)=>P(`M-10 ${y}L30 ${y-34}L55 ${y-30}L88 ${y-52}L130 ${y-22}L160 ${y-36}L215 ${y}Z`,"#b08d68"),
  mesa:(y)=>P(`M5 ${y}L20 ${y-32}L62 ${y-32}L75 ${y}ZM112 ${y}L122 ${y-44}L150 ${y-44}L158 ${y}Z`,"#b9694a")+L(`M17 ${y-24}H66M119 ${y-34}H152`,"#9a5038",2),
  dune:(y)=>P(`M-10 ${y}Q40 ${y-30} 88 ${y-6}Q130 ${y-38} 215 ${y}Z`,"#dfc48d"),
  snow:(y,r)=>P(`M-10 ${y}Q50 ${y-22} 100 ${y-8}Q150 ${y-26} 215 ${y}Z`,"#f2f6fa")+seq(5).map(i=>{const x=20+i*42+r()*10;return P(`M${x} ${y-24}L${x+6} ${y-4}L${x-6} ${y-4}Z`,"#4a6a5a")}).join(""),
  sea:(y)=>R(0,y-18,200,18,"#4a90c2")+L(`M10 ${y-11}h22M70 ${y-6}h30M140 ${y-13}h26`,"#cfe6f4",1.6),
  city:(y,r)=>seq(12).map(i=>{const x=i*17,h=20+r()*42;return R(x,y-h,15,h,["#9aa6b5","#b7b2a8","#8b96a8"][i%3])+seq(Math.floor(h/10)).map(k=>R(x+3,y-h+4+k*10,9,3,"#e9eef5")).join("")}).join(""),
  town:(y,r)=>seq(8).map(i=>{const x=i*26+r()*6,h=14+r()*10;return R(x,y-h,20,h,["#e8dcc6","#d8c2a8","#f0ebe0"][i%3])+P(`M${x-2} ${y-h}L${x+10} ${y-h-9}L${x+22} ${y-h}Z`,["#a8473a","#6b5a52","#8a6a4a"][i%3])+R(x+7,y-8,5,8,"#6b5340")}).join(""),
  white:(y,r)=>seq(9).map(i=>{const x=i*23+r()*5,h=12+r()*14;return R(x,y-h,20,h,"#f7f4ec",'stroke="#c9c0ac" stroke-width=".8"')+R(x+7,y-h+5,6,6,"#3f6ea5")}).join(""),
  flat:(y,r)=>seq(24).map(i=>R(i*9+r()*4,y-3-r()*4,5,4+r()*3,"#6f8f4a")).join("")
};
const BIO={
  nordic:["#bcd8f0","#6f8f56",["conifer"]],baltic:["#bfd9ee","#7d9a58",["conifer","birch"]],euro:["#bcd8f0","#7c9b5e",["broad","town"]],uk:["#c3d3df","#6f9a52",["hills","broad"]],
  med:["#aed4f4","#b3a46c",["hills","cypress"]],alps:["#b4d6f5","#6f9a55",["mountain","conifer"]],east:["#bcd8f0","#849a58",["hills","broad"]],steppe:["#b9daf5","#a8a45e",["flat"]],
  desert:["#a9d2f2","#d8b77c",["mesa"]],sand:["#b9dcf3","#dcc08a",["dune"]],arid:["#b4d8f4","#bfa06a",["drymt","scrub"]],savanna:["#b4d8f4","#b88a52",["acacia","scrub"]],redsoil:["#b4d8f4","#b0603c",["jungle"]],
  tropic:["#aedcf2","#6f9a48",["jungle","palm"]],island:["#a8def5","#e0cfa0",["sea","palm"]],asiahill:["#bcd8f0","#7f9a5c",["hills","broad"]],snowy:["#ccdbe8","#eef2f6",["snow"]],
  andes:["#a6d0f3","#a89066",["mountain","scrub"]],pampa:["#b6dbf6","#8fa860",["broad","flat"]],city:["#bfd8ec","#9aa08c",["city"]],flat:["#b9daf5","#94a862",["flat"]],nz:["#b6d8f2","#8aa556",["mountain","hills"]],ocean:["#a8def5","#d8c795",["sea"]]
};
const CCB={al:"med",ad:"alps",at:"alps",ax:"nordic",by:"baltic",be:"euro",ba:"alps",bg:"euro",hr:"med",cy:"med",cz:"euro",dk:"euro",ee:"baltic",fo:"uk",fi:"nordic",fr:"euro",de:"euro",gi:"med",gr:"med",hu:"steppe",is:"andes",ie:"uk",im:"uk",it:"med",je:"uk",xk:"alps",lv:"baltic",li:"alps",lt:"baltic",lu:"euro",mt:"med",mc:"med",me:"alps",nl:"euro",mk:"med",no:"nordic",pl:"baltic",pt:"med",ro:"euro",ru:"baltic",sm:"med",rs:"euro",sk:"alps",si:"alps",es:"med",se:"nordic",sj:"snowy",ch:"alps",ua:"steppe",gb:"uk",ge:"alps",
  af:"arid",bd:"tropic",bt:"alps",kh:"tropic",cn:"asiahill",cx:"island",cc:"island",hk:"city",in:"tropic",id:"tropic",iq:"sand",il:"arid",jp:"asiahill",jo:"sand",kz:"steppe",kg:"andes",la:"tropic",lb:"med",mo:"city",my:"tropic",mn:"steppe",np:"alps",om:"arid",pk:"arid",ps:"med",ph:"tropic",qa:"sand",kr:"asiahill",sg:"tropic",lk:"tropic",tw:"asiahill",th:"tropic",tr:"arid",ae:"sand",vn:"tropic",
  bw:"savanna",eg:"sand",sz:"savanna",gh:"redsoil",ke:"savanna",ls:"andes",mg:"redsoil",ml:"sand",mu:"island",na:"arid",ng:"redsoil",re:"island",rw:"redsoil",st:"tropic",sn:"savanna",za:"savanna",tz:"savanna",tn:"med",ug:"redsoil",
  bm:"island",ca:"nordic",cr:"tropic",cw:"island",do:"tropic",gl:"snowy",gt:"tropic",mq:"island",mx:"arid",pa:"tropic",pm:"nordic",pr:"tropic",us:"euro",vi:"island",
  as:"island",au:"savanna",gu:"island",nz:"nz",mp:"island",ar:"pampa",bo:"andes",br:"redsoil",cl:"andes",co:"andes",ec:"andes",fk:"uk",py:"redsoil",pe:"andes",uy:"pampa"};
const farOf=(bio,y,r)=>BIO[bio][2].map((n,i)=>far[n](y-(i===0&&BIO[bio][2].length>1?3:0),r)).join("");
const skyOf=bio=>R(0,0,200,240,BIO[bio][0])+R(0,90,200,150,"#fff",'opacity=".35"')+[[40,34],[150,22]].map(([x,y])=>E(x,y,22,7,"#fff",'opacity=".7"')+E(x+10,y-5,13,7,"#fff",'opacity=".7"')).join("");
const scene=(bio,seed,h=150)=>{const r=rnd(seed+bio);return skyOf(bio)+farOf(bio,h,r)+R(0,h,200,240-h,BIO[bio][1])+seq(22).map(()=>{const x=r()*200,y=h+8+r()*(232-h);return L(`M${x} ${y}l-2 -5M${x} ${y}l2 -5`,"#00000026",1.4)}).join("")};
const BGN={jp:"asiahill"};
// 今ある図の空の上に、国に合った背景を重ねる
const HZ={road:120,rail:146,curb:146,bollard:166,pole:204,sign:200,jreg:204};
window.withBG=function(svg,cc,mode,seed){
  const bio=CCB[cc]||BGN[cc]||"euro",r=rnd((seed||"")+cc+mode);
  const rail=mode==="road"&&svg.includes("M0 150 L200 120");
  const h=HZ[rail?"rail":mode]||200;
  const back=skyOf(bio)+farOf(bio,h,r);
  let out=svg.replace(/(<rect width="200" height="240" fill="url\(#[fj]sky\)"\/>)/,(m,a)=>a+back);
  // 草の地面の色を、その国の土の色にする
  if(out!==svg&&bio!=="snowy")out=out.replace(/#7c9b5e|#8fa07a/g,BIO[bio][1]);
  return out;
};
window.ART_BIO=CCB;window.ART_LIB={C,c,R,P,L,O,E,T,fit,seq,rnd,scene,far,BIO};
})();
