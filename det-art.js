// 詳細編の図の部品。部品はすべて「足元の中心が (0,0)」で描く
(function(){
const {c,R,P,L,O,E,T,fit,seq,rnd,far,BIO,scene}=window.ART_LIB;
const txt=s=>String(s==null?"":s).replace(/_/g," ");
const post=(h,col="#9ea3a8",w=6)=>R(-w/2,-h,w,h,col,'stroke="#555" stroke-width=".7"');
const wires=y=>L(`M-110 ${y}Q0 ${y+9} 110 ${y}M-110 ${y+14}Q0 ${y+23} 110 ${y+14}`,"#2b2b2b",1.1);
const ins=(x,y,col="#e9e9e2")=>R(x-2.5,y-8,5,8,col,'stroke="#666" stroke-width=".7" rx="1.5"');
const arm=(y,w,col="#5c5f63")=>R(-w/2,y,w,5,col);
const body=(col,h,top=5,bot=8,stroke="#4a4844")=>P(`M${-top} ${-h}L${top} ${-h}L${bot} 0L${-bot} 0Z`,col,`stroke="${stroke}" stroke-width=".9"`);
const wheel=(x,y,r=9)=>O(x,y,r,"#222")+O(x,y,r*.42,"#aaa");
const win=(x,y,w,h,col="#7fa7c9")=>R(x,y,w,h,col,'stroke="#555" stroke-width=".7"');
const leafc="#3f7a35";

const K={
// ===== 電柱 =====
// pole:本体:腕:付属   本体 con/sq/wood/metal/ladder/holes/lattice/round  腕 bar/two/tri/trap/a/trident/v/t/pins/off/stag/arm1/none
pole(a,b,d,e,f){
  const t=a||"con",top=b||"bar",col=t==="wood"?"#8a6440":t==="metal"?"#8f969c":"#b9b6ae";
  let s=wires(-168);
  if(t==="lattice")s+=L("M-22 0L-6 -180L6 -180L22 0","#7b8187",3)+seq(9).map(i=>{const y=-i*20,w=21-i*1.7;return L(`M${-w} ${y}L${w-3} ${y-20}M${w} ${y}L${-w+3} ${y-20}`,"#7b8187",1.5)}).join("");
  else if(t==="ladder"){s+=body(col,180,7,11)+seq(14).map(i=>R(-3.5,-172+i*11.5,7,7,"#7b776f",'rx="1"')).join("")}
  else if(t==="holes"){s+=body(col,180,7,10)+seq(11).map(i=>O(0,-160+i*14,3.2,"#cfe3f4",'stroke="#666" stroke-width=".8"')).join("")}
  else if(t==="sq"){s+=body(col,180,6,9)+L("M0 -180V0","#8d8a83",1.4)}
  else if(t==="a"){s+=L("M-16 0L-2 -178M16 0L2 -178","#8a6440",6)+L("M-10 -60H10","#8a6440",5)}
  else if(t==="h"){s+=R(-24,-178,8,178,"#8a6440")+R(16,-178,8,178,"#8a6440")}
  else s+=body(col,180,t==="wood"?5:6,t==="wood"?8:9);
  if(t==="wood")s+=L("M-2 -170L-3 -6M3 -150L4 -30","#5e4128",.8);
  if(top==="bar")s+=arm(-170,70)+[-28,-12,12,28].map(x=>ins(x,-170)).join("");
  if(top==="two")s+=arm(-172,70)+arm(-154,58)+[-28,-10,10,28].map(x=>ins(x,-172)).join("");
  if(top==="many")s+=[0,1,2,3].map(i=>arm(-174+i*15,66)+[-27,-9,9,27].map(x=>ins(x,-174+i*15,"#fff")).join("")).join("");
  if(top==="tri")s+=P("M-34 -164L34 -164L0 -148Z","none",'stroke="#5c5f63" stroke-width="4"')+[-30,30].map(x=>ins(x,-166)).join("")+ins(0,-180);
  if(top==="trap")s+=L("M-36 -172H36L18 -152H-18Z","#5c5f63",4)+[-30,0,30].map(x=>ins(x,-173)).join("");
  if(top==="a")s+=L("M-30 -156L0 -188L30 -156M-32 -156H32","#5c5f63",4)+[-28,0,28].map(x=>ins(x,x?-158:-188)).join("");
  if(top==="trident")s+=L("M-24 -186V-162H24V-186M0 -192V-162","#5c5f63",4)+[-24,0,24].map(x=>ins(x,x?-186:-192)).join("");
  if(top==="v")s+=L("M-30 -190L0 -166L30 -190","#5c5f63",4.5)+[-30,30].map(x=>ins(x,-190)).join("")+ins(0,-180);
  if(top==="y")s+=L("M-26 -192Q-22 -168 0 -168Q22 -168 26 -192","#5c5f63",4.5)+[-26,26].map(x=>ins(x,-192)).join("")+ins(0,-180);
  if(top==="t")s+=arm(-182,52)+[-22,0,22].map(x=>ins(x,-182)).join("");
  if(top==="pins")s+=[-168,-156,-144].map(y=>L(`M0 ${y}H16`,"#5c5f63",2.5)+ins(16,y)).join("");
  if(top==="side3")s+=[-170,-152,-134].map(y=>L(`M0 ${y}H-22`,"#5c5f63",3)+O(-24,y,4,"#e9e9e2",'stroke="#666"')).join("");
  if(top==="round3")s+=[[-14,-164],[14,-164],[0,-184]].map(([x,y])=>L(`M0 -164L${x} ${y}`,"#5c5f63",2)+O(x,y,6,"#e9e9e2",'stroke="#666"')).join("");
  if(top==="off")s+=R(-10,-172,58,5,"#5c5f63")+[2,22,42].map(x=>ins(x,-172)).join("");
  if(top==="stag")s+=[0,1,2,3].map(i=>{const x=i%2?14:-14,y=-176+i*16;return L(`M0 ${y}H${x}`,"#5c5f63",2.5)+ins(x,y)}).join("");
  if(top==="hang")s+=arm(-170,66)+[-24,24].map(x=>L(`M${x} -165v14`,"#444",1.5)+O(x,-148,5,"#d9ded8",'stroke="#666"')).join("");
  if(top==="one")s+=ins(0,-180);
  if(top==="brace")s+=arm(-170,70)+L("M-28 -165L0 -140L28 -165","#5c5f63",2.5)+[-28,0,28].map(x=>ins(x,x?-170:-180)).join("");
  return s+(d?K.wrap(d,e,f):"");
},
// 電柱の付属品
wrap(a,b,d){
  const col=c(b,"y");
  if(a==="band")return R(-8.5,-92,17,14,col,'stroke="#333" stroke-width=".6"');
  if(a==="band2")return [-104,-80].map(y=>R(-8.5,y,17,10,col)).join("");
  if(a==="bands3")return [-64,-48,-32].map(y=>R(-9,y,18,8,col,'stroke="#333" stroke-width=".5"')).join("");
  if(a==="base")return P("M-8.3 -46H8.3L9 0H-9Z",col,'stroke="#333" stroke-width=".7"');
  if(a==="stripes")return R(-9,-58,18,48,col)+seq(5).map(i=>L(`M-9 ${-50+i*10}L9 ${-58+i*10}`,"#1b1b1b",3.5)).join("");
  if(a==="vstripes")return R(-9,-60,18,46,col)+[-5,0,5].map(x=>R(x-1.2,-60,2.4,46,"#1b1b1b")).join("");
  if(a==="plate")return R(-11,-100,22,26,col,'rx="2" stroke="#333" stroke-width=".8"')+(d?T(0,-84,txt(d),fit(txt(d),19,11),col===C_w?"#1b1b1b":"#fff"):L("M-6 -92H6M-6 -86H6","#777",1.6));
  if(a==="tag")return R(3,-96,13,18,col,'stroke="#333" stroke-width=".8"')+O(9.5,-92,1.6,"#333");
  if(a==="disc")return O(0,-90,9,col,'stroke="#333" stroke-width=".8"');
  if(a==="sq")return R(-6,-94,12,12,col,'stroke="#333" stroke-width=".8"');
  if(a==="num")return R(-6,-122,12,54,col,'stroke="#333" stroke-width=".7"')+[..."51738"].map((n,i)=>T(0,-110+i*10,n,9,col===C_w?"#1b1b1b":"#fff")).join("");
  if(a==="trans")return R(5,-140,22,30,"#9aa1a6",'rx="7" stroke="#55595c"')+R(10,-145,12,5,"#777");
  if(a==="trans2")return [-26,6].map(x=>R(x,-138,20,28,"#9aa1a6",'rx="6" stroke="#55595c"')).join("");
  if(a==="tbox")return R(-26,-128,52,26,col===C.y?"#9aa1a6":col,'stroke="#444"')+L("M-26 -102L0 -90L26 -102","#5c5f63",3);
  if(a==="guard")return R(-10,-70,20,56,col,'rx="4" stroke="#555"');
  if(a==="steps")return seq(6).map(i=>{const y=-130+i*14,l=i%2?1:-1;return L(`M${l*7} ${y}H${l*16}`,"#555",2.4)}).join("");
  if(a==="nest")return E(0,-182,26,11,"#9a7b4a")+L("M-24 -184l18 6M-4 -190l20 8M6 -182l18 -6","#6b4f2a",1.5);
  if(a==="guy")return L("M0 -150L46 0","#333",1.6)+P("M30 -48L38 -50L52 -8L44 -5Z",col,'stroke="#555"');
  if(a==="ad")return [[-9,-112],[-7,-84],[-10,-58]].map(([x,y],i)=>R(x,y,17,22,["#fff","#ffe66b","#fff"][i],'stroke="#999"')+L(`M${x+3} ${y+6}h11M${x+3} ${y+11}h11M${x+3} ${y+16}h8`,"#c22",1.3)).join("");
  if(a==="box")return R(-13,-108,26,32,c(b,"lgr"),'stroke="#555"')+[0,1].map(i=>R(-8,-102+i*11,7,7,"#556")).join("");
  if(a==="moss")return "";
  return "";
},
// ===== ボラード・標石 =====
// bol:形:本体色:模様:色   形 round/sq/flat/thin/point/wedge/block/cap/cyl
bol(a,b,d,e,f){
  const col=c(b,"w"),h={thin:104,block:54,wedge:96,flat:100}[a]||96;
  const D={round:`M-18 0V${-h+14}Q0 ${-h-8} 18 ${-h+14}V0Z`,sq:`M-17 0V${-h}H17V0Z`,flat:`M-13 0V${-h}H13V0Z`,thin:`M-6 0V${-h}H6V0Z`,point:`M-17 0V${-h+22}L0 ${-h}L17 ${-h+22}V0Z`,wedge:`M-12 0L-8 ${-h}L16 ${-h+12}L14 0Z`,block:`M-30 0L-27 ${-h}H27L30 0Z`,cyl:`M-13 0V${-h}Q0 ${-h-7} 13 ${-h}V0Z`,paddle:`M-7 0V${-h+40}Q-17 ${-h+30} -15 ${-h+6}Q0 ${-h-8} 15 ${-h+6}Q17 ${-h+30} 7 ${-h+40}V0Z`};
  const d0=D[a]||D.round,id="c"+(K._n=(K._n||0)+1);
  let in_="",m=d||"",mc=c(e,"r"),mc2=c(f,"w");
  for(const part of m.split("+")){
    if(part==="top")in_+=R(-40,-h-10,80,a==="block"?26:36,mc);
    if(part==="band")in_+=R(-40,-h+18,80,14,mc);
    if(part==="bands")in_+=R(-40,-h+14,80,10,mc)+R(-40,-h+32,80,10,mc);
    if(part==="low")in_+=R(-40,-30,80,30,mc);
    if(part==="stripes")in_+=seq(7).map(i=>R(-40,-h-4+i*18,80,9,mc)).join("");
    if(part==="diag")in_+=seq(9).map(i=>L(`M-40 ${-h+i*18}L40 ${-h+i*18-34}`,mc,6)).join("");
    if(part==="vhalf")in_+=R(0,-h-10,40,h+10,mc);
  }
  let deco="";
  if(m.includes("dot"))deco+=O(0,-h+24,6,mc,'stroke="#555" stroke-width=".8"');
  if(m.includes("dots3"))deco+=[0,1,2].map(i=>O(0,-h+22+i*13,4.5,mc,'stroke="#555" stroke-width=".6"')).join("");
  if(m.includes("refl"))deco+=R(-5,-h+18,10,22,mc,'stroke="#555" stroke-width=".7"');
  if(m.includes("long"))deco+=R(-5,-h+10,10,48,mc,'stroke="#555" stroke-width=".7"');
  if(m.includes("diam"))deco+=P(`M0 ${-h+10}L10 ${-h+24}L0 ${-h+38}L-10 ${-h+24}Z`,mc,'stroke="#555"');
  if(m.includes("text"))deco+=T(0,-h+48,txt(f||"12"),fit(txt(f||"12"),28,18),"#1b1b1b");
  if(m.includes("metal"))deco+=R(-4,-h-18,8,18,"#8a8f94");
  return `<clipPath id="${id}"><path d="${d0}"/></clipPath>`+P(d0,col)+`<g clip-path="url(#${id})">${in_}</g>`+P(d0,"none",'stroke="#6b6b66" stroke-width="1.3"')+deco;
},
bols(a,b,d,e,f){return [[-62,-14,.55],[-28,-6,.68],[20,4,.85],[66,14,1]].map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s*.6})">${K.bol(a,b,d,e,f)}</g>`).join("")},
// ===== 標識 =====
diam(a,b,d){const col=c(a,"y");return post(70)+P("M0 -140L42 -98L0 -56L-42 -98Z",col,'stroke="#1b1b1b" stroke-width="3.5"')+(b?T(0,-92,txt(b),fit(txt(b),56,26),c(d,"k")):L("M-13 -82L0 -112L13 -82","#1b1b1b",6))},
tri(a,b,d){const fill=c(a,"w");return post(70)+P("M0 -148L48 -68H-48Z",fill,'stroke="#d7262e" stroke-width="8" stroke-linejoin="round"')+(b?T(0,-82,txt(b),fit(txt(b),48,22),c(d,"k")):R(-4,-122,8,28,"#1b1b1b")+O(0,-84,4.5,"#1b1b1b"))},
yield(a){return post(70)+P("M-48 -142H48L0 -62Z","#d7262e",'stroke="#fff" stroke-width="3"')+P("M-27 -130H27L0 -84Z","#fff")+(a?T(0,-116,txt(a),fit(txt(a),40,13),"#d7262e"):"")},
circ(a,b,d){return post(70)+O(0,-106,38,c(d,"w"),`stroke="${c(b,"r")}" stroke-width="9"`)+T(0,-96,txt(a),fit(txt(a),56,28),"#1b1b1b")},
stop(a){return post(70)+P("M-18 -150H18L42 -126V-92L18 -68H-18L-42 -92V-126Z","#d7262e",'stroke="#fff" stroke-width="4"')+T(0,-101,txt(a||"STOP"),fit(txt(a||"STOP"),66,26),"#fff")},
rect(a,b,d,e){const bg=c(b,"w"),fg=c(d,bg===C_w?"k":"w"),lines=txt(a).split("/");const h=26+lines.length*22;return post(150-h+6>60?150-h+6:60)+R(-56,-150,112,h,bg,`rx="4" stroke="${fg}" stroke-width="2.5"`)+lines.map((t,i)=>T(0,-150+27+i*22,t,fit(t,100,19),fg)).join("")+(e==="two"?post(70).replace('x="-3"','x="-34"')+post(70).replace('x="-3"','x="28"'):"")},
dir(a,b,d){const bg=c(b,"b"),fg=c(d,bg===C_w||bg===C.y?"k":"w"),lines=txt(a).split("/");return [-34,34].map(x=>R(x-3,-70,6,70,"#9ea3a8")).join("")+R(-66,-142,132,26+lines.length*22,bg,`rx="4" stroke="${fg}" stroke-width="2.5"`)+lines.map((t,i)=>T(-8,-116+i*22,t,fit(t,96,18),fg)+P(`M46 ${-122+i*22}h8v-5l9 8l-9 8v-5h-8Z`,fg)).join("")},
arrowsign(a,b,d){const bg=c(b,"w"),fg=c(d,"k");return post(100)+P("M-58 -128H40L62 -114L40 -100H-58Z",bg,`stroke="${fg}" stroke-width="2.5"`)+T(-8,-108,txt(a),fit(txt(a),84,17),fg)},
street(a,b,d,e){const bg=c(b,"b"),fg=c(d,"w"),sh=e||"rect",t=txt(a),s=fit(t,104,20);
  const plate=sh==="oval"?E(0,-122,62,24,bg,`stroke="${fg}" stroke-width="2.5"`):sh==="arch"?P("M-60 -100V-132Q0 -152 60 -132V-100Z",bg,`stroke="${fg}" stroke-width="2.5"`):sh==="cap"?O(0,-146,10,bg,`stroke="${fg}" stroke-width="2"`)+R(-60,-138,120,36,bg,`stroke="${fg}" stroke-width="2.5"`):sh==="band"?R(-60,-138,120,36,bg,'stroke="#555"')+R(-60,-112,120,10,"#f2c200"):R(-60,-138,120,36,bg,`rx="3" stroke="${fg}" stroke-width="2.5"`);
  return post(104)+plate+T(0,-114,t,s,fg)},
wallsign(a,b,d){const bg=c(b,"b"),fg=c(d,"w"),t=txt(a);return R(-80,-170,160,170,"#e6d6bd",'stroke="#b39f80"')+seq(8).map(i=>L(`M-80 ${-150+i*20}H80`,"#d3bf9f",1.5)).join("")+R(-64,-120,128,46,bg,`rx="3" stroke="${fg}" stroke-width="2.5"`)+T(0,-90,t,fit(t,112,21),fg)},
km(a,b,d){const col=c(b,"w"),top=d?c(d,"r"):null,lines=txt(a).split("/");return P("M-24 0V-86Q-24 -108 0 -108Q24 -108 24 -86V0Z",col,'stroke="#666" stroke-width="1.5"')+(top?P("M-24 -78V-86Q-24 -108 0 -108Q24 -108 24 -86V-78Z",top):"")+lines.map((t,i)=>T(0,-58+i*19,t,fit(t,40,17),col===C.k?"#fff":"#1b1b1b")).join("")},
kmpost(a,b,d){const bg=c(b,"g"),fg=c(d,"w"),lines=txt(a).split("/");return post(60,"#9ea3a8",5)+R(-24,-132,48,18+lines.length*20,bg,`rx="2" stroke="${fg}" stroke-width="2"`)+lines.map((t,i)=>T(0,-112+i*20,t,fit(t,42,17),fg)).join("")},
chev(a,b,d){const bg=c(a,"y"),fg=c(b,"k"),n=+d||2;return post(78,"#777")+R(-44,-138,88,60,bg,'stroke="#555"')+seq(n).map(i=>{const x=-(n*13)+i*28;return P(`M${x} -128l16 20l-16 20h12l16 -20l-16 -20Z`,fg)}).join("")},
mirror(a){const col=c(a,"o");return post(80)+O(0,-108,32,col)+O(0,-108,25,"#cfe0ea",'stroke="#777"')+L("M-17 -98Q0 -122 17 -98","#6b7b88",3)},
pedx(a,b){const bg=c(b,"b");return post(80)+R(-36,-150,72,72,bg,'rx="4" stroke="#fff" stroke-width="3"')+P("M0 -143L32 -86H-32Z",a==="y"?"#f2c200":"#fff")+O(0,-124,4.5,"#1b1b1b")+L("M0 -119L-2 -108L-10 -97M-2 -108L9 -97M-8 -113L8 -109","#1b1b1b",4)},
animal_sign(a,b){return K.diam(b||"y")+`<g transform="translate(0 -92) scale(.55)">${K.animal(a||"camel","k")}</g>`},
tlight(a){const h=a==="h";return (h?R(-60,-170,8,170,"#777")+L("M-56 -166H40","#777",4)+R(6,-162,56,22,"#333",'rx="4"')+["r","y","g"].map((k,i)=>O(16+i*18,-151,7,c(k))).join(""):a==="wire"?L("M-100 -150Q0 -126 100 -150","#222",1.6)+R(-11,-138,22,56,"#f2c200",'rx="4" stroke="#444"')+["r","y","g"].map((k,i)=>O(0,-126+i*16,6,c(k))).join(""):post(100,"#666")+R(-11,-156,22,56,"#333",'rx="4"')+["r","y","g"].map((k,i)=>O(0,-144+i*16,6,c(k))).join(""))},
// 電話番号・店の看板
tel(a,b){const bg=c(b,"w"),fg=bg===C_w||bg===C.y?"#1b1b1b":"#fff",t=txt(a);return K.shopbase()+R(-70,-132,140,46,bg,'rx="3" stroke="#333" stroke-width="2"')+T(0,-113,"TEL",11,fg)+T(0,-94,t,fit(t,126,22),fg)},
shop(a,b,d){const bg=c(b,"r"),fg=c(d,bg===C_w||bg===C.y?"k":"w"),lines=txt(a).split("/");return K.shopbase()+R(-70,-136,140,20+lines.length*22,bg,'stroke="#333" stroke-width="1.5"')+lines.map((t,i)=>T(0,-114+i*22,t,fit(t,128,20),fg)).join("")},
shopbase(){return R(-78,-150,156,150,"#e9e1d0",'stroke="#9a8d75"')+R(-82,-160,164,12,"#8a5a3a")+[-48,28].map(x=>win(x,-60,22,30)).join("")+R(-10,-58,22,58,"#7a5a3a")},
board(a,b,d){const bg=c(b,"w"),fg=c(d,bg===C_w||bg===C.y?"k":"w"),lines=txt(a).split("/");return [-44,44].map(x=>R(x-3,-60,6,60,"#8a6a4a")).join("")+R(-70,-150,140,96,bg,'rx="4" stroke="#333" stroke-width="2"')+lines.map((t,i)=>T(0,-150+48-(lines.length-1)*13+i*28,t,fit(t,126,28),fg)).join("")},
sticker(a,b){const col=c(a,"y"),t=txt(b);return post(150,"#9ea3a8",14)+R(-16,-112,32,42,col,'stroke="#333"')+(t?T(0,-86,t,fit(t,28,13),col===C.k?"#fff":"#1b1b1b"):L("M-9 -100h18M-9 -91h18M-9 -82h12","#333",2))},
// ===== 車・のりもの =====
plate(a,b,d,e){const bg=c(a,"w"),fg=c(b,"k"),t=txt(d);let s=R(-72,-92,144,46,bg,'rx="5" stroke="#333" stroke-width="2.5"');if(e)s+=R(-72,-92,18,46,c(e,"b"),'rx="3"');s+=T(e?8:0,-60,t||"●●● ●●●",fit(t||"●●● ●●●",e?110:128,26),fg);return K.car("lgr")+`<g transform="translate(0 6) scale(.6)">${s}</g>`},
car(a,b){const col=c(a,"w");let s=P("M-66 -16V-40L-42 -44L-26 -66H30L48 -44L68 -38V-16Z",col,'stroke="#333" stroke-width="1.5"')+P("M-22 -61H0V-44H-33ZM6 -61H27L40 -44H6Z","#9ec6e6",'stroke="#333" stroke-width=".8"')+wheel(-38,-14,13)+wheel(40,-14,13)+R(62,-36,6,8,"#f2c200")+R(-66,-36,5,9,"#d7262e");
  for(const f of (b||"").split("+")){if(f==="rack")s+=L("M-24 -74H28M-20 -74V-66M24 -74V-66","#333",3);if(f==="ant")s+=L("M24 -66L44 -100","#222",2);if(f==="snorkel")s+=L("M32 -40V-80H24","#222",5);if(f==="stripe")s+=R(-64,-32,126,6,"#1b4f9e");if(f==="cam")s+=L("M0 -66V-90","#333",3)+O(0,-94,8,"#333");if(f==="tape")s+=R(-4,-74,16,8,"#1b1b1b");if(f==="police")s+=R(-10,-74,10,7,"#d7262e")+R(0,-74,10,7,"#1f4fa8")}return s},
taxi(a,b,d){return K.car(a||"y")+R(-10,-80,24,12,c(b,"w"),'stroke="#333"')+T(2,-71,txt(d||"TAXI"),8,"#1b1b1b")},
pickup(a){const col=c(a,"w");return P("M-68 -16V-40H-4V-66H30L48 -44L68 -38V-16Z",col,'stroke="#333" stroke-width="1.5"')+P("M4 -61H27L40 -44H4Z","#9ec6e6")+wheel(-42,-14,13)+wheel(40,-14,13)},
truck(a){return R(-70,-78,92,58,c(a,"w"),'stroke="#444" stroke-width="1.5"')+P("M22 -20V-62H46L64 -42V-20Z","#c8d2dc",'stroke="#333"')+wheel(-46,-14,13)+wheel(-18,-14,13)+wheel(46,-14,13)},
bus(a,b){const col=c(a,"y");return R(-74,-84,148,66,col,'rx="10" stroke="#333" stroke-width="1.5"')+seq(5).map(i=>win(-66+i*27,-74,21,22,"#a9cfe8")).join("")+(b?R(-74,-40,148,9,c(b,"r")):"")+wheel(-44,-16,13)+wheel(46,-16,13)},
minibus(a,b){const col=c(a,"w");let s=P("M-60 -18V-72Q-60 -80 -50 -80H30Q52 -76 62 -46V-18Z",col,'stroke="#333" stroke-width="1.5"')+[0,1,2,3].map(i=>win(-52+i*24,-70,19,19,"#a9cfe8")).join("")+wheel(-36,-16,12)+wheel(38,-16,12);if(b)s+=seq(8).map(i=>R(-58+i*15,-42+(i%2)*7,12,7,c(b,"b"))).join("");return s},
jeepney(){return P("M-72 -18V-60H34L44 -46L70 -40V-18Z","#cfd5da",'stroke="#333" stroke-width="1.5"')+R(-74,-72,112,12,"#d7262e")+seq(5).map(i=>win(-68+i*20,-58,15,18)).join("")+R(-72,-34,116,7,"#1f4fa8")+R(-72,-27,116,4,"#f2c200")+wheel(-42,-16,13)+wheel(46,-16,13)},
tuk(a,b){const col=c(a,"y");return P("M-40 -20V-62Q-36 -80 -6 -80Q28 -78 38 -48L40 -20Z",col,'stroke="#333" stroke-width="1.5"')+R(-32,-64,28,30,"#cfe3f4",'stroke="#333"')+P("M4 -64H22L32 -44H4Z","#cfe3f4",'stroke="#333"')+(b?R(-42,-82,66,12,c(b,"g"),'rx="5"'):"")+wheel(-28,-14,11)+wheel(32,-14,11)},
moto(a){return wheel(-28,-14,14)+wheel(28,-14,14)+L("M-28 -14L-6 -38H16L28 -14M16 -38L22 -56L32 -58","#333",4)+P("M-18 -40H8L4 -48H-20Z",c(a,"r"))+O(-4,-72,8,"#333")+L("M-6 -64L-10 -44L6 -30M-6 -60L18 -50","#345",5)},
bike(){return O(-24,-18,17,"none",'stroke="#222" stroke-width="3"')+O(24,-18,17,"none",'stroke="#222" stroke-width="3"')+L("M-24 -18L-6 -44H16L24 -18M-6 -44L4 -18H-24L16 -44L14 -54H22M-6 -44L-10 -52H-2","#1f4fa8",3)},
rickshaw(a){return wheel(-30,-14,15)+O(34,-14,13,"none",'stroke="#222" stroke-width="3"')+P("M-52 -30V-56Q-30 -84 -8 -56V-30Z",c(a,"b"),'stroke="#333"')+L("M-8 -36H18L34 -14M18 -36L16 -52","#333",3)+O(14,-64,7,"#7a5138")},
cart(){return K.animal("horse","br")+`<g transform="translate(-52 0)">${R(-30,-36,54,20,"#a8743e")+wheel(-4,-16,14)}</g>`},
boat(a){return P("M-58 -20H58L40 -2H-40Z",c(a,"w"),'stroke="#333" stroke-width="1.5"')+R(-24,-38,42,18,"#e9e9e2",'stroke="#555"')+L("M-80 2Q-60 -6 -40 2T0 2T40 2T80 2","#cfe6f4",2.5)},
train(a,b){const col=c(a,"g");return R(-76,-72,152,56,col,'rx="8" stroke="#333"')+seq(5).map(i=>win(-68+i*28,-62,20,20)).join("")+(b?R(-76,-32,152,8,c(b,"y")):"")+[-52,-30,32,54].map(x=>wheel(x,-12,9)).join("")+L("M-100 -2H100","#555",3)},
tram(a){return L("M-100 -108H100M0 -108L-10 -84L10 -76","#333",1.6)+K.train(a||"r","w")},
atv(a){return K.moto(a)+wheel(-16,-12,13)+wheel(36,-12,13)},
snowmobile(a){return P("M-40 -16V-30L-6 -36L10 -50L30 -34L44 -20Z",c(a,"g"),'stroke="#333"')+R(-44,-14,42,10,"#222",'rx="5"')+L("M20 -8H52M32 -20L42 -8","#333",4)},
// ===== 建物 =====
house(a,b,d){const wall=c(a,"cr"),roof=c(b,"rs"),f=(d||"gable").split("+");let s=R(-46,-58,92,58,wall,'stroke="#6f665a" stroke-width="1.2"');
  if(f.includes("flat"))s+=R(-50,-66,100,9,roof,'stroke="#555"');
  else if(f.includes("hip"))s+=P("M-56 -56L-24 -90H24L56 -56Z",roof,'stroke="#4a3a30"');
  else if(f.includes("steep"))s+=P("M-52 -56L0 -112L52 -56Z",roof,'stroke="#4a3a30"');
  else if(f.includes("low"))s+=P("M-58 -56L0 -72L58 -56Z",roof,'stroke="#4a3a30"');
  else if(f.includes("thatch"))s+=P("M-58 -50Q0 -126 58 -50Z","#b89a55",'stroke="#8a7038"')+L("M-30 -66L0 -96M0 -62L0 -96M30 -66L0 -96","#8a7038",1.4);
  else if(f.includes("curve"))s+=P("M-60 -58Q-34 -62 -22 -86H22Q34 -62 60 -58Z",roof,'stroke="#333"');
  else s+=P("M-54 -56L0 -92L54 -56Z",roof,'stroke="#4a3a30"');
  const trim=f.includes("blue")?"#1f6fd0":"#6b5340";
  s+=R(-10,-34,20,34,trim)+[-36,18].map(x=>R(x,-40,18,18,"#9ec6e6",`stroke="${trim}" stroke-width="3"`)).join("");
  if(f.includes("brick"))s+=seq(6).map(i=>L(`M-46 ${-52+i*9}H46`,"#00000030",1)).join("");
  if(f.includes("wood"))s+=seq(9).map(i=>L(`M${-40+i*10} -58V0`,"#00000030",1)).join("");
  if(f.includes("stripes"))s+=seq(4).map(i=>R(-46,-56+i*15,92,5,"#f4f4f2")).join("");
  if(f.includes("timber"))s+=L("M-46 -44H46M-46 -12H46M-30 -58V0M30 -58V0M-46 -12L-30 -44M46 -12L30 -44","#4a3020",3);
  if(f.includes("chimney"))s+=R(20,-96,12,26,wall,'stroke="#555"')+P("M18 -96L26 -108L34 -96Z","#f4f4f2",'stroke="#555"');
  if(f.includes("stilt"))s=`<g transform="translate(0 -30)">${s}</g>`+[-40,-14,14,40].map(x=>R(x-3,-30,6,30,"#6b5340")).join("");
  if(f.includes("porch"))s+=R(-52,-44,104,6,roof)+[-48,-22,22,48].map(x=>R(x-2,-40,4,40,"#e9e9e2")).join("");
  return s},
tall(a,b,d){const wall=c(a,"lgr"),f=d||"";let s=R(-34,-150,68,150,wall,'stroke="#555" stroke-width="1.2"')+seq(8).map(i=>seq(3).map(j=>win(-28+j*20,-144+i*17,14,10)).join("")).join("");if(b)s+=R(-38,-158,76,10,c(b,"rs"));if(f==="balc")s+=seq(8).map(i=>R(-36,-132+i*17,72,3,"#8a8f94")).join("");return s},
block(a,b){const wall=c(a,"lgr");return R(-84,-104,168,104,wall,'stroke="#555" stroke-width="1.2"')+seq(5).map(i=>seq(8).map(j=>win(-78+j*20,-96+i*19,12,11)).join("")).join("")+(b?seq(3).map(i=>R(-84+i*60,-104,8,104,c(b,"b"))).join(""):"")},
sky(a){return [[-58,110,"#8fa6bf"],[-20,170,"#b9c9da"],[22,140,"#7e93ad"],[58,96,"#a5b6c9"]].map(([x,h,col])=>R(x-17,-h,34,h,a?c(a):col,'stroke="#566"')+seq(Math.floor(h/14)).map(i=>L(`M${x-13} ${-h+8+i*14}h26`,"#eaf2fa",3)).join("")).join("")},
rowhouse(a,b){const cols=a==="color"?["#e8b04b","#d9645a","#6fa8dc","#8fbf6f"]:[c(a,"rs"),c(a,"rs"),c(a,"rs"),c(a,"rs")];return cols.map((col,i)=>{const x=-80+i*40;return R(x,-78,40,78,col,'stroke="#4a3a30"')+P(`M${x-1} -78L${x+20} -96L${x+41} -78Z`,c(b,"dgr"))+[0,1].map(j=>win(x+8,-66+j*24,10,14,"#cfe3f4")+win(x+23,-66+j*24,10,14,"#cfe3f4")).join("")+R(x+14,-20,12,20,"#4a3020")}).join("")},
mosque(a,b){const w=c(a,"cr"),d=c(b,"g");return R(-50,-56,86,56,w,'stroke="#888"')+P("M-36 -56Q-36 -98 -7 -104Q22 -98 22 -56Z",d,'stroke="#555"')+L("M-7 -104v-12","#c9a227",2.5)+R(48,-130,14,130,w,'stroke="#888"')+P("M46 -130L55 -152L64 -130Z",d)+[-32,-4].map(x=>P(`M${x} 0v-20q9 -14 18 0v20Z`,"#6b5340")).join("")},
church(a,b,d){const w=c(a,"w"),r=c(b,"rs");let s=R(-30,-56,70,56,w,'stroke="#777"')+P("M-34 -56L5 -86L44 -56Z",r)+R(-56,-100,28,100,w,'stroke="#777"');s+=d==="onion"?P("M-56 -100Q-64 -124 -42 -140Q-20 -124 -28 -100Z",c(b,"b"))+L("M-42 -140v-14m-5 4h10","#c9a227",2.5):d==="dome"?P("M-56 -100Q-56 -126 -42 -128Q-28 -126 -28 -100Z",r)+L("M-42 -128v-14m-5 5h10","#555",2):P("M-60 -100L-42 -148L-24 -100Z",r)+L("M-42 -148v-12m-5 4h10","#444",2);return s+R(-46,-90,8,16,"#4a5a70")+P("M0 0v-24q8 -12 16 0v24Z","#6b4a2c")},
temple(a){const k=a||"thai";if(k==="pagoda")return [0,1,2,3].map(i=>R(-30+i*5,-42-i*34,60-i*10,30,"#e8dcc6",'stroke="#8a5a3a"')+P(`M${-50+i*7} ${-38-i*34}Q0 ${-60-i*34} ${50-i*7} ${-38-i*34}Z`,"#7a2e22")).join("")+L("M0 -158v-22","#c9a227",4);
  if(k==="stupa")return R(-56,-22,112,22,"#f4f4f2",'stroke="#999"')+P("M-40 -22Q-44 -84 0 -90Q44 -84 40 -22Z","#f4f4f2",'stroke="#999" stroke-width="1.5"')+R(-12,-106,24,18,"#e0b93c")+P("M-10 -106L0 -150L10 -106Z","#e0b93c")+L("M-9 -97h6m6 0h6","#333",2);
  if(k==="maya")return [0,1,2,3,4].map(i=>R(-64+i*11,-24-i*22,128-i*22,24,"#b7ab92",'stroke="#7d735e"')).join("")+R(-14,-132,28,24,"#a39881")+R(-8,0-24*5,16,120,"#cfc5ad");
  if(k==="pyramid")return P("M-80 0L0 -110L80 0Z","#d9b877",'stroke="#a8884c"')+P("M0 -110L80 0H20Z","#c4a263");
  if(k==="torii")return R(-42,-104,10,104,"#c8432e")+R(32,-104,10,104,"#c8432e")+P("M-58 -112Q0 -102 58 -112L56 -100Q0 -92 -56 -100Z","#c8432e")+R(-44,-86,88,8,"#c8432e");
  if(k==="gopuram")return [0,1,2,3,4,5].map(i=>R(-42+i*5,-30-i*24,84-i*10,24,["#d98c6a","#7fb2a0","#e2c15a"][i%3],'stroke="#7a5a3a"')).join("")+E(0,-152,14,8,"#c9a227");
  if(k==="arch")return R(-60,-110,120,110,"#d9c39a",'stroke="#9a855c"')+P("M-24 0V-54Q0 -86 24 -54V0Z","#7fb2d8")+R(-66,-124,132,16,"#c9ad7c");
  return R(-52,-50,104,50,"#f4efe0",'stroke="#a98"')+P("M-66 -48L0 -108L66 -48Z","#c8432e",'stroke="#e0b93c" stroke-width="4"')+P("M-44 -68L0 -130L44 -68Z","#e0813c",'stroke="#e0b93c" stroke-width="3"')+L("M-66 -48q-8 -8 -4 -18M66 -48q8 -8 4 -18M0 -130v-20","#e0b93c",3)+R(-10,-34,20,34,"#8a2a1a")},
castle(a){const col=c(a,"tan");return R(-60,-70,120,70,col,'stroke="#6f5a3a"')+[-68,40].map(x=>R(x,-112,28,112,col,'stroke="#6f5a3a"')+seq(3).map(i=>R(x+i*10,-120,8,8,col)).join("")).join("")+seq(6).map(i=>R(-38+i*13,-78,8,8,col)).join("")+P("M-12 0V-28Q0 -44 12 -28V0Z","#4a3a28")},
fort(a){return K.castle(a||"rs")},
yurt(){return R(-54,-40,108,40,"#f2efe6",'stroke="#999"')+P("M-60 -38Q0 -92 60 -38Z","#f7f5ee",'stroke="#999"')+R(-12,-30,24,30,"#c8632e")+L("M-54 -26H-12M12 -26H54","#8a5a3a",2)},
hut(a){return R(-30,-36,60,36,c(a,"br"))+P("M-46 -32Q0 -100 46 -32Z","#b89a55",'stroke="#8a7038"')+R(-8,-24,16,24,"#4a3020")},
tent(a){return P("M-50 0L0 -62L50 0Z",c(a,"o"),'stroke="#555"')+P("M-12 0L0 -34L12 0Z","#333")},
container(a){return R(-60,-44,120,44,c(a,"r"),'stroke="#333"')+seq(10).map(i=>L(`M${-52+i*11.5} -44V0`,"#00000040",2)).join("")},
ger(){return K.yurt()},
greenhouse(){return [0,1,2].map(i=>{const y=-i*26,s=1-i*.18;return P(`M${-86*s} ${y}V${y-22*s}Q0 ${y-54*s} ${86*s} ${y-22*s}V${y}Z`,"#e9f3f7",'stroke="#9fb6c4" stroke-width="1.4" opacity=".92"')}).reverse().join("")},
windmill(){return P("M-18 0L-10 -80H10L18 0Z","#c9b9a0",'stroke="#666"')+[45,135,225,315].map(a=>`<g transform="translate(0 -82) rotate(${a})">${R(0,-5,54,10,"#f4f4f2",'stroke="#555"')}</g>`).join("")+O(0,-82,6,"#444")},
turbine(){return [[-46,110,.7],[10,160,1],[58,90,.55]].map(([x,h,s])=>P(`M${x-3*s} 0L${x-1.5*s} ${-h}H${x+1.5*s}L${x+3*s} 0Z`,"#f4f4f2",'stroke="#aaa"')+[0,120,240].map(a=>`<g transform="translate(${x} ${-h}) rotate(${a})">${P(`M-2 0L0 ${-44*s}L4 0Z`,"#fff",'stroke="#999"')}</g>`).join("")+O(x,-h,3,"#777")).join("")},
plant(){return [-46,6].map(x=>P(`M${x} 0L${x+8} -84H${x+34}L${x+42} 0Z`,"#cfd2d4",'stroke="#666"')+E(x+24,-102,22,12,"#eee",'opacity=".85"')).join("")+R(58,-130,9,130,"#b55")},
factory(){return R(-70,-40,100,40,"#b9b2a6",'stroke="#666"')+P("M-70 -40l20 -18v18l20 -18v18l20 -18v18l20 -18v18Z","#8a8f94")+R(44,-110,14,110,"#a85a48")+E(62,-122,18,9,"#eee")},
mine(){return P("M-90 0L-30 -76L4 -40L40 -92L90 0Z","#a8704a")+L("M-72 -22H60M-48 -46H18","#8a5436",3)+R(20,-30,30,18,"#f2c200")+wheel(26,-10,8)+wheel(46,-10,8)},
oil(){return L("M-30 0L-8 -70L14 0M-46 -74L30 -62","#333",5)+P("M24 -74q18 0 18 18l-14 8Z","#333")+R(44,-30,30,30,"#8a8f94")},
tank(a,b){const col=c(a,"w"),k=b||"cyl";return k==="ball"?[-22,22].map(x=>L(`M${x} 0L${x*.4} -80`,"#777",4)).join("")+O(0,-98,30,col,'stroke="#777" stroke-width="1.5"'):k==="h"?[-30,30].map(x=>R(x-3,-60,6,60,"#777")).join("")+R(-50,-94,100,36,col,'rx="16" stroke="#666"'):k==="sq"?[-26,26].map(x=>R(x-3,-70,6,70,"#777")).join("")+P("M-36 -118H36L44 -108V-78L36 -68H-36L-44 -78V-108Z",col,'stroke="#666"'):[-20,20].map(x=>R(x-3,-66,6,66,"#777")).join("")+R(-28,-128,56,64,col,'rx="12" stroke="#666"')+L("M-28 -108h56M-28 -88h56","#999",1.5)},
tower(a){return K.pole("lattice","none")+(a==="water"?R(-30,-200,60,34,"#c9ccce",'rx="10" stroke="#666"'):"")},
watertower(a,b){return K.tank(a||"w","ball")+(b?T(0,-94,txt(b),fit(txt(b),52,11)):"")},
bridge(a){const col=c(a,"gr");return R(-110,-6,220,6,"#4a90c2")+R(-100,-52,200,9,col)+[-64,0,64].map(x=>R(x-6,-44,12,40,col)).join("")+L("M-96 -52Q-48 -118 0 -52Q48 -118 96 -52",col,5)+[-72,-48,-24,24,48,72].map(x=>L(`M${x} -52V-80`,col,2)).join("")},
tunnel(){return P("M-100 0V-70Q0 -150 100 -70V0Z","#7d8a62")+P("M-38 0V-38Q0 -86 38 -38V0Z","#1d1f22",'stroke="#c9ccce" stroke-width="6"')},
statue(a){const k=a||"man",col="#c9ccce";if(k==="christ")return R(-18,-60,36,60,"#8a8f94")+P("M-9 -60L-6 -130H6L9 -60Z","#f4f4f2")+L("M-42 -118H42","#f4f4f2",9)+O(0,-138,8,"#f4f4f2");return R(-22,-50,44,50,"#a39881")+P("M-12 -50L-8 -96H8L12 -50Z",col,'stroke="#777"')+O(0,-108,11,col,'stroke="#777"')+L("M8 -90L26 -116",col,6)},
// ===== 道の設備 =====
rail(a,b,d){const col=c(a,"lgr"),post_=c(b,"gr");return seq(7).map(i=>{const x=-90+i*30,y=-i*4;return R(x-3,y-36,6,36-i*1.5,post_,'stroke="#666" stroke-width=".5"')}).join("")+P("M-100 -34L100 -61V-47L-100 -18Z",col,'stroke="#777"')+L("M-100 -26L100 -54","#00000030",1.5)+(d?seq(7).map(i=>R(-93+i*30,-i*4-42,7,9,c(d,"r"),'stroke="#555" stroke-width=".6"')).join(""):"")},
barrier(a,b){const col=c(a,"lgr");return seq(5).map(i=>{const x=-96+i*39,y=-i*5;return P(`M${x} ${y}l6 -26h26l6 26Z`,b&&i%2?c(b,"w"):col,'stroke="#666"')}).join("")},
stones(a,b){const col=c(a,"w");return seq(7).map(i=>{const s=1-i*.09,x=-92+i*29,y=-i*7;return R(x,y-26*s,22*s,26*s,col,'stroke="#8a857a" stroke-width="1.5" rx="3"')+(b?R(x,y-26*s,22*s,8*s,c(b,"r")):"")}).join("")},
curb(a,b){return seq(9).map(i=>{const x=-100+i*23,y=-i*5;return P(`M${x} ${y}l22 -5v14l-22 5Z`,i%2?c(b,"k"):c(a,"w"),'stroke="#666" stroke-width=".6"')}).join("")},
fence(a,b){const col=c(b,"br"),k=a||"wood";if(k==="wire")return seq(8).map(i=>R(-98+i*28,-46,4,46,col)).join("")+L("M-100 -40H100M-100 -28H100M-100 -16H100","#555",1.2);if(k==="picket")return seq(17).map(i=>P(`M${-98+i*12} 0v-44l4 -7l4 7v44Z`,col,'stroke="#777" stroke-width=".6"')).join("")+L("M-100 -30H100M-100 -12H100",col,4);if(k==="metal")return seq(21).map(i=>L(`M${-100+i*10} 0V-54`,col,2.4)).join("")+L("M-100 -48H100M-100 -8H100",col,3);if(k==="grid")return seq(11).map(i=>L(`M${-100+i*20} 0V-50`,col,4)).join("")+L("M-100 -40H100M-100 -18H100",col,4);return seq(7).map(i=>R(-98+i*32,-48,7,48,col)).join("")+L("M-100 -38H100M-100 -18H100",col,5)},
wall(a,b){const col=c(b,"gr"),k=a||"stone",r=rnd("wall"+k);if(k==="stone")return seq(26).map(i=>E(-94+(i%13)*16+(i>12?8:0),i>12?-30:-12,10,11,col,'stroke="#55524a"')).join("");if(k==="brick")return R(-100,-56,200,56,c(b,"rs"))+seq(5).map(i=>L(`M-100 ${-46+i*11}H100`,"#f0e6d8",1.4)+seq(8).map(j=>L(`M${-96+j*26+(i%2)*13} ${-56+i*11}v11`,"#f0e6d8",1.2)).join("")).join("");if(k==="rock")return P("M-100 0V-40L-70 -58L-30 -46L10 -66L52 -50L100 -60V0Z",col,'stroke="#666"');return R(-100,-62,200,62,c(b,"cr"),'stroke="#999"')+R(-102,-68,204,8,"#a39881")},
snowpole(a,b){const col=c(a,"o"),col2=c(b,"k");return [[-54,.6,-14],[6,.8,-5],[62,1,6]].map(([x,s,y])=>seq(6).map(i=>R(x-3*s,y-(i+1)*22*s,6*s,22*s,i%2?col2:col)).join("")).join("")},
arrowdown(a,b){const col=c(a,"r");return post(150,"#8a8f94")+L("M0 -150H-44V-128","#8a8f94",5)+seq(3).map(i=>R(-52,-132+i*14,16,7,i%2?"#f4f4f2":col)).join("")+P("M-56 -92L-44 -74L-32 -92Z",col)},
bin(a,b){return P("M-18 0L-23 -52H23L18 0Z",c(a,"g"),'stroke="#333"')+R(-27,-62,54,11,c(b,a||"g"),'rx="3" stroke="#333"')+wheel(-14,-2,5)+wheel(14,-2,5)},
mailbox(a,b){const col=c(a,"r");return b==="usa"?post(52,"#7a5a3a")+P("M-28 -52V-70Q-28 -84 -10 -84H28V-52Z",col,'stroke="#333"')+L("M16 -68V-96h12","#d7262e",3):post(40,"#555",8)+R(-18,-96,36,58,col,'rx="12" stroke="#333"')+R(-10,-80,20,5,"#111")},
booth(a){return R(-24,-110,48,110,c(a,"r"),'stroke="#333"')+seq(4).map(i=>win(-18,-100+i*22,36,18,"#cfe3f4")).join("")+R(-28,-120,56,10,c(a,"r"))},
hydrant(a,b){return R(-12,-44,24,44,c(a,"y"),'stroke="#333"')+E(0,-46,13,9,c(b,"r"),'stroke="#333"')+R(-20,-32,40,10,c(a,"y"),'stroke="#333"')},
busstop(a,b){const col=c(a,"y");return R(-60,-84,8,84,col)+R(52,-84,8,84,col)+R(-52,-74,104,56,c(b,"g"),'opacity=".9"')+R(-70,-98,140,15,col,'stroke="#555"')+R(-40,-26,80,7,"#7a5a3a")},
lamp(a,b){const col=c(a,"gr"),s=b?seq(6).map(i=>L(`M-6 ${-10-i*14}L6 ${-20-i*14}`,c(b,"r"),5)).join(""):"";return (b?R(-6,-100,12,100,"#f4f4f2",'stroke="#777"')+s+R(-4,-170,8,70,col):R(-4,-170,8,170,col))+L("M0 -168Q8 -186 36 -182",col,4)+E(40,-180,11,6,"#ffe9a8",'stroke="#666"')},
cabinet(a,b){return R(-28,-64,56,64,c(a,"g"),'stroke="#333"')+L("M0 -60V-4","#00000050",1.5)+(b?R(-18,-52,36,20,c(b,"y"),'stroke="#333"'):"")},
bench(){return R(-50,-30,100,8,"#a8743e")+R(-50,-52,100,8,"#a8743e")+L("M-42 -22V0M42 -22V0M-42 -52V-30M42 -52V-30","#555",4)},
gate(a){const col=c(a,"w");return [-72,66].map(x=>R(x,-64,8,64,col,'stroke="#777"')).join("")+L("M-64 -48Q0 -62 66 -48M-64 -20H66M-64 -48L66 -20",col,4)},
ledge(){return K.wall("stone")},
// ===== 木・植物 =====
tree(a,b){const k=a||"broad";
  if(k==="pine")return R(-4,-60,8,60,"#8a5a3a")+[0,1,2].map(i=>P(`M0 ${-150+i*26}L${24+i*9} ${-94+i*26}H${-24-i*9}Z`,"#2f5d3a")).join("");
  if(k==="rpine")return R(-4,-110,8,110,"#c0703c")+[[0,-132,30,16],[-16,-114,22,11],[18,-108,22,11]].map(([x,y,a,b])=>E(x,y,a,b,"#3c6b45")).join("");
  if(k==="upine")return R(-4,-124,8,124,"#8a5a3a")+E(0,-134,48,18,"#3c6b45")+E(-18,-122,24,9,"#3c6b45")+E(22,-120,24,9,"#3c6b45");
  if(k==="column")return R(-3,-50,6,50,"#6b4a2c")+seq(9).map(i=>E(0,-36-i*14,19-i*1.7,9,"#35603c")).join("");
  if(k==="birch")return [-16,10].map((x,i)=>R(x-3,-116+i*14,6,116-i*14,"#eceae4",'stroke="#999"')+seq(5).map(j=>R(x-3,-100+j*20+i*6,4,2,"#333")).join("")+E(x,-118+i*14,20,27,"#7ca34e")).join("");
  if(k==="palm")return L("M0 0q8 -60 2 -128","#8a6a44",7)+seq(7).map(i=>{const d=i-3;return L(`M2 -128q${d*14} ${-24+Math.abs(d)*7} ${d*22} ${-2+Math.abs(d)*9}`,leafc,5)}).join("")+[[-5,-122],[7,-120]].map(([x,y])=>O(x,y,5.5,"#7a5a2a")).join("");
  if(k==="areca")return L("M0 0V-150","#9a8a6a",4.5)+seq(5).map(i=>{const d=i-2;return L(`M0 -150q${d*11} -16 ${d*18} ${Math.abs(d)*7-2}`,leafc,4)}).join("");
  if(k==="oilpalm")return R(-10,-56,20,56,"#6b5340")+seq(10).map(i=>L(`M${-9+((i*7)%18)} ${-48+((i*11)%40)}l6 -5`,"#3a2a1c",2)).join("")+seq(9).map(i=>{const d=i-4;return L(`M0 -58q${d*11} ${-46+Math.abs(d)*10} ${d*19} ${-22+Math.abs(d)*14}`,"#39702f",5.5)}).join("");
  if(k==="banana")return L("M0 0V-56","#8aa55a",8)+seq(5).map(i=>{const d=i-2;return P(`M0 -54Q${d*18-12} ${-118+Math.abs(d)*22} ${d*34} ${-66+Math.abs(d)*10}Q${d*16+10} ${-84+Math.abs(d)*14} 0 -54Z`,i%2?"#5c9a3c":"#73b04a",'stroke="#3f7a35"')}).join("");
  if(k==="baobab")return P("M-22 0Q-12 -60 -16 -96H16Q12 -60 22 0Z","#a8866a",'stroke="#7a5f48"')+L("M-12 -94L-40 -122M0 -96V-132M12 -94L40 -120M-28 -110l-6 -18M28 -108l8 -18","#8a6a50",6)+[[-40,-126],[0,-138],[40,-124],[-34,-132],[46,-130]].map(([x,y])=>E(x,y,13,6,"#5f7a35")).join("");
  if(k==="acacia")return L("M0 0V-62M0 -40L-26 -86M0 -50L24 -88","#5a4030",5)+E(0,-96,62,13,"#5f7a35")+E(-20,-104,28,9,"#6c8a3c");
  if(k==="umbrella")return R(-7,-70,14,70,"#6b5340")+P("M-70 -74Q0 -142 70 -74Q34 -64 0 -72Q-34 -64 -70 -74Z","#3f7a35");
  if(k==="olive")return L("M0 0q-6 -18 2 -34M0 -22L-12 -40","#6b5340",7)+[[-14,-50],[12,-54],[0,-66],[-24,-40],[24,-42]].map(([x,y])=>E(x,y,17,13,"#7f9165")).join("");
  if(k==="cypress")return R(-3,-20,6,20,"#6b4a2c")+E(0,-84,13,70,"#2f4d32");
  if(k==="poplar")return R(-3,-24,6,24,"#6b4a2c")+E(0,-92,16,74,"#4f7f3c");
  if(k==="euca")return L("M0 0q4 -70 -2 -130","#cdbb9e",7)+L("M-1 -90L-20 -120M0 -70L20 -100","#cdbb9e",3)+[[-22,-126],[18,-108],[0,-142],[-6,-118],[14,-134]].map(([x,y])=>E(x,y,14,18,"#6f8f66")).join("");
  if(k==="cork")return R(-7,-52,14,52,"#b5622c")+R(-7,-52,14,16,"#8a7a66")+E(0,-70,34,24,"#5f7443");
  if(k==="moss")return R(-7,-80,14,80,"#6b5340")+E(0,-104,56,34,"#4f7040")+seq(11).map(i=>L(`M${-46+i*9} ${-98+((i*13)%20)}q-3 16 2 ${24+((i*7)%14)}`,"#c5ccc0",3)).join("");
  if(k==="blossom")return R(-6,-60,12,60,"#6b4a3c")+[[-24,-78],[20,-84],[0,-100],[-6,-70],[30,-68]].map(([x,y])=>O(x,y,20,c(b,"pk"))).join("");
  if(k==="maple")return R(-6,-60,12,60,"#6b4a2c")+[[-22,-76,"#d7652e"],[18,-82,"#c8432e"],[0,-102,"#e0913c"],[2,-70,"#d7652e"]].map(([x,y,f])=>O(x,y,22,f)).join("");
  if(k==="dead")return L("M0 0V-100M0 -60L-28 -96M0 -74L26 -108M-14 -78l-2 -22M14 -92l18 -4","#8a7a68",5);
  if(k==="boojum")return P("M-7 0Q-6 -90 0 -168Q6 -90 7 0Z","#a8a078")+seq(18).map(i=>L(`M${i%2?3:-3} ${-16-i*8}l${i%2?13:-13} -5`,"#7d8a55",2)).join("");
  if(k==="joshua")return L("M0 0V-60L-22 -92V-108M0 -60L22 -84V-112","#8a6a44",9)+[[-22,-116],[22,-120],[0,-70]].map(([x,y])=>seq(9).map(i=>L(`M${x} ${y}l${Math.cos(i*.7)*16} ${Math.sin(i*.7)*16}`,"#6f8f4a",2.5)).join("")).join("");
  if(k==="yucca")return R(-5,-58,10,58,"#8a6a44")+seq(15).map(i=>L(`M0 -60L${Math.cos(Math.PI+i*.225)*40} ${-60+Math.sin(Math.PI+i*.225)*44}`,"#7a9a55",3)).join("");
  return R(-6,-56,12,56,"#6b4a2c")+[[-24,-74],[22,-76],[0,-96],[0,-64]].map(([x,y])=>O(x,y,26,c(b,"#4f7f3c"))).join("");
},
cactus(a){if(a==="prickly")return [[0,-20,15,20],[-18,-46,13,18],[17,-50,13,17],[-4,-66,11,15]].map(([x,y,a,b])=>E(x,y,a,b,"#5f8f4a",'stroke="#3f6a32"')).join("")+[[-18,-62],[20,-66],[-4,-80]].map(([x,y])=>O(x,y,3.5,"#d7446a")).join("");
  if(a==="pipe")return [-30,-14,2,20,34].map((x,i)=>R(x-6,-70-((i*37)%60),12,70+((i*37)%60),"#5f8f4a",'rx="6" stroke="#3f6a32"')).join("");
  return R(-10,-134,20,134,"#5f8f4a",'rx="10" stroke="#3f6a32"')+P("M-8 -60H-28Q-38 -62 -36 -76V-104H-24V-74H-8ZM8 -78H26Q40 -80 38 -94V-124H26V-92H8Z","#5f8f4a",'stroke="#3f6a32"')},
agave(a){const col=c(a,"#5f8fa0");return seq(11).map(i=>{const t=Math.PI+i*Math.PI/10;return P(`M-6 0L${Math.cos(t)*46} ${Math.sin(t)*56}L6 0Z`,col,'stroke="#3f6a78" stroke-width=".8"')}).join("")},
bush(a){const col=c(a,"#6f8a48");return [[-18,-12,17],[14,-14,19],[0,-24,18]].map(([x,y,r])=>O(x,y,r,col)).join("")},
reeds(){return seq(30).map(i=>L(`M${-90+i*6} 0q${(i%5)-2} -30 ${(i%7)-3} ${-40-(i*13)%26}`,"#b89a4a",2)).join("")},
grass(a){const col=c(a,"#c8a84a");return seq(40).map(i=>{const x=-100+(i*53)%200,y=-((i*29)%50);return L(`M${x} ${y}l-5 -16M${x} ${y}l0 -19M${x} ${y}l5 -15`,col,1.8)}).join("")},
flax(){return seq(5).map(i=>`<g transform="translate(${-70+i*35} ${-i*2})">${seq(7).map(k=>L(`M0 0q${(k-3)*6} -34 ${(k-3)*11} -46`,"#6f8f3a",4)).join("")}</g>`).join("")},
flowers(a){const col=c(a,"y");return seq(60).map(i=>O(-98+(i*37)%196,-4-(i*23)%60,3.4,col)).join("")},
sunflower(){return seq(12).map(i=>{const x=-90+(i%6)*36+(i>5?14:0),y=i>5?0:-30,s=i>5?1:.72;return L(`M${x} ${y}v${-42*s}`,"#4f7f3c",3*s)+seq(8).map(k=>E(x+Math.cos(k*.785)*9*s,y-42*s+Math.sin(k*.785)*9*s,5*s,5*s,"#f2c200")).join("")+O(x,y-42*s,6*s,"#6b4a2c")}).join("")},
// ===== 畑・農園（手前に向かって広がる） =====
field(a,b){const k=a||"crop",base={paddy:"#7fb257",water:"#8fbcd6",tea:"#5f8f4a",vine:"#b89a62",crop:"#b59a58",green:"#86ad4e",wheat:"#d9bd5a",cotton:"#8a7a52",canola:"#e8d233",soil:c(b,"br"),black:"#3a3530",red:"#b25534",terrace:"#86ad4e",straw:"#d9bd5a",salt:"#eef2f4",pine:"#b59a58",lavender:"#8a6fb8",onion:"#9ab05a",sugar:"#6f9a3a",rubber:"#8a7a52",pineapple:"#9a8a52"}[k]||"#b59a58";
  let s=P("M-110 30L-110 -62H110V30Z",base);
  const rows=(col,w,dash)=>seq(9).map(i=>{const x=-120+i*30;return L(`M${x*.28} -62L${x*1.25} 30`,col,w,dash?`stroke-dasharray="${dash}"`:"")}).join("");
  if(k==="paddy")s+=rows("#5c9a3c",4,"3 4")+L("M-110 -30H110M-110 4H110","#6b7a40",3);
  if(k==="water")s+=seq(4).map(i=>L(`M-110 ${-48+i*22}H110`,"#6b7a40",3)).join("")+L("M-30 -62L-70 30M40 -62L80 30","#6b7a40",3);
  if(k==="tea")s+=seq(5).map(i=>L(`M-110 ${-46+i*18}Q0 ${-66+i*18} 110 ${-44+i*18}`,"#2f5d2a",8+i*1.6,'stroke-linecap="round"')).join("");
  if(k==="vine")s+=rows("#4f7a32",7,"7 5");
  if(k==="crop"||k==="green"||k==="soil"||k==="black"||k==="red"||k==="onion"||k==="salt")s+=rows("#00000030",2);
  if(k==="wheat"||k==="straw")s+=rows("#b8942e",2,"2 3");
  if(k==="cotton")s+=rows("#5f6a3a",5)+seq(44).map(i=>O(-100+(i*41)%200,-56+(i*29)%82,3.2,"#fff")).join("");
  if(k==="canola")s+=seq(70).map(i=>O(-105+(i*41)%210,-58+(i*29)%84,2.6,"#f8e64a")).join("");
  if(k==="lavender")s+=rows("#6a4fa0",8);
  if(k==="terrace")s+=seq(5).map(i=>L(`M-110 ${-46+i*18}Q-30 ${-62+i*18} 20 ${-44+i*18}T110 ${-50+i*18}`,"#7a5a3a",4)).join("");
  if(k==="pineapple")s+=seq(30).map(i=>{const x=-96+(i%10)*21+(i%3)*4,y=-44+Math.floor(i/10)*30;return E(x,y,5,7,"#d9a43a")+L(`M${x} ${y-6}l-5 -7M${x} ${y-6}v-9M${x} ${y-6}l5 -7`,"#4f7f3c",2)}).join("");
  if(k==="sugar")s+=seq(26).map(i=>{const x=-104+i*8.4;return L(`M${x} -20v${-30-(i*11)%18}`,"#7fae3f",3)+L(`M${x} ${-48-(i*11)%18}l-7 -8M${x} ${-48-(i*11)%18}l7 -8`,"#5f8f2a",1.8)}).join("");
  return s},
rows(a){const k=a||"apple";return seq(3).map(r=>{const y=-52+r*30,s=.55+r*.22;return seq(6).map(i=>{const x=-90+i*36+(r%2)*12;return R(x-1.5*s,y-6*s,3*s,12*s,"#6b4a2c")+(k==="banana"||k==="oilpalm"||k==="palm"?`<g transform="translate(${x} ${y+6*s}) scale(${s*.34})">${K.tree(k)}</g>`:k==="rubber"?R(x-1,y-34*s,2.6,40*s,"#9a8a72")+E(x,y-34*s,12*s,7*s,"#4f7f3c"):O(x,y-10*s,12*s,"#3f7a35")+(k!=="olive"?[-5,2,6].map((dx,j)=>O(x+dx*s,y-12*s+(j%2)*6,2.3*s,k==="orange"||k==="citrus"?"#f5921e":k==="apple"?"#d7262e":k==="coffee"?"#a83a2a":"#3f7a35")).join(""):""))}).join("")}).join("")},
forest(a){const k=a||"pine",r=rnd("f"+k);return seq(3).map(row=>seq(9).map(i=>{const x=-104+i*26+(row%2)*13+r()*8,y=-26+row*18,s=.55+row*.14;return `<g transform="translate(${x.toFixed(1)} ${y}) scale(${s})">${K.tree(k)}</g>`}).join("")).join("")},
haybale(){return [[-56,-8],[10,-22],[58,0]].map(([x,y])=>R(x-20,y-30,40,30,"#d9bd5a",'rx="12" stroke="#a8873a"')+O(x-20,y-15,13,"#c8a84a",'stroke="#a8873a"')).join("")},
peat(){return K.field("black")+seq(12).map(i=>R(-90+i*15,-20-(i%3)*8,12,10,"#4a3020")).join("")},
// ===== 地形 =====
mtn(a){const k=a||"sharp";
  if(k==="snow")return P("M-110 0L-52 -96L-28 -62L14 -132L58 -58L78 -82L112 0Z","#6f849c")+P("M14 -132L34 -97L20 -101L8 -92L-7 -96ZM-52 -96L-38 -74L-50 -78L-64 -73Z","#f7fafc");
  if(k==="green")return P("M-112 0Q-70 -92 -38 -44Q-4 -128 36 -56Q70 -96 112 0Z","#4f7a44");
  if(k==="rock")return P("M-108 0L-70 -84L-46 -72L-30 -118L4 -108L20 -64L48 -124L66 -90L106 0Z","#8d8880",'stroke="#66615a"')+L("M-30 -118L-24 -60M48 -124L40 -50M-70 -84L-60 -30","#6f6a62",2);
  if(k==="red")return P("M-112 0L-60 -80L-20 -50L30 -100L112 0Z","#b0603c")+L("M-70 -40L-10 -44M10 -60L70 -40","#8a4428",3);
  if(k==="dry")return P("M-112 0L-58 -72L-24 -56L22 -104L60 -48L112 0Z","#b69468")+L("M22 -104L10 -40M-58 -72L-50 -20","#96764c",2);
  if(k==="table")return P("M-100 0L-70 -86H62L100 0Z","#7a8a6a")+L("M-70 -86H62","#c9b98a",5)+L("M-60 -68L-66 -20M0 -80V-30M50 -68L62 -20","#5f7050",2);
  if(k==="one")return P("M-104 0Q-40 -30 0 -122Q40 -30 104 0Z","#5f7a64");
  return P("M-110 0L-66 -100L-44 -46L-6 -138L28 -52L58 -96L110 0Z","#6f7f88")+L("M-6 -138L-4 -70M-66 -100L-56 -50M58 -96L52 -46","#56656e",2);
},
volcano(a){const two=a==="two",snow=a!=="green";const one=(x,s)=>P(`M${x-92*s} 0L${x-16*s} ${-116*s}Q${x} ${-106*s} ${x+16*s} ${-116*s}L${x+92*s} 0Z`,a==="green"?"#4f7a44":a==="black"?"#4a4440":"#77706c")+(snow&&a!=="black"?P(`M${x-32*s} ${-92*s}L${x-16*s} ${-116*s}Q${x} ${-106*s} ${x+16*s} ${-116*s}L${x+32*s} ${-92*s}L${x+16*s} ${-98*s}L${x+4*s} ${-84*s}L${x-12*s} ${-98*s}Z`,"#f7fafc"):"");
  return two?one(-40,.78)+one(48,.95):one(0,1.1)},
karst(a){return [[-72,88],[-38,128],[2,74],[40,142],[76,96]].map(([x,h],i)=>P(`M${x-22} 0C${x-20} ${-h*.7} ${x-14} ${-h} ${x} ${-h}C${x+15} ${-h} ${x+18} ${-h*.6} ${x+22} 0Z`,i%2?"#5f7a5a":"#6f8a68")+L(`M${x-9} ${-h*.3}v${-h*.4}M${x+7} ${-h*.15}v${-h*.5}`,"#c9ccc0",2.4)+(a==="sea"?E(x,0,28,5,"#4a90c2"):"")).join("")},
cliff(a,b){const col=c(a,"#b89a72");return P("M-110 0V-96L-70 -108L-30 -92L-18 -110L12 -100L18 0Z",col,'stroke="#7a6448"')+L("M-108 -74L10 -68M-108 -48L14 -44M-108 -22L16 -20","#00000028",3)+(b==="sea"?R(18,-26,94,30,"#4a90c2"):"")},
canyon(a){const col=c(a,"#b9694a");return P("M-110 0V-120L-52 -112L-20 -30V0ZM110 0V-124L48 -108L20 -30V0Z",col,'stroke="#7a4030"')+R(-20,-30,40,30,"#4a90c2")+L("M-108 -90L-44 -84M-108 -56L-32 -52M108 -92L42 -84M108 -58L32 -52","#00000030",3)},
rocks(a,b){const col=c(a,"gr");return [[-66,0,28,20],[-20,-14,20,16],[26,2,36,28],[70,-10,22,18],[-42,14,16,11],[58,18,14,10]].map(([x,y,a,h])=>P(`M${x-a} ${y}Q${x-a*.8} ${y-h} ${x-a*.1} ${y-h}Q${x+a} ${y-h*.9} ${x+a} ${y}Z`,col,'stroke="#55524c"')).join("")},
boulder(a){return P("M-56 0Q-66 -50 -24 -74Q28 -92 52 -52Q68 -20 52 0Z",c(a,"#b09a80"),'stroke="#6f604c" stroke-width="1.5"')+L("M-20 -60l12 20M22 -66l-6 24","#8a7660",2)},
mushroom(){return [[-42,.8],[10,1.1],[58,.7]].map(([x,s])=>P(`M${x-14*s} 0Q${x-6*s} ${-40*s} ${x-10*s} ${-72*s}H${x+10*s}Q${x+6*s} ${-40*s} ${x+14*s} 0Z`,"#e0c8a0",'stroke="#9a8260"')+P(`M${x-22*s} ${-68*s}Q${x} ${-104*s} ${x+22*s} ${-68*s}Z`,"#8a7a6a")).join("")},
dunes(a){const col=c(a,"sd");return P("M-112 0Q-60 -84 0 -22Q50 -94 112 -10V0Z",col)+P("M-60 -46Q-30 -40 0 -22L-30 -14Z","#00000018")+L("M-90 -10q20 -10 40 0M20 -14q22 -12 44 0","#c8a86a",2)},
lake(a){const col=c(a,"#4a90c2");return E(0,-24,110,34,col)+L("M-56 -30h34M12 -16h40M-20 -8h24","#ffffff80",2)},
crater(){return E(0,-30,96,40,"#8a7a58")+E(0,-28,66,24,"#4a90a8")+L("M-92 -38Q0 -86 92 -38","#6f8a4a",8)},
river(a){const col=c(a,"#4a90c2");return P("M-14 -90Q30 -60 -18 -38Q-66 -10 -30 30H62Q20 -8 40 -34Q62 -62 10 -90Z",col)},
canal(){return P("M-8 -88H8L52 30H-52Z","#5f9ab8")+L("M-8 -88L-52 30M8 -88L52 30","#7a6a48",4)},
waterfall(){return R(-60,-140,120,140,"#6f6a58")+R(-20,-140,40,126,"#cfe8f4")+L("M-10 -130V-24M6 -124V-20","#fff",3)+E(0,-8,52,12,"#8fc4e0")},
sea(a){const col=c(a,"#2f8fc4");return R(-110,-44,220,74,col)+L("M-80 -30h30M10 -20h40M-40 -4h34M50 2h30","#ffffff90",2)},
beach(){return K.sea("#3fb0cc")+P("M-110 30V-10Q0 -30 110 12V30Z","#efdcae")},
ice(){return [[-58,52,40],[10,76,50],[66,36,30]].map(([x,h,w])=>P(`M${x-w} 0L${x-w*.4} ${-h}L${x} ${-h*.7}L${x+w*.45} ${-h*.9}L${x+w} 0Z`,"#eaf6fc",'stroke="#9fc4da"')).join("")+R(-110,0,220,14,"#4a90c2")},
snowfield(){return P("M-112 30V-30Q-40 -52 20 -30Q70 -14 112 -36V30Z","#f4f7fa")},
pond(){return [[-56,-30,28,9],[24,-44,36,10],[-8,2,44,13],[68,-6,24,9]].map(([x,y,a,b])=>E(x,y,a,b,"#4a90c2",'stroke="#7a8a4a" stroke-width="2"')).join("")},
ferris(){return L("M-34 0L0 -84L34 0","#777",5)+O(0,-84,58,"none",'stroke="#c8432e" stroke-width="4"')+seq(8).map(i=>{const a=i*Math.PI/4,x=Math.cos(a)*58,y=-84+Math.sin(a)*58;return L("M0 -84L"+x+" "+y,"#999",1.5)+R(x-7,y-3,14,11,["#f2c200","#1f6fd0","#d7262e","#1f8a4c"][i%4],'rx="3" stroke="#333"')}).join("")},
fuki(){return [[-50,-58,36],[18,-84,46],[60,-40,30]].map(([x,y,r])=>L("M"+(x*.6)+" 0L"+x+" "+y,"#7d9a4a",6)+E(x,y,r,r*.55,"#5c9a3c",'stroke="#3f7a35" stroke-width="1.5"')+L("M"+(x-r*.8)+" "+y+"H"+(x+r*.8)+"M"+x+" "+(y-r*.45)+"V"+(y+r*.45),"#a9cf7a",1.6)).join("")},
// ===== 動物 =====
animal(a,b){const col=c(b,{camel:"#c9a262",cow:"#f4f4f2",sheep:"#f4f1e8",horse:"#8a5a3a",goat:"#c9b9a0",kangaroo:"#b98a5a",elephant:"#8d9196",reindeer:"#9a7a5a",llama:"#e0cfae",yak:"#3a302a",buffalo:"#4a4644",moose:"#5a4030",monkey:"#8a6a4a",penguin:"#222",dog:"#c8943c"}[a]);
  const legs=(x1,x2,h)=>L(`M${x1} 0v${-h}M${x1+10} 0v${-h}M${x2} 0v${-h}M${x2+10} 0v${-h}`,col===C.w?"#888":col,5);
  if(a==="camel")return legs(-28,14,32)+E(-4,-42,32,15,col)+P("M-20 -52q14 -28 28 0Z",col)+L("M24 -44Q40 -44 38 -72",col,9)+E(44,-74,11,7,col);
  if(a==="kangaroo")return E(0,-36,17,26,col,'transform="rotate(20 0 -36)"')+L("M-8 -20Q-30 0 -46 -4",col,8)+L("M0 -18L8 -2H24",col,7)+E(16,-68,10,8,col)+L("M12 -74l-2 -14M19 -74l4 -13M10 -44l14 8",col,4);
  if(a==="elephant")return legs(-30,14,28)+E(-4,-46,38,26,col)+O(32,-52,18,col)+L("M44 -50Q56 -30 46 -14",col,9)+E(26,-52,9,15,"#7a7e83");
  if(a==="sheep")return legs(-20,8,16)+[[-16,-28],[0,-34],[16,-28],[0,-22]].map(([x,y])=>O(x,y,15,col,'stroke="#c9c4b4" stroke-width=".8"')).join("")+E(30,-34,10,9,"#3a3530");
  if(a==="penguin")return E(0,-28,18,28,col)+E(3,-22,11,19,"#fff")+P("M14 -46l14 4l-14 5Z","#f2a200");
  if(a==="monkey")return E(0,-22,15,20,col)+O(4,-50,12,col)+E(7,-48,7,7,"#e0c4a0")+L("M-12 -10Q-34 -6 -28 -34",col,4);
  const big=a==="cow"||a==="buffalo"||a==="yak"||a==="moose";
  let s=legs(-26,10,big?26:30)+E(-4,big?-38:-40,big?34:29,big?18:14,col,col===C.w?'stroke="#888"':"")+L(`M20 ${big?-42:-44}L34 -60`,col===C.w?"#f4f4f2":col,11)+E(40,-62,13,9,col,col===C.w?'stroke="#888"':"");
  if(a==="cow")s+=E(-12,-40,11,8,"#3a3530")+E(10,-34,8,6,"#3a3530");
  if(a==="yak")s+=L("M-34 -34v20M-22 -26v16M-8 -26v18M8 -26v16",col,4)+L("M36 -70q-8 -10 2 -16M44 -70q10 -8 2 -18","#ddd",3);
  if(a==="buffalo")s+=L("M36 -68q-20 -6 -18 -18M44 -68q20 -4 20 -18","#c9b98a",4);
  if(a==="reindeer"||a==="moose")s+=L("M36 -70l-8 -20m2 6l-10 -4m12 -6l8 -8M44 -70l10 -18m-4 7l12 -2m-6 -8l-2 -10","#8a6a44",a==="moose"?5:3);
  if(a==="goat")s+=L("M36 -70l-6 -12M42 -70l2 -13","#6b5a40",3);
  if(a==="llama")s+=L("M30 -56L34 -86",col,10)+E(39,-88,11,8,col)+L("M32 -94l-2 -10M39 -94l2 -10",col,4);
  if(a==="horse"||a==="dog")s+=L("M-32 -44Q-46 -36 -44 -18","#3a2a1c",5);
  return s},
herd(a,b){return [[-58,-18,.55],[-6,4,.85],[52,-26,.45],[64,12,.6]].map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})">${K.animal(a,b)}</g>`).join("")},
person(a){return L("M-5 0L-2 -30L8 0M-2 -30V-58M-2 -52L-16 -36M-2 -52L14 -38","#2a3a50",5)+O(-2,-68,9,"#8a5a3a")+(a==="hat"?P("M-18 -73H14L-2 -86Z","#d9bd5a"):"")},
car_follow(a,b){return `<g transform="translate(-30 -6) scale(.8)">${K.car(a,b)}</g>`},
// ===== 道路（地面に描く。位置は固定） =====
road(a,b,d){ // a=中央線の色/形 b=路肩 d=舗装
  const pave={asphalt:"#6d6f73",light:"#9a9c9e",dark:"#4c4e52",concrete:"#b3b0a8",red:"#a8624a",pink:"#8f7577",blue:"#6f7a88",grain:"#77787c"}[d||"asphalt"]||c(d,"gr");
  let s=P("M-16 -92H16L96 30H-96Z",pave);
  if(d==="grain")s+=seq(90).map(i=>{const y=-80+(i*37)%105,w=16+(y+92)*.62;return O(-w+(i*53)%(w*2),y,1.1,i%2?"#f4f4f2":"#222")}).join("");
  if(d==="concrete")s+=[-60,-34,-4].map(y=>{const w=16+(y+92)*.66;return L(`M${-w} ${y}H${w}`,"#858279",1.6)}).join("")+L("M0 -92V30","#858279",1.6);
  const line=(x0,x1,col,w,dash)=>L(`M${x0} -92L${x1} 30`,col,w,dash?`stroke-dasharray="${dash}"`:"");
  const ce=a||"w";
  if(ce!=="none"){const [kind,col2]=ce.split("."),col=c(kind,"w");
    if(col2==="double")s+=line(-2,-5,col,3)+line(2,5,col,3);
    else if(col2==="solid")s+=line(0,0,col,4);
    else if(col2==="short")s+=line(0,0,col,4,"6 16");
    else if(col2==="long")s+=line(0,0,col,4,"34 14");
    else if(col2==="thick")s+=line(-3,-9,col,5.5)+line(3,9,col,5.5);
    else if(col2==="black")s+=line(0,0,"#1b1b1b",8)+line(-3,-9,col,2.6)+line(3,9,col,2.6);
    else s+=line(0,0,col,4,"15 12")}
  const ed=b===undefined?"w":b;
  if(ed&&ed!=="none"){const [kind,st]=ed.split("."),col=c(kind,"w"),dash=st==="dash"?"16 12":st==="short"?"5 8":st==="long"?"40 16":"";
    s+=line(-13,-80,col,3.4,dash)+line(13,80,col,3.4,dash);if(st==="double")s+=line(-12,-72,col,2.4)+line(12,72,col,2.4)}
  return s},
dirt(a,b){const col=c(a,"tan");return P("M-14 -92H14L92 30H-92Z",col)+L("M-6 -92L-38 30M6 -92L38 30","#00000025",9)+(b==="grass"?L("M0 -84V30","#6f9a48",12,'stroke-dasharray="7 4"'):"")},
cobble(a){const col=c(a,"gr");return P("M-16 -92H16L96 30H-96Z",col)+seq(14).map(i=>{const y=-86+i*8.4,w=16+(y+92)*.66;return L(`M${-w} ${y}Q0 ${y-7} ${w} ${y}`,"#00000045",1.5)+seq(8).map(j=>L(`M${-w+j*w/3.8+(i%2)*5} ${y-2}v7`,"#00000035",1.2)).join("")}).join("")},
pave(a){const k=a||"hex";let s=R(-110,-80,220,110,"#b9b2a6");if(k==="hex")s+=seq(6).map(r=>seq(9).map(i=>{const x=-104+i*26+(r%2)*13,y=-70+r*19;return P(`M${x-13} ${y}l6 -10h14l6 10l-6 10h-14Z`,"#c9c2b4",'stroke="#77716a" stroke-width="1.4"')}).join("")).join("");else if(k==="wave")s+=seq(7).map(r=>L(`M-110 ${-72+r*16}q18 -13 36 0t36 0t36 0t36 0t36 0t40 0`,"#44403a",6)).join("");else if(k==="3lines")s+=[-44,0,44].map(x=>L(`M${x*.35} -80L${x*1.6} 30`,"#77716a",9,'stroke-dasharray="11 3"')).join("")+seq(12).map(i=>L(`M-110 ${-74+i*9}H110`,"#00000018",1)).join("");else if(k==="diag")s+=seq(14).map(i=>L(`M${-150+i*24} -80l60 110M${-90+i*24} -80l-60 110`,"#77716a",1.4)).join("");else s+=seq(7).map(r=>L(`M-110 ${-70+r*16}H110`,"#77716a",1.4)+seq(10).map(i=>L(`M${-104+i*24+(r%2)*12} ${-70+r*16}v16`,"#77716a",1.2)).join("")).join("");return s},
crosswalk(a,b){const col=c(a,"w"),col2=b?c(b):null;return K.road("none","none")+seq(8).map(i=>{const x=-66+i*17;return P(`M${x} -28h11l6 34h-13Z`,i%2&&col2?col2:col)}).join("")+(col2?seq(7).map(i=>P(`M${-55+i*17} -28h6l6 34h-7Z`,col2)).join(""):"")},
median(a){return K.road("none","w")+P("M-4 -92H4L14 30H-14Z",c(a,"#7a9a55"),'stroke="#c9ccce" stroke-width="2"')},
pipe(){return L("M-24 -88L-104 14","#6f7a80",9)+L("M-24 -88L-104 14","#c9ccce",4)},
wirespan(){return wires(-176)},
text(a,b,d){const t=txt(a);return T(0,0,t,+d||fit(t,160,26),c(b,"k"),'stroke="#fff" stroke-width="3" paint-order="stroke"')},
bigtext(a,b){const lines=txt(a).split("/");return R(-82,-158,164,110,c(b,"w"),'rx="10" stroke="#333" stroke-width="2.5"')+lines.map((t,i)=>T(0,-103-(lines.length-1)*17+i*34+8,t,fit(t,148,34),b&&b!=="w"&&b!=="y"?"#fff":"#1b1b1b")).join("")},
blur(){return E(0,-10,62,30,"#9a9a9a",'opacity=".75"')},
night(){return R(-100,-215,200,240,"#10203a",'opacity=".35"')},
haze(a){return R(-100,-215,200,240,c(a,"#fff"),'opacity=".38"')},
rain(){return seq(40).map(i=>L(`M${-98+(i*47)%196} ${-206+(i*61)%190}l-5 13`,"#8fb4d6",1.4)).join("")},
fog(){return [-150,-96,-40].map(y=>E(0,y,130,20,"#eef2f5",'opacity=".75"')).join("")}
};
const C_w="#f4f4f2";
const C=window.ART_LIB.C;
// 地面に広がる部品は、初めから下のほうに置く
const FIX={road:215,dirt:215,cobble:215,pave:212,crosswalk:215,median:215,field:212,sea:212,beach:212,snowfield:212,wirespan:200,night:215,haze:215,rain:215,fog:215};
// 遠くに置く部品（地平線）
const FAR={mtn:150,volcano:150,karst:152,mesa:150,dunes:165,cliff:170,canyon:200,ice:182};
function object(tok){
  const [head,at]=tok.split("@"),[name,...args]=head.split(":");
  const f=K[name];if(!f)throw new Error("部品がありません: "+name);
  const p=(at||"").split(",");
  const x=p[0]?+p[0]:100,y=p[1]?+p[1]:(FIX[name]||FAR[name]||214),s=p[2]?+p[2]:1;
  return `<g transform="translate(${x} ${y})${s!==1?` scale(${s})`:""}">${f.apply(K,args.map(a=>a===""?undefined:a))}</g>`;
}
window.ART_PARTS=K;
window.artSVG=function(spec,cc,seed){
  const toks=spec.trim().split(/\s+/);
  let bio=window.ART_BIO[cc]||"euro",hz=150;
  if(toks[0][0]==="="){const [b,h]=toks.shift().slice(1).split(":");if(b)bio=b;if(h)hz=+h}
  return `<svg class="fsvg" viewBox="0 0 200 240">${scene(bio,seed||spec,hz)}${toks.map(object).join("")}</svg>`;
};
// 詳細編の図：DART[国コード][問題番号]
window.DART={};
window.DARTS=(cc,t)=>{window.DART[cc]=t.trim().split("\n")};
// 文字だけの問題（ドメイン・電話番号・地域首都・文字）の絵：看板に書いてある様子。背景は全問同じにして、答えのヒントにしない
window.textPic=function(m,text){
  const bg=window.artSVG("=euro:170","de","textpic").replace(/<\/svg>$/,"");
  const s=(m==="domain"?"www.…":"")+String(text),esc=t=>t.replace(/&/g,"&amp;").replace(/</g,"&lt;");
  const wid=t=>[...t].reduce((n,ch)=>n+(ch.charCodeAt(0)>0x2e7f?1:.62),0);
  let lines=[s];
  if(wid(s)>11){const a=[...s];let cut=Math.ceil(a.length/2);const sp=a.map((c,i)=>c===" "?i:-1).filter(i=>i>0).sort((x,y)=>Math.abs(x-cut)-Math.abs(y-cut))[0];if(sp!==undefined)cut=sp;lines=[a.slice(0,cut).join(""),a.slice(cut).join("").trim()]}
  const max=m==="domain"?30:m==="phone"?24:52,fs=Math.min(max,Math.floor(162/Math.max(...lines.map(wid))));
  if(m==="phone")lines=[s];
  const f=m==="phone"?Math.min(24,Math.floor(160/wid(s))):fs;
  const head={domain:"WEB",phone:"TEL",cap:"この先",lang:"看板の文字"}[m]||"";
  return bg+`<rect x="46" y="150" width="8" height="66" fill="#9ea3a8"/><rect x="146" y="150" width="8" height="66" fill="#9ea3a8"/><rect x="12" y="60" width="176" height="102" rx="8" fill="#fdfaf0" stroke="#1b2440" stroke-width="3"/><rect x="12" y="60" width="176" height="24" rx="8" fill="#1b2440"/><text x="100" y="77" text-anchor="middle" font-size="14" font-weight="900" fill="#fff" font-family="sans-serif">${head}</text>${lines.map((t,i)=>`<text x="100" y="${123+f*.35+(i-(lines.length-1)/2)*f*1.15}" text-anchor="middle" font-size="${f}" font-weight="900" fill="#1b2440" font-family="sans-serif">${esc(t)}</text>`).join("")}</svg>`;
};
window.detPic=function(id,i){
  const D=window.DETAIL&&window.DETAIL[id],s=D&&window.DART[D.cc]&&window.DART[D.cc][i];
  return s?`<div class="ftile jpic">${window.artSVG(s,D.cc,id+i)}</div>`:"";
};
})();
