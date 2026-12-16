// ボラード編・道路編・標識編・電柱編のデータ
// 図で描けるものは下の関数で描く。写真は img/編/ファイル名 に置く（例：img/pole/jp-1.jpg）
// F(編, 正解の国, {svg:図 または img:写真のパス, expl:解説, set:正解の国の上書き})
(function(){
const ED=window.FEAT_ED={
  bollard:{name:"ボラード編",q:"どこの国のボラード？",sub:"道路わきの杭の形と色"},
  road:{name:"道路編",q:"どこの国の道路？",sub:"道路の線・ガードレール"},
  sign:{name:"標識編",q:"どこの国の標識？",sub:"止まれ・矢印・横断歩道など"},
  pole:{name:"電柱編",q:"どこの国の電柱？",sub:"電柱の形・模様・付属品"},
};
const D=window.FEAT=[];
const F=(m,a,o)=>D.push(Object.assign({m,a,set:o.set||[a]},o));
window.FEAT_F=F;

// ---- 図を描く関数 ----
const sky='<defs><linearGradient id="fsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bcd8f0"/><stop offset="1" stop-color="#e8f1f8"/></linearGradient></defs><rect width="200" height="240" fill="url(#fsky)"/>';
// 電柱：pole=柱の色, band=[色,色]縦じまの帯, arm=腕金の形
function poleSVG({pole="#b9b6ae",band=null,arm="jp",trans=true,ground="#8fa07a"}={}){
  let s=sky+`<rect y="205" width="200" height="35" fill="${ground}"/>`;
  s+=`<defs><linearGradient id="fpg" x1="0" x2="1"><stop offset="0" stop-color="#7f7c75"/><stop offset=".35" stop-color="${pole}"/><stop offset="1" stop-color="#6f6c66"/></linearGradient></defs>`;
  s+=`<path d="M92 18 L108 18 L111 212 L89 212Z" fill="url(#fpg)" stroke="#4a4844" stroke-width="1"/>`;
  // 電線
  s+=`<path d="M0 44 Q100 54 200 44 M0 60 Q100 70 200 60 M0 30 Q100 38 200 30" stroke="#2b2b2b" stroke-width="1.3" fill="none"/>`;
  if(arm==="jp"){s+=`<rect x="62" y="40" width="76" height="6" fill="#5c5f63"/><rect x="66" y="56" width="68" height="5" fill="#5c5f63"/>`;
    [70,88,112,130].forEach(x=>s+=`<rect x="${x-2}" y="33" width="4" height="8" rx="1.5" fill="#e9e9e2" stroke="#777"/>`);}
  if(trans)s+=`<rect x="110" y="76" width="22" height="34" rx="4" fill="#9aa1a6" stroke="#55595c"/><rect x="113" y="72" width="16" height="5" fill="#777"/>`;
  for(let i=0;i<6;i++){const y=96+i*16,l=i%2?1:-1;s+=`<path d="M${100+l*9} ${y} L${100+l*16} ${y}" stroke="#6b6b6b" stroke-width="2.4"/>`}
  if(band){const [c1,c2]=band;let st="";for(let i=0;i<8;i++)st+=`<rect x="${89.5+i*2.9}" y="150" width="2.9" height="38" fill="${i%2?c2:c1}"/>`;
    s+=`<g>${st}</g><rect x="89.5" y="150" width="23.2" height="38" fill="none" stroke="#333" stroke-width=".8"/>`;}
  return `<svg class="fsvg" viewBox="0 0 200 240">${s}</svg>`;
}
// ガードレール：color=レールの色
function railSVG({color="#f4f4f2",post="#f4f4f2",refl=null,postW=5}={}){
  let s=sky+`<path d="M0 150 L200 120 L200 240 L0 240Z" fill="#6d6f73"/><path d="M0 240 L200 150 L200 240Z" fill="#7c9b5e"/>`;
  s+=`<path d="M0 196 L200 126" stroke="#f2f2f2" stroke-width="3"/>`;
  for(let i=0;i<6;i++){const x=12+i*36,y=206-i*14.5;s+=`<rect x="${x}" y="${y-20}" width="${postW}" height="${30-i*2}" fill="${post}" stroke="#999" stroke-width=".6"/>`}
  s+=`<path d="M0 182 L200 112 L200 124 L0 196Z" fill="${color}" stroke="#9a9a96" stroke-width="1"/><path d="M0 189 L200 118" stroke="#c9c9c4" stroke-width="1.2"/>`;
  if(refl)for(let i=0;i<6;i++){const x=12+i*36,y=206-i*14.5;s+=`<path d="M${x-1} ${y-24} L${x+7} ${y-27} L${x+7} ${y-17} L${x-1} ${y-14}Z" fill="${refl}" stroke="#7a5a00" stroke-width=".5"/>`}
  return `<svg class="fsvg" viewBox="0 0 200 240">${s}</svg>`;
}
// 標識：日本の「止まれ」（赤い逆三角形）
function stopJP(){
  let s=sky+`<rect y="200" width="200" height="40" fill="#8fa07a"/><rect x="96" y="110" width="8" height="100" fill="#9ea3a8" stroke="#666" stroke-width=".8"/>`;
  s+=`<path d="M30 40 L170 40 L100 158Z" fill="#fff" stroke="#888" stroke-width="1"/><path d="M42 47 L158 47 L100 146Z" fill="#d7262e"/>`;
  s+=`<text x="100" y="84" text-anchor="middle" font-size="26" font-weight="900" fill="#fff" font-family="'M PLUS Rounded 1c',sans-serif">止まれ</text>`;
  return `<svg class="fsvg" viewBox="0 0 200 240">${s}</svg>`;
}
// ボラード：body=本体の色, top=上の帯の色, refl=反射板の色, shape=形
function bollardSVG({body="#f4f4f2",top=null,refl="#d7262e",shape="round",stripes=null,text=null,diag=null,bands=null,vrefl=null,bottom=null}={}){
  let s=sky+`<path d="M0 170 L200 150 L200 240 L0 240Z" fill="#7c9b5e"/><path d="M0 190 L200 160 L200 175 L0 215Z" fill="#6d6f73"/>`;
  const P={round:"M80 80 Q100 66 120 80 L122 210 L78 210Z",square:"M80 74 L120 74 L122 210 L78 210Z",
    angular:"M78 92 L100 70 L122 92 L122 210 L78 210Z",wedge:"M84 76 L116 76 L116 210 L84 210Z",taper:"M74 150 L126 150 L140 210 L60 210Z",tall:"M86 60 L114 60 L116 210 L84 210Z",flat:"M88 70 L112 70 L112 210 L88 210Z",pin:"M92 70 Q100 62 108 70 Q112 92 104 104 Q124 130 120 170 L118 210 L82 210 L80 170 Q76 130 96 104 Q88 92 92 70Z",
    block:"M56 150 L144 150 L146 210 L54 210Z",thin:"M95 92 L105 92 L105 210 L95 210Z"}[shape];
  const cp="bc"+Math.random().toString(36).slice(2,7);
  s+=`<defs><clipPath id="${cp}"><path d="${P}"/></clipPath></defs><path d="${P}" fill="${body}" stroke="#7a7a76" stroke-width="1.2"/><g clip-path="url(#${cp})">`;
  if(top)s+=shape==="angular"?`<path d="M70 70 L130 70 L130 106 L70 106Z" fill="${top}"/>`:shape==="block"?`<rect x="50" y="150" width="100" height="16" fill="${top}"/>`:`<rect x="70" y="60" width="60" height="${shape==="pin"?44:48}" fill="${top}"/>`;
  if(stripes)for(let i=0;i<8;i++)s+=`<rect x="40" y="${70+i*18}" width="120" height="9" fill="${stripes}"/>`;
  if(bands)bands.forEach(([y,hh,c])=>{s+=`<rect x="40" y="${y}" width="120" height="${hh}" fill="${c}"/>`});
  if(bottom)s+=`<rect x="40" y="180" width="120" height="40" fill="${bottom}"/>`;
  if(vrefl)s+=`<rect x="96" y="${vrefl[1]||96}" width="8" height="28" rx="1" fill="${vrefl[0]}"/>`;
  if(diag)for(let i=-4;i<10;i++)s+=`<path d="M${40+i*16} 210 L${120+i*16} 60" stroke="${diag}" stroke-width="5"/>`;
  s+=`</g>`;
  if(shape==="thin"){s+=`<circle cx="100" cy="84" r="11" fill="${refl||"#f39a1e"}" stroke="#7a7a76" stroke-width="1.2"/><circle cx="100" cy="84" r="6" fill="#fff" opacity=".35"/>`;refl=null}
  if(refl)s+=`<rect x="90" y="${shape==="block"?170:112}" width="20" height="9" rx="1.5" fill="${refl}" stroke="#5a1010" stroke-width=".6"/>`;
  if(text)s+=`<text x="100" y="${shape==="block"?196:150}" text-anchor="middle" font-size="12" font-weight="800" fill="#1b1b1b" font-family="sans-serif">${text}</text>`;
  s+=`<path d="M${shape==="block"?54:78} 206 L${shape==="block"?146:122} 206" stroke="#555" stroke-width="2"/>`;
  return `<svg class="fsvg" viewBox="0 0 200 240">${s}</svg>`;
}
// 道路わきの白黒ブロック
function curbSVG({a="#f2f2f0",b="#1b1b1b"}={}){
  let s=sky+`<path d="M0 150 L200 120 L200 240 L0 240Z" fill="#6d6f73"/><path d="M0 240 L200 150 L200 240Z" fill="#7c9b5e"/>`;
  for(let i=0;i<9;i++){const x=i*24,y=206-i*7.6;s+=`<path d="M${x} ${y} L${x+22} ${y-7} L${x+22} ${y+3} L${x} ${y+10}Z" fill="${i%2?b:a}" stroke="#555" stroke-width=".6"/>`}
  return `<svg class="fsvg" viewBox="0 0 200 240">${s}</svg>`;
}
// 道路の線：center=センターラインの色（null=なし）, dash=点線か, edge=路肩の線の色
function lineSVG({center=null,dash=true,edge="#f4f4f2",double=false,cross=null,bars=false,concrete=false,mixed=false,short=false,edgeDash=false,offset=false,edgeY2=false,cats=false,rumble=false,edgeYDash=false}={}){
  let s=sky+`<path d="M0 120 L200 120 L200 240 L0 240Z" fill="#7c9b5e"/><path d="M84 120 L116 120 L196 240 L4 240Z" fill="#6d6f73"/>`;
  if(edge&&!edgeDash)s+=`<path d="M86 120 L14 240" stroke="${edge}" stroke-width="5"/><path d="M114 120 L186 240" stroke="${edge}" stroke-width="5"/>`;
  if(edgeDash)[0,1,2].forEach(i=>{const t0=i*.36,t1=t0+.2;[[86,14],[114,186]].forEach(([a,b])=>{s+=`<path d="M${a+(b-a)*t0} ${120+120*t0} L${a+(b-a)*t1} ${120+120*t1}" stroke="#f4f4f2" stroke-width="${3+i*1.5}"/>`})});
  if(offset)[0,1,2].forEach(i=>{const y=140+i*34,w=3+i*2;s+=`<rect x="${100-w-1}" y="${y}" width="${w}" height="${6+i*3}" fill="#f4f4f2"/><rect x="${101}" y="${y+4+i*2}" width="${w}" height="${6+i*3}" fill="#f4f4f2"/>`});
  if(edgeY2)s+=`<path d="M80 120 L2 240 M83 120 L10 240" stroke="#f2c200" stroke-width="2.4"/>`;
  if(cats)[0,1,2].forEach(i=>{const y=124+i*24+18+2.5*i;s+=`<circle cx="100" cy="${y}" r="${2.6+i*1.2}" fill="#f2f2ea" stroke="#555" stroke-width=".5"/>`});
  if(rumble)for(let i=0;i<14;i++){const t=i/14,y=124+t*112,x=88-74*t,x2=112+74*t;s+=`<path d="M${x} ${y} L${x+4+t*6} ${y}" stroke="#f4f4f2" stroke-width="${1+t*2}"/><path d="M${x2} ${y} L${x2-4-t*6} ${y}" stroke="#f4f4f2" stroke-width="${1+t*2}"/>`}
  if(edgeYDash)[0,1,2].forEach(i=>{const t0=i*.36,t1=t0+.18;[[80,2],[120,198]].forEach(([a,b])=>{s+=`<path d="M${a+(b-a)*t0} ${120+120*t0} L${a+(b-a)*t1} ${120+120*t1}" stroke="#f2c200" stroke-width="${3+i*1.5}"/>`})});
  if(bars)for(let i=0;i<5;i++){const y=140+i*20,w=10+i*9;s+=`<path d="M${100-w} ${y} L${100+w} ${y} L${100+w+4} ${y+7+i} L${100-w-4} ${y+7+i}Z" fill="#f2c200"/>`}
  if(concrete){s+=`<path d="M84 120 L116 120 L196 240 L4 240Z" fill="#a7a59f"/>`;[150,175,205].forEach(y=>{const t=(y-120)/120;s+=`<path d="M${84-80*t} ${y} L${116+80*t} ${y}" stroke="#7e7c77" stroke-width="1.6"/>`});s+=`<path d="M100 120 L100 240" stroke="#7e7c77" stroke-width="1.6"/>`}
  if(cross){for(let i=0;i<7;i++){const x0=40+i*17.5;s+=`<path d="M${x0} 200 L${x0+12} 200 L${x0+11} 226 L${x0-1} 226Z" fill="${i%2?cross:"#f4f4f2"}"/>`}}
  if(mixed)s+=`<path d="M97 120 L95 240" stroke="#e8a317" stroke-width="3"/><path d="M103 120 L105 240" stroke="#f4f4f2" stroke-width="3"/>`;
  if(short)s+=[0,1,2,3].map(i=>{const y0=126+i*30;return `<path d="M100 ${y0} L100 ${y0+6+i*2}" stroke="#f2c200" stroke-width="${2.5+i}"/>`}).join("");
  if(center&&double)s+=`<path d="M97 120 L95 240" stroke="${center}" stroke-width="3"/><path d="M103 120 L105 240" stroke="${center}" stroke-width="3"/>`;
  else if(center)s+=dash?[0,1,2,3,4].map(i=>{const y0=124+i*24,y1=y0+12+i*2;return `<path d="M100 ${y0} L100 ${y1+i*3}" stroke="${center}" stroke-width="${2+i*.9}"/>`}).join(""):`<path d="M100 120 L100 240" stroke="${center}" stroke-width="4"/>`;
  return `<svg class="fsvg" viewBox="0 0 200 240">${s}</svg>`;
}
// 標識：kind で形を選ぶ
function signSVG({kind,pole="#9ea3a8",poleStripe=null,text="",bulky=false,poleBottom=null}={}){
  let s=sky+`<rect y="200" width="200" height="40" fill="#8fa07a"/>`;
  const pid="ps"+Math.random().toString(36).slice(2,7);
  const pw=bulky?18:8,px=100-pw/2;
  s+=`<defs><clipPath id="${pid}"><rect x="${px}" y="110" width="${pw}" height="100"/></clipPath></defs><rect x="${px}" y="110" width="${pw}" height="100" fill="${pole}" stroke="#666" stroke-width=".8"/>`;
  if(poleBottom)s+=`<rect x="${px}" y="176" width="${pw}" height="34" fill="${poleBottom}"/>`;
  if(poleStripe)s+=`<g clip-path="url(#${pid})">${[0,1,2,3,4,5,6,7,8,9].map(i=>`<rect x="96" y="${110+i*10}" width="8" height="5" fill="${poleStripe}"/>`).join("")}</g>`;
  if(kind==="warnOrange")s+=`<path d="M100 36 L162 140 L38 140Z" fill="#f39a1e" stroke="#d7262e" stroke-width="8" stroke-linejoin="round"/><path d="M100 70 L100 108" stroke="#1b1b1b" stroke-width="9"/><circle cx="100" cy="122" r="5" fill="#1b1b1b"/>`;
  if(kind==="chevron")s+=`<rect x="50" y="46" width="100" height="100" fill="#fff" stroke="#bbb" stroke-width="2"/><path d="M118 58 L76 96 L118 134 L104 134 L62 96 L104 58Z" fill="#d7262e"/>`;
  if(kind==="chevronWR")s+=`<rect x="56" y="46" width="88" height="100" fill="#d7262e"/><path d="M82 58 L124 96 L82 134 L96 134 L138 96 L96 58Z" fill="#fff" transform="translate(-14 0)"/>`;
  if(kind==="chevronKY")s+=`<rect x="56" y="46" width="88" height="100" fill="#f5c518"/><path d="M118 58 L76 96 L118 134 L104 134 L62 96 L104 58Z" fill="#1b1b1b" transform="translate(4 0)"/>`;
  if(kind==="warnOrangeY")s+=`<path d="M100 36 L162 140 L38 140Z" fill="#f5a623" stroke="#d7262e" stroke-width="8" stroke-linejoin="round"/><path d="M76 76 H124 M100 76 V124" stroke="#1b1b1b" stroke-width="10"/>`;
  if(kind==="kmLK")s=sky+`<path d="M0 170 L200 150 L200 240 L0 240Z" fill="#7c9b5e"/><path d="M76 58 L124 58 L126 212 L74 212Z" fill="#f4f4f2" stroke="#888"/><text x="100" y="100" text-anchor="middle" font-size="30" font-weight="800" fill="#333" font-family="sans-serif">6</text><text x="100" y="118" text-anchor="middle" font-size="10" fill="#333" font-family="sans-serif">km</text><rect x="84" y="150" width="32" height="30" fill="#ddd" stroke="#999"/><rect x="88" y="158" width="24" height="14" fill="#f5c518" stroke="#333"/>`;
  if(kind==="pedBlue")s+=`<rect x="44" y="44" width="112" height="112" rx="6" fill="#d8f000"/><rect x="52" y="52" width="96" height="96" rx="4" fill="#1f4fa8"/><path d="M100 60 L142 134 L58 134Z" fill="#fff"/><circle cx="100" cy="84" r="6" fill="#1b1b1b"/><path d="M100 92 L96 112 L88 126 M97 106 L108 126 M98 98 L110 104" stroke="#1b1b1b" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  if(kind==="hexYellow")s+=`<path d="M64 60 L136 60 L156 98 L136 136 L64 136 L44 98Z" fill="#f5c518" stroke="#1b1b1b" stroke-width="4"/><text x="100" y="112" text-anchor="middle" font-size="40" font-weight="900" font-family="sans-serif" fill="#1b1b1b">${text||"3"}</text>`;
  if(kind==="stopText")s+=`<path d="M74 40 L126 40 L162 76 L162 128 L126 164 L74 164 L38 128 L38 76Z" fill="#d7262e" stroke="#fff" stroke-width="5"/><text x="100" y="110" text-anchor="middle" font-size="${text.length>5?20:30}" font-weight="900" font-family="sans-serif" fill="#fff">${text}</text>`;
  if(kind==="tile")s=sky+`<rect x="0" y="0" width="200" height="240" fill="#e8dcc6"/>`+`<rect x="30" y="70" width="140" height="80" fill="#fff" stroke="#2a4f9e" stroke-width="5"/><rect x="38" y="78" width="124" height="64" fill="none" stroke="#2a4f9e" stroke-width="1.5"/><text x="100" y="104" text-anchor="middle" font-size="18" font-weight="800" fill="#2a4f9e" font-family="serif">${text||"Rua"}</text><text x="100" y="130" text-anchor="middle" font-size="16" fill="#2a4f9e" font-family="serif">街</text>`;
  if(kind==="kmMY")s=sky+`<path d="M0 170 L200 150 L200 240 L0 240Z" fill="#7c9b5e"/><path d="M72 70 L128 70 L130 212 L70 212Z" fill="#f4f4f2" stroke="#888"/><path d="M84 78 L116 78 L116 96 L84 96Z" fill="#f5c518" stroke="#1b1b1b"/><text x="100" y="92" text-anchor="middle" font-size="12" font-weight="900" fill="#1b1b1b" font-family="sans-serif">1</text><rect x="74" y="104" width="52" height="16" fill="#1f4fa8"/><text x="100" y="116" text-anchor="middle" font-size="9" font-weight="800" fill="#fff" font-family="sans-serif">J.BAHRU</text><rect x="74" y="124" width="52" height="22" fill="#1f4fa8"/><text x="100" y="141" text-anchor="middle" font-size="16" font-weight="900" fill="#fff" font-family="sans-serif">250</text>`;
  if(kind==="chevronBY")s+=`<rect x="56" y="46" width="88" height="100" fill="#1b1b1b"/><path d="M82 58 L124 96 L82 134 L96 134 L138 96 L96 58Z" fill="#f5b800" transform="translate(-14 0)"/>`;
  if(kind==="chevronStackY")s+=`<rect x="76" y="30" width="48" height="120" fill="#f5c518" stroke="#555" stroke-width="1"/>${[0,1,2].map(i=>`<path d="M88 ${44+i*34} L112 ${58+i*34} L88 ${72+i*34} L88 ${64+i*34} L100 ${58+i*34} L88 ${52+i*34}Z" fill="#1b1b1b"/>`).join("")}`;
  if(kind==="mirror")s+=`<path d="M60 62 Q100 22 140 62 L136 70 Q100 36 64 70Z" fill="#f08a1c" stroke="#9a4d08"/><circle cx="100" cy="94" r="38" fill="#f08a1c"/><circle cx="100" cy="94" r="31" fill="#cfe0ea" stroke="#777"/><path d="M78 108 Q100 82 124 104" stroke="#8a9aa4" stroke-width="5" fill="none"/>`;
  if(kind==="kzStreet")s=sky+`<rect width="200" height="240" fill="#c9b9a0"/><path d="M0 0 H200 M0 40 H200 M0 80 H200 M0 120 H200 M0 160 H200 M0 200 H200" stroke="#ae9c82" stroke-width="2"/><rect x="22" y="82" width="156" height="72" rx="4" fill="#1f4fa8"/>${[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>`<path d="M${30+i*12.5} 90 q3 -5 6 0 q3 5 6 0 M${30+i*12.5} 146 q3 -5 6 0 q3 5 6 0" stroke="#fff" stroke-width="1.6" fill="none"/>`).join("")}<text x="72" y="124" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" font-family="sans-serif">${text||"КӨШЕСІ"}</text><circle cx="150" cy="118" r="17" fill="none" stroke="#fff" stroke-width="2.5"/><text x="150" y="126" text-anchor="middle" font-size="20" font-weight="800" fill="#fff" font-family="sans-serif">9</text>`;
  if(kind==="frDir")s+=`<rect x="74" y="34" width="52" height="24" rx="3" fill="#f5b800" stroke="#555"/><text x="100" y="52" text-anchor="middle" font-size="15" font-weight="800" fill="#1b1b1b" font-family="sans-serif">D 169</text><path d="M30 64 L160 64 L176 84 L160 104 L30 104Z" fill="#fff" stroke="#888"/><path d="M36 70 L156 70 L168 84 L156 98 L36 98Z" fill="none" stroke="#1b1b1b" stroke-width="2.5"/><text x="96" y="90" text-anchor="middle" font-size="15" font-weight="800" fill="#1b1b1b" font-family="sans-serif">MONTILLIERS</text>`;
  if(kind==="chevronBW")s+=`<rect x="36" y="70" width="128" height="44" fill="#1f4fa8" stroke="#ddd" stroke-width="2"/>${[0,1,2,3].map(i=>`<path d="M${46+i*28} 76 L${64+i*28} 92 L${46+i*28} 108 L${58+i*28} 108 L${76+i*28} 92 L${58+i*28} 76Z" fill="#fff"/>`).join("")}`;
  if(kind==="pedFR")s+=`<rect x="46" y="46" width="108" height="108" rx="6" fill="#fff"/><rect x="52" y="52" width="96" height="96" rx="4" fill="#1f6fd0"/><path d="M100 60 L142 136 L58 136Z" fill="#fff"/><circle cx="100" cy="82" r="5.5" fill="#1b1b1b"/><path d="M100 92 L96 108 L90 120 M97 104 L106 120 M98 96 L108 102" stroke="#1b1b1b" stroke-width="4.5" fill="none" stroke-linecap="round"/>${[0,1,2,3,4].map(i=>`<path d="M${70+i*13} 132 L${76+i*13} 124" stroke="#1b1b1b" stroke-width="5"/>`).join("")}`;
  if(kind==="kmFR")s=sky+`<path d="M0 170 L200 150 L200 240 L0 240Z" fill="#7c9b5e"/><path d="M74 96 Q74 66 100 66 Q126 66 126 96Z" fill="#f5b800" stroke="#888"/><rect x="74" y="96" width="52" height="112" fill="#f4f4f2" stroke="#888"/><text x="100" y="90" text-anchor="middle" font-size="13" font-weight="800" fill="#1b1b1b" font-family="sans-serif">D 940</text><text x="100" y="140" text-anchor="middle" font-size="22" font-weight="800" fill="#333" font-family="sans-serif">24</text>`;
  if(kind==="noPass")s+=`<path d="M40 62 L160 100 L40 138Z" fill="#f5c518" stroke="#1b1b1b" stroke-width="3"/><text x="52" y="88" font-size="13" font-weight="800" fill="#1b1b1b" font-family="sans-serif">NO</text><text x="52" y="104" font-size="13" font-weight="800" fill="#1b1b1b" font-family="sans-serif">PASSING</text><text x="52" y="120" font-size="13" font-weight="800" fill="#1b1b1b" font-family="sans-serif">ZONE</text>`;
  if(kind==="yield")s+=`<path d="M34 44 L166 44 L100 158Z" fill="#d7262e" stroke="#fff" stroke-width="3"/><path d="M58 58 L142 58 L100 130Z" fill="#fff"/><text x="100" y="82" text-anchor="middle" font-size="16" font-weight="900" fill="#d7262e" font-family="sans-serif">YIELD</text>`;
  if(kind==="oneWay")s+=`<rect x="30" y="74" width="140" height="44" fill="#1b1b1b" stroke="#fff" stroke-width="3"/><path d="M42 89 L136 89 L136 80 L160 96 L136 112 L136 103 L42 103Z" fill="#fff"/><text x="90" y="100" text-anchor="middle" font-size="12" font-weight="900" fill="#1b1b1b" font-family="sans-serif">ONE WAY</text>`;
  if(kind==="speedUS")s+=`<rect x="58" y="34" width="84" height="110" rx="6" fill="#fff" stroke="#1b1b1b" stroke-width="3"/><text x="100" y="62" text-anchor="middle" font-size="16" font-weight="800" fill="#1b1b1b" font-family="sans-serif">SPEED</text><text x="100" y="80" text-anchor="middle" font-size="16" font-weight="800" fill="#1b1b1b" font-family="sans-serif">LIMIT</text><text x="100" y="128" text-anchor="middle" font-size="42" font-weight="800" fill="#1b1b1b" font-family="sans-serif">${text||"55"}</text>`;
  if(kind==="junctionUS")s+=`<rect x="34" y="66" width="132" height="62" rx="6" fill="#f5c518" stroke="#1b1b1b" stroke-width="3"/><path d="M48 97 L76 76 L76 89 L124 89 L124 76 L152 97 L124 118 L124 105 L76 105 L76 118Z" fill="#1b1b1b"/>`;
  if(kind==="kmBR")s+=`<rect x="70" y="50" width="60" height="80" rx="4" fill="#1f4fa8" stroke="#fff" stroke-width="2"/><text x="100" y="70" text-anchor="middle" font-size="14" font-weight="800" fill="#fff" font-family="sans-serif">BR-135</text><path d="M74 76 H126" stroke="#fff" stroke-width="1.5"/><text x="100" y="98" text-anchor="middle" font-size="15" font-weight="700" fill="#fff" font-family="sans-serif">km</text><text x="100" y="122" text-anchor="middle" font-size="20" font-weight="800" fill="#fff" font-family="sans-serif">277</text>`;
  if(kind==="kmES")s+=`<rect x="64" y="40" width="72" height="96" rx="8" fill="#1f8a4c"/><rect x="72" y="66" width="56" height="62" fill="#fff"/><text x="100" y="60" text-anchor="middle" font-size="14" font-weight="800" fill="#fff" font-family="sans-serif">EX-343</text><text x="100" y="106" text-anchor="middle" font-size="30" font-weight="800" fill="#1b1b1b" font-family="sans-serif">14</text><rect x="78" y="112" width="44" height="10" fill="#f0a020"/>`;
  if(kind==="cotoES")s+=`<rect x="64" y="60" width="72" height="56" fill="#fff" stroke="#999"/><path d="M64 60 L136 60 L136 116Z" fill="#1b1b1b"/>`;
  if(kind==="pedES")s+=`<rect x="46" y="46" width="108" height="108" rx="4" fill="#1f6fd0"/><path d="M100 58 L144 138 L56 138Z" fill="#fff"/><circle cx="100" cy="80" r="5.5" fill="#1b1b1b"/><path d="M100 88 L96 106 L90 118 M97 102 L106 118 M98 94 L108 100" stroke="#1b1b1b" stroke-width="4.5" fill="none" stroke-linecap="round"/>${[0,1,2,3,4,5,6,7].map(i=>`<path d="M${68+i*9} 134 L${73+i*9} 124" stroke="#1b1b1b" stroke-width="3.5"/>`).join("")}`;
  if(kind==="chevronKW")s+=`<rect x="32" y="70" width="136" height="44" fill="#1b1b1b" stroke="#ddd" stroke-width="2"/>${[0,1,2,3].map(i=>`<path d="M${64+i*28} 76 L${46+i*28} 92 L${64+i*28} 108 L${76+i*28} 108 L${58+i*28} 92 L${76+i*28} 76Z" fill="#fff"/>`).join("")}`;
  if(kind==="giveway")s+=`<path d="M34 44 L166 44 L100 158Z" fill="#d7262e" stroke="#fff" stroke-width="3"/><path d="M56 57 L144 57 L100 133Z" fill="#fff"/><text x="100" y="80" text-anchor="middle" font-size="17" font-weight="900" fill="#1b1b1b" font-family="sans-serif">GIVE</text><text x="100" y="98" text-anchor="middle" font-size="13" font-weight="900" fill="#1b1b1b" font-family="sans-serif">WAY</text>`;
  if(kind==="belisha")s=sky+`<rect y="200" width="200" height="40" fill="#b9b2a6"/>${[0,1,2,3,4,5,6,7].map(i=>`<rect x="95" y="${80+i*16}" width="10" height="16" fill="${i%2?"#f4f4f2":"#1b1b1b"}"/>`).join("")}<circle cx="100" cy="64" r="18" fill="#f5b800" stroke="#b07c00"/><circle cx="94" cy="58" r="5" fill="#fff" opacity=".5"/>`;
  if(kind==="streetGB")s=sky+`<rect y="150" width="200" height="90" fill="#b0503a"/><path d="M0 170 H200 M0 190 H200 M0 210 H200 M0 230 H200" stroke="#8e3f2d"/><rect x="40" y="140" width="5" height="70" fill="#9ea3a8"/><rect x="155" y="140" width="5" height="70" fill="#9ea3a8"/><rect x="24" y="112" width="152" height="32" fill="#fff" stroke="#1b1b1b" stroke-width="2"/><text x="88" y="134" text-anchor="middle" font-size="12" font-weight="800" fill="#1b1b1b" font-family="sans-serif">WILKINSON CLOSE</text><rect x="152" y="117" width="20" height="22" fill="#fff" stroke="#d7262e" stroke-width="1.5"/><path d="M162 137 V124 M156 122 H168" stroke="#d7262e" stroke-width="4"/>`;
  if(kind==="townDE")s+=`<rect x="30" y="54" width="140" height="80" rx="6" fill="#d8d8d4" stroke="#888"/><rect x="36" y="60" width="128" height="68" rx="3" fill="#f5b800" stroke="#1b1b1b" stroke-width="2"/><text x="100" y="92" text-anchor="middle" font-size="22" font-weight="800" fill="#1b1b1b" font-family="sans-serif">Clauen</text><text x="100" y="110" text-anchor="middle" font-size="10" fill="#1b1b1b" font-family="sans-serif">Gemeinde Hohenhameln</text><text x="100" y="122" text-anchor="middle" font-size="10" fill="#1b1b1b" font-family="sans-serif">Landkreis Peine</text>`;
  if(kind==="kmDE")s+=`<rect x="62" y="70" width="76" height="44" rx="4" fill="#1f4fa8" stroke="#fff" stroke-width="3"/><text x="100" y="102" text-anchor="middle" font-size="24" font-weight="800" fill="#fff" font-family="sans-serif">454,0</text>`;
  if(kind==="einbahn")s+=`<rect x="26" y="70" width="148" height="44" rx="5" fill="#1f4fa8" stroke="#fff" stroke-width="3"/><path d="M36 85 L140 85 L140 76 L164 92 L140 108 L140 99 L36 99Z" fill="#fff"/><text x="86" y="96" text-anchor="middle" font-size="12" font-weight="800" fill="#1f4fa8" font-family="sans-serif">Einbahnstraße</text>`;
  if(kind==="busH")s+=`<circle cx="100" cy="90" r="42" fill="#1f8a4c"/><circle cx="100" cy="90" r="33" fill="#f5c518"/><text x="100" y="106" text-anchor="middle" font-size="44" font-weight="900" fill="#1f8a4c" font-family="sans-serif">H</text>`;
  if(kind==="speedCA")s+=`<rect x="54" y="42" width="92" height="100" rx="6" fill="#fff" stroke="#1b1b1b" stroke-width="3"/><text x="100" y="66" text-anchor="middle" font-size="15" font-weight="800" fill="#1b1b1b" font-family="sans-serif">MAXIMUM</text><text x="100" y="124" text-anchor="middle" font-size="46" font-weight="800" fill="#1b1b1b" font-family="sans-serif">${text||"70"}</text>`;
  if(kind==="junctionCA")s+=`<path d="M100 34 L162 96 L100 158 L38 96Z" fill="#f5c518" stroke="#1b1b1b" stroke-width="2"/>${(()=>{let o="";for(let i=0;i<5;i++)for(let j=0;j<5;j++){if(i>0&&i<4&&j>0&&j<4)continue;if((i+j)%2)continue;const x=100+(i-j)*12.4,y=46+(i+j)*12.4;o+=`<path d="M${x} ${y-6} L${x+6} ${y} L${x} ${y+6} L${x-6} ${y}Z" fill="#1b1b1b"/>`}return o})()}<path d="M72 96 L86 84 L86 91 L114 91 L114 84 L128 96 L114 108 L114 101 L86 101 L86 108Z" fill="#1b1b1b"/>`;
  if(kind==="ontDiamond")s=sky+`<rect y="200" width="200" height="40" fill="#8fa07a"/><rect x="96" y="70" width="8" height="140" fill="#9ea3a8"/><path d="M100 34 L124 58 L100 82 L76 58Z" fill="#fff" stroke="#888"/><path d="M100 34 L124 58 L76 58Z" fill="#1f8a4c"/><rect x="86" y="96" width="28" height="84" fill="#f5b800"/>${[0,1,2,3,4,5,6].map(i=>`<path d="M86 ${106+i*12} L114 ${94+i*12}" stroke="#1b1b1b" stroke-width="5"/>`).join("")}<rect x="86" y="96" width="28" height="84" fill="none" stroke="#555"/>`;
  if(kind==="dirAU")s+=`<path d="M48 70 L156 70 L172 92 L156 114 L48 114 L32 92Z" fill="#1f7a46" stroke="#fff" stroke-width="3"/><rect x="50" y="80" width="30" height="24" rx="2" fill="#f5c518"/><text x="65" y="98" text-anchor="middle" font-size="15" font-weight="900" fill="#1b1b1b" font-family="sans-serif">A2</text><text x="122" y="99" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" font-family="sans-serif">Brisbane</text>`;
  if(kind==="speedAU")s+=`<rect x="48" y="36" width="104" height="124" rx="6" fill="#fff" stroke="#bbb" stroke-width="2"/><circle cx="100" cy="98" r="44" fill="#fff" stroke="#d7262e" stroke-width="10"/><text x="100" y="114" text-anchor="middle" font-size="40" font-weight="800" fill="#1b1b1b" font-family="sans-serif">${text||"50"}</text>`;
  if(kind==="kmIT")s+=`<rect x="74" y="56" width="52" height="66" rx="3" fill="#fff" stroke="#1b1b1b" stroke-width="2"/><text x="100" y="82" text-anchor="middle" font-size="18" font-weight="700" fill="#1b1b1b" font-family="serif">VIII</text><path d="M84 90 H116" stroke="#1b1b1b" stroke-width="2"/><text x="100" y="114" text-anchor="middle" font-size="20" font-weight="700" fill="#1b1b1b" font-family="sans-serif">5</text>`;
  if(kind==="dirIT")s+=`<path d="M26 60 L150 60 L176 84 L150 108 L26 108Z" fill="#1f4fa8" stroke="#fff" stroke-width="3"/><text x="88" y="92" text-anchor="middle" font-size="19" font-weight="800" fill="#fff" font-family="sans-serif">CASTENASO</text><rect x="74" y="116" width="52" height="24" rx="3" fill="#1f4fa8" stroke="#fff" stroke-width="2"/><text x="100" y="134" text-anchor="middle" font-size="15" font-weight="800" fill="#fff" font-family="sans-serif">SP 28</text>`;
  if(kind==="kmPT")s+=`<rect x="56" y="74" width="88" height="40" rx="3" fill="#fff" stroke="#888"/><path d="M56 74 L92 74 L76 114 L56 114Z" fill="#1f6fd0"/><text x="118" y="101" text-anchor="middle" font-size="17" font-weight="800" fill="#1b1b1b" font-family="sans-serif">20.4</text>`;
  if(kind==="cotoPT")s+=`<path d="M100 46 L148 94 L100 142 L52 94Z" fill="#d7262e"/><circle cx="100" cy="94" r="22" fill="#fff"/>`;
  if(kind==="stonePT")s=sky+`<path d="M0 170 L200 150 L200 240 L0 240Z" fill="#a89a6e"/><path d="M70 100 Q70 72 100 72 Q130 72 130 100 L130 200 L70 200Z" fill="#f2f2ee" stroke="#888"/><rect x="70" y="122" width="60" height="30" fill="#1b1b1b"/><text x="100" y="143" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" font-family="sans-serif">R254</text><text x="100" y="178" text-anchor="middle" font-size="18" font-weight="800" fill="#1b1b1b" font-family="sans-serif">69</text><rect x="64" y="200" width="72" height="12" fill="#555"/>`;
  if(kind==="dirIE")s+=`<rect x="34" y="56" width="134" height="64" rx="3" fill="#1f7a46" stroke="#fff" stroke-width="3"/><path d="M168 56 L184 88 L168 120Z" fill="#1f7a46" stroke="#fff" stroke-width="3"/><text x="46" y="80" font-size="14" font-style="italic" fill="#fff" font-family="sans-serif">Baile Átha Í</text><text x="46" y="106" font-size="18" font-weight="800" fill="#fff" font-family="sans-serif">ATHY</text><text x="150" y="106" text-anchor="end" font-size="14" font-weight="800" fill="#f5c518" font-family="sans-serif">N78</text>`;
  if(kind==="givewayR")s+=`<path d="M34 44 L166 44 L100 158Z" fill="#d7262e" stroke="#fff" stroke-width="3"/><path d="M56 57 L144 57 L100 133Z" fill="#fff"/><text x="100" y="80" text-anchor="middle" font-size="17" font-weight="900" fill="#d7262e" font-family="sans-serif">GIVE</text><text x="100" y="98" text-anchor="middle" font-size="13" font-weight="900" fill="#d7262e" font-family="sans-serif">WAY</text>`;
  if(kind==="chevronNZ")s+=`<rect x="24" y="72" width="152" height="40" fill="#f5c518" stroke="#1b1b1b" stroke-width="3"/>${[0,1,2,3].map(i=>`<path d="M${52+i*20} 78 L${36+i*20} 92 L${52+i*20} 106 L${60+i*20} 106 L${44+i*20} 92 L${60+i*20} 78Z" fill="#1b1b1b"/>`).join("")}<text x="150" y="101" text-anchor="middle" font-size="22" font-weight="900" fill="#1b1b1b" font-family="sans-serif">25</text>`;
  if(kind==="streetNZ")s=sky+`<rect y="170" width="200" height="70" fill="#8fa07a"/><rect x="146" y="90" width="12" height="120" fill="#f4f4f2" stroke="#999"/><rect x="24" y="96" width="124" height="28" fill="#1f4fa8"/><text x="86" y="116" text-anchor="middle" font-size="15" font-weight="800" fill="#fff" font-family="sans-serif">Whenuku Rd</text>`;
  if(kind==="dirNZ")s+=`<path d="M48 70 L160 70 L176 92 L160 114 L48 114 L32 92Z" fill="#1f7a46" stroke="#fff" stroke-width="3"/><text x="82" y="99" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" font-family="sans-serif">Taupo</text><path d="M118 78 L138 78 L138 96 Q128 108 128 108 Q118 96 118 96Z" fill="#c8102e" stroke="#fff" stroke-width="1.5"/><text x="128" y="96" text-anchor="middle" font-size="12" font-weight="900" fill="#fff" font-family="sans-serif">1</text>`;
  if(kind==="kmMX")s+=`<rect x="84" y="40" width="32" height="96" rx="3" fill="#fff" stroke="#1b1b1b" stroke-width="2.5"/><text x="100" y="58" text-anchor="middle" font-size="11" font-weight="700" fill="#1b1b1b" font-family="sans-serif">km</text><text x="100" y="82" text-anchor="middle" font-size="20" font-weight="800" fill="#1b1b1b" font-family="sans-serif">3</text><text x="100" y="104" text-anchor="middle" font-size="20" font-weight="800" fill="#1b1b1b" font-family="sans-serif">7</text><text x="100" y="126" text-anchor="middle" font-size="20" font-weight="800" fill="#1b1b1b" font-family="sans-serif">8</text>`;
  if(kind==="dirMX")s+=`<rect x="24" y="60" width="152" height="64" rx="4" fill="#1f7a46" stroke="#fff" stroke-width="3"/><path d="M34 70 L62 70 L62 98 Q48 112 48 112 Q34 98 34 98Z" fill="#fff"/><text x="48" y="80" text-anchor="middle" font-size="6" font-weight="800" fill="#1b1b1b" font-family="sans-serif">MEXICO</text><text x="48" y="98" text-anchor="middle" font-size="14" font-weight="900" fill="#1b1b1b" font-family="sans-serif">57</text><path d="M84 92 L96 80 L96 87 L106 87 L106 97 L96 97 L96 104Z" fill="#fff"/><text x="142" y="100" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" font-family="sans-serif">SJ RIO</text>`;
  if(kind==="dirNO")s+=`<path d="M24 46 L156 46 L176 64 L156 82 L24 82Z" fill="#f7b500" stroke="#1b1b1b" stroke-width="3"/><rect x="30" y="54" width="30" height="20" fill="#1f7a46" stroke="#fff" stroke-width="1.5"/><text x="45" y="69" text-anchor="middle" font-size="13" font-weight="800" fill="#fff" font-family="sans-serif">E10</text><text x="108" y="70" text-anchor="middle" font-size="16" font-weight="800" fill="#1b1b1b" font-family="sans-serif">Harstad</text><path d="M176 90 L44 90 L24 108 L44 126 L176 126Z" fill="#f7b500" stroke="#1b1b1b" stroke-width="3"/><text x="94" y="114" text-anchor="middle" font-size="16" font-weight="800" fill="#1b1b1b" font-family="sans-serif">Gjøvik</text><rect x="140" y="98" width="26" height="20" fill="#fff" stroke="#1b1b1b" stroke-width="1.5" stroke-dasharray="4 2"/><text x="153" y="113" text-anchor="middle" font-size="13" font-weight="800" fill="#1b1b1b" font-family="sans-serif">33</text>`;
  if(kind==="mNO")s+=`<rect x="52" y="40" width="96" height="100" rx="5" fill="#1f5fbf" stroke="#fff" stroke-width="4"/><path d="M70 122 L70 56 L85 56 L100 98 L115 56 L130 56 L130 122 L118 122 L118 78 L104 120 L96 120 L82 78 L82 122Z" fill="#fff"/>`;
  if(kind==="busNO")s+=`<rect x="46" y="62" width="108" height="66" rx="5" fill="#1f5fbf" stroke="#fff" stroke-width="4"/><rect x="60" y="78" width="80" height="30" rx="5" fill="#fff"/><rect x="65" y="83" width="13" height="11" fill="#1f5fbf"/><rect x="84" y="83" width="13" height="11" fill="#1f5fbf"/><rect x="103" y="83" width="13" height="11" fill="#1f5fbf"/><rect x="122" y="83" width="13" height="11" fill="#1f5fbf"/><circle cx="76" cy="108" r="7" fill="#fff" stroke="#1f5fbf" stroke-width="2"/><circle cx="124" cy="108" r="7" fill="#fff" stroke="#1f5fbf" stroke-width="2"/>`;
  if(kind==="soneNO")s+=`<rect x="56" y="28" width="88" height="122" rx="6" fill="#fff" stroke="#1b1b1b" stroke-width="2"/><text x="100" y="58" text-anchor="middle" font-size="24" font-weight="800" fill="#1b1b1b" font-family="sans-serif">Sone</text><circle cx="100" cy="104" r="34" fill="#fff" stroke="#d7262e" stroke-width="8"/><text x="100" y="117" text-anchor="middle" font-size="34" font-weight="800" fill="#1b1b1b" font-family="sans-serif">30</text>`;
  if(kind==="pedNO")s+=`<rect x="46" y="46" width="108" height="108" rx="6" fill="#1f5fbf" stroke="#fff" stroke-width="3"/><path d="M100 58 L146 138 L54 138Z" fill="#fff"/><circle cx="100" cy="80" r="6" fill="#1b1b1b"/><path d="M100 87 L98 108 L88 124 M98 108 L110 124 M99 93 L88 106 M99 93 L112 104" stroke="#1b1b1b" stroke-width="5" fill="none"/><path d="M68 136 L75 125 L83 125 L76 136Z" fill="#1b1b1b"/><path d="M85 136 L92 125 L100 125 L93 136Z" fill="#1b1b1b"/><path d="M102 136 L109 125 L117 125 L110 136Z" fill="#1b1b1b"/><path d="M119 136 L126 125 L134 125 L127 136Z" fill="#1b1b1b"/>`;
  if(kind==="kmNO")s+=`<rect x="70" y="56" width="60" height="62" rx="3" fill="#fff" stroke="#888"/><text x="100" y="76" text-anchor="middle" font-size="12" font-weight="800" fill="#1b1b1b" font-family="sans-serif">R616-03</text><text x="84" y="104" text-anchor="middle" font-size="11" font-weight="800" fill="#1b1b1b" font-family="sans-serif">KM</text><text x="108" y="108" text-anchor="middle" font-size="28" font-weight="800" fill="#1b1b1b" font-family="sans-serif">4</text><text x="122" y="108" text-anchor="middle" font-size="14" font-weight="800" fill="#1b1b1b" font-family="sans-serif">5</text>`;
  if(kind==="warnYellow")s+=`<path d="M100 36 L162 140 L38 140Z" fill="#f5c518" stroke="#d7262e" stroke-width="8" stroke-linejoin="round"/><path d="M100 64 L100 120 M84 88 L116 88" stroke="#1b1b1b" stroke-width="9"/>`;
  if(kind==="plain")s+=`<rect x="56" y="70" width="88" height="50" rx="4" fill="#fff" stroke="#888"/><path d="M70 85 H130 M70 100 H120" stroke="#888" stroke-width="5"/>`;
  return `<svg class="fsvg" viewBox="0 0 200 240">${s}</svg>`;
}
// 電柱（いろいろな形）
function pole2SVG({kind,c1="#b9b6ae",c2=null}={}){
  let s=sky+`<rect y="205" width="200" height="35" fill="#8fa07a"/><path d="M0 44 Q100 54 200 44 M0 60 Q100 70 200 60" stroke="#2b2b2b" stroke-width="1.3" fill="none"/>`;
  const cid="pc"+Math.random().toString(36).slice(2,7);
  if(kind==="lattice")return `<svg class="fsvg" viewBox="0 0 200 240">${sky}<rect y="205" width="200" height="35" fill="#8fa07a"/><path d="M70 212 L92 20 L108 20 L130 212" stroke="#8a8f94" stroke-width="4" fill="none"/>${[0,1,2,3,4,5,6,7].map(i=>{const y=40+i*22,w=(y-20)/192*22;return `<path d="M${92-w} ${y} L${108+w} ${y+22} M${108+w} ${y} L${92-w} ${y+22}" stroke="#8a8f94" stroke-width="2"/>`}).join("")}<path d="M50 40 L150 40 M60 62 L140 62" stroke="#8a8f94" stroke-width="4"/></svg>`;
  const body=kind==="woodcap"||kind==="wood"||kind==="woodblue"||kind==="woodsteps"||kind==="woodwhite"?"M93 18 L107 18 L109 212 L91 212Z":kind==="square"||kind==="sqhole"||kind==="trident"||kind==="ladder"||kind==="brladder"||kind==="ladderPT"||kind==="nzpole"||kind==="octagon"?"M91 18 L109 18 L109 212 L91 212Z":kind==="angular"?"M90 18 L110 18 L112 212 L88 212Z":"M92 18 L108 18 L111 212 L89 212Z";
  s+=`<defs><clipPath id="${cid}"><path d="${body}"/></clipPath></defs><path d="${body}" fill="${c1}" stroke="#4a4844"/>`;
  s+=`<g clip-path="url(#${cid})">`;
  if(kind==="diag")for(let i=-2;i<24;i++)s+=`<path d="M80 ${i*12} L120 ${i*12-22}" stroke="${c2}" stroke-width="5"/>`;
  if(kind==="diagband"){s+=`<rect x="80" y="140" width="40" height="50" fill="#1b1b1b"/>`;for(let i=0;i<8;i++)s+=`<path d="M80 ${150+i*8} L120 ${136+i*8}" stroke="${c2}" stroke-width="4.5"/>`}
  if(kind==="redwhite")for(let i=0;i<4;i++)s+=`<rect x="80" y="${132+i*20}" width="40" height="10" fill="${c2}"/>`;
  if(kind==="idflag"){s+=`<rect x="80" y="0" width="40" height="240" fill="#2a2a2a"/><rect x="80" y="140" width="40" height="14" fill="#d7262e"/><rect x="80" y="154" width="40" height="14" fill="#f4f4f2"/>`}
  if(kind==="hole"||kind==="sqhole")for(let i=0;i<7;i++)s+=`<rect x="96" y="${70+i*20}" width="8" height="12" rx="3" fill="#bcd8f0" stroke="#666" stroke-width=".6"/>`;
  if(kind==="ladder")for(let i=0;i<18;i++)s+=`<rect x="96" y="${30+i*10}" width="8" height="5" fill="#8d8a83"/>`;
  if(kind==="diagbase"){s+=`<rect x="80" y="120" width="40" height="100" fill="#1b1b1b"/>`;for(let i=0;i<14;i++)s+=`<path d="M80 ${128+i*8} L120 ${114+i*8}" stroke="${c2}" stroke-width="4.5"/>`}
  if(kind==="twplaque")s+=`<rect x="92" y="110" width="16" height="34" rx="2" fill="#1f4fa8"/><path d="M95 118 H105 M95 126 H105 M95 134 H105" stroke="#fff" stroke-width="2"/>`;
  if(kind==="woodblue"){for(let i=0;i<9;i++)s+=`<path d="M${94+i%3*4} 18 L${95+i%3*4} 212" stroke="#6b4a2c" stroke-width=".8" opacity=".5"/>`;s+=`<rect x="96" y="150" width="9" height="6" fill="#1f6fd0"/>`}
  if(kind==="wood"){for(let i=0;i<3;i++)s+=`<path d="M${95+i*4} 18 L${96+i*4} 212" stroke="#6b4a2c" stroke-width=".8" opacity=".5"/>`}
  if(kind==="brladder"){s+=`<rect x="80" y="170" width="40" height="50" fill="#f4f4f2"/>`;for(let i=0;i<5;i++)s+=`<rect x="96" y="${110+i*14}" width="8" height="10" fill="#8d8a83"/>`;for(let i=0;i<3;i++)s+=`<circle cx="100" cy="${54+i*14}" r="2.5" fill="#bcd8f0" stroke="#666" stroke-width=".5"/>`}
  if(kind==="woodsteps"){for(let i=0;i<3;i++)s+=`<path d="M${95+i*4} 18 L${96+i*4} 212" stroke="#6b4a2c" stroke-width=".8" opacity=".5"/>`}
  if(kind==="woodwhite"){for(let i=0;i<3;i++)s+=`<path d="M${95+i*4} 18 L${96+i*4} 212" stroke="#6b4a2c" stroke-width=".8" opacity=".5"/>`;s+=`<rect x="95" y="140" width="11" height="16" fill="#f4f4f2" stroke="#999" stroke-width=".5"/>`}
  if(kind==="ladderPT")for(let i=0;i<9;i++){s+=`<rect x="96" y="${30+i*20}" width="8" height="12" fill="#8d8a83"/><circle cx="100" cy="${36+i*20}" r="1.8" fill="#bcd8f0"/>`}
  if(kind==="nzpole"){s+=`<rect x="98" y="24" width="4" height="170" fill="#8d8a83"/><rect x="88" y="140" width="24" height="30" fill="#c9ccce" stroke="#888"/>`}
  if(kind==="octagon")s+=`<path d="M95 18 L95 212 M105 18 L105 212" stroke="#8d8a83" stroke-width="1.2"/><text x="100" y="150" text-anchor="middle" font-size="7" fill="#777" font-family="sans-serif" transform="rotate(-90 100 150)">CFE 1234</text>`;
  if(kind==="square")s+=`<path d="M100 18 L100 212" stroke="#8d8a83" stroke-width="1.5"/>`;
  s+=`</g>`;
  if(kind==="wood")s+=`<rect x="110" y="70" width="18" height="36" rx="5" fill="#9aa1a6" stroke="#55595c"/><rect x="113" y="66" width="12" height="5" fill="#777"/>`;
  if(kind==="woodsteps")for(let i=0;i<6;i++){const y=80+i*20,l=i%2?1:-1;s+=`<path d="M${100+l*8} ${y} L${100+l*20} ${y}" stroke="#5c5f63" stroke-width="2.4"/>`}
  if(kind==="trident")s+=`<path d="M70 24 L70 44 L130 44 L130 24 M100 10 L100 44" stroke="#5c5f63" stroke-width="5" fill="none"/>`;
  else if(kind==="woodcap")s+=`<path d="M96 30 L97 212 M103 30 L104 212" stroke="#6b4a2c" stroke-width=".8" opacity=".5"/><rect x="90" y="13" width="20" height="8" rx="2" fill="#2a2a2a"/><path d="M93 44 L84 44 M93 60 L84 60" stroke="#5c5f63" stroke-width="3"/><circle cx="84" cy="44" r="3.5" fill="#e9e9e2" stroke="#777"/><circle cx="84" cy="60" r="3.5" fill="#e9e9e2" stroke="#777"/><path d="M107 52 L150 26" stroke="#9aa1a6" stroke-width="5" fill="none"/><path d="M144 24 L174 12 L180 22 L152 36Z" fill="#c9ccce" stroke="#55595c"/><circle cx="106" cy="52" r="6" fill="#8d9196" stroke="#3a3d40" stroke-width="1.5"/>`;
  else s+=`<rect x="64" y="40" width="72" height="6" fill="#5c5f63"/>`;
  return `<svg class="fsvg" viewBox="0 0 200 240">${s}</svg>`;
}
window.FEAT_DRAW={poleSVG,railSVG,stopJP,bollardSVG,curbSVG,lineSVG,signSVG,pole2SVG};

// ---- 日本 ----
F("pole","jp",{svg:poleSVG({band:["#f3c400","#1b1b1b"]}),ok:1,expl:"丸いコンクリートの電柱に、ねじのような足場の金具。下の方に短い黄色と黒の縦じまの反射板（地面までは届かない）。日本の電柱の特徴。"});
F("bollard","jp",{svg:bollardSVG({shape:"thin",refl:"#f39a1e"}),ok:1,expl:"細い白い柱の上に、丸い反射板。日本のボラードの特徴（市や県の名前が書かれていることも）。"});
F("sign","jp",{svg:(()=>{let s=window.FEAT_DRAW.signSVG({kind:"plain"});return s.replace(/<rect x="56" y="70"[^>]*\/><path d="M70 85 H130 M70 100 H120"[^>]*\/>/,'<path d="M100 40 L146 64 L146 116 L100 140 L54 116 L54 64Z" fill="#1f4fa8" stroke="#fff" stroke-width="5"/><text x="100" y="86" text-anchor="middle" font-size="12" font-weight="700" fill="#fff" font-family="sans-serif">県道</text><text x="100" y="122" text-anchor="middle" font-size="36" font-weight="900" fill="#fff" font-family="sans-serif">69</text>')})(),ok:1,expl:"青い六角形に番号の県道の標識（下に県名が書かれることも）。日本の特徴。"});
F("road","jp",{svg:railSVG({}),ok:1,expl:"白いガードレールは日本の特徴。"});
F("sign","jp",{svg:stopJP(),ok:1,expl:"「止まれ」は赤い逆三角形。多くの国は赤い八角形なので、日本だとすぐ分かる。"});

// ---- ジョージア ----
F("bollard","ge",{svg:bollardSVG({refl:"#d7262e"}),expl:"白い本体に赤い反射板。ジョージアのボラード。"});
F("road","ge",{svg:curbSVG({}),set:["ge","ru"],ok:1,expl:"道路わきの縁石が白と黒。ジョージアや、ロシア（バス停や橋）でよく見られる。"});
// ---- ネパール ----
F("bollard","np",{svg:bollardSVG({body:"#f4f4f2",top:"#1b1b1b",refl:"#f4f4f2"}),set:["np","in"],expl:"白と黒のボラード。ネパールやインドで見られる。"});
F("road","np",{svg:lineSVG({center:null,edge:"#f2c200"}),expl:"道路のはしの黄色い線。ネパールでよく見られる。"});
// ---- 日本編（都道府県）用に保存だけしておく情報（今は表示しない） ----
window.REGION_NOTES=window.REGION_NOTES||{};
window.REGION_NOTES.jp=[
 "電柱の表示（電力会社ごと）：東北電力＝灰色の枠に白い縦じま（東北6県・新潟）／北陸＝富山・石川・福井北部・敦賀／中部＝愛知・岐阜・三重・長野・富士川より西の静岡／関西＝三重を除く近畿・福井西部／中国＝鳥取・島根・岡山・広島・山口／四国＝4県／九州＝沖縄を除く7県",
 "電柱の上の金具：北海道電力＝電線の揺れ止め・雪対策／北陸＝穴2つのトンネル型（中部は4つ）／東京電力＝「並」から点を取った形／中部＝細いA字型／関西＝120度に曲がった腕／中国＝細い支えが4本／四国＝90度、下側に番号が多い",
 "支線ガード：細い黄黒のらせん＝北海道・東北・新潟・北陸・四国の一部／黒黄のブロック＝静岡・愛知・三重・長野・岐阜／黄一色で下が太い＝関東・関西の一部・静岡・埼玉／上下にしま＝関西・四国・三重・石川・富山／変わった形＝中国地方／上が細く下が太い＝九州・沖縄",
 "標識の柱のシール：北海道＝白っぽいシール／山形＝青・黒・黄の細いシール／茨城＝黄色テープ3本／栃木＝とても小さい点検シール／群馬＝標識の裏に大きな四角いシール／埼玉＝裏に細長いしまシール／東京＝管理番号シールと丸い色シール／岐阜＝黄テープと花のシール／静岡＝小さな黄色い点検シールがたくさん／鳥取＝黄色いシール（県名入りも）／島根＝いろいろな色の細い巻きシール／岡山＝管理番号入りの黄色シール／山口＝黄と青のシール／徳島＝幅の広い長い黄色シール（白く色あせる）／熊本＝赤いテープ",
 "路面表示：横断歩道予告のひし形は長野・山梨・静岡・奈良・香川・佐賀で形が違う／「止まれ」が独自デザイン＝岐阜・愛知・滋賀・長崎・熊本・大分・宮崎・鹿児島",
 "擁壁：全国では四角いブロックの谷積み／石川＝「＝」模様／福井・石川＝内側の角がない中空型／宮城・長崎など＝中央に小さなくぼみ／京都・滋賀＝縦長のひし形／奈良・三重＝太い縁のひし形／京都・奈良・大阪＝つぶれた六角形／佐賀・宮崎＝正六角形／香川・愛媛・山口＝三角に近い外形に小さな五角形／長崎・福岡＝溝のある四角いブロック",
 "農業：茶畑＝鹿児島・静岡・三重で8割以上／りんご＝青森・長野で約8割（白い反射シート）／みかん＝和歌山・静岡・愛媛・熊本の海に面した段々畑／サトウキビ＝鹿児島・沖縄／大きな四角い畑＝北海道／ため池＝瀬戸内海周辺／田んぼは中部より南西では少なめ／カラマツ林＝北海道・長野で約3分の2",
 "そのほか：電話の市外局番で地域が分かる／石州瓦（赤っぽい屋根）＝東広島・山陰／シラス台地（白っぽい崖）＝鹿児島・宮崎／屋根の平らな電話ボックス＝北海道・東北／JR6社はそれぞれロゴと駅名標の色が違う",
];
window.REGION_NOTES.ge=[
 "北部：コーカサス山脈の険しい山。高い山の上に積乱雲。山の近くは雨が多く緑が濃い。南部はなだらかな丘",
 "北部ではアスファルトではなくコンクリートの道路があり、ひび割れが多い",
 "山あいの谷に石造りの教会や修道院",
 "ウシュグリ：塔のような建物／バトゥミ：大きなカジノやリゾートホテル／チアトゥラ：崖に囲まれた町とロープウェイ／ステパンツミンダ（軍用道路）：アルメニアとロシアを行き来する大型トラックが多い",
];
window.REGION_NOTES.np=[
 "看板に郡（District）の名前が出ることがある（町の名前に略されることも多い）。例：カイラリ、ジャパ",
 "北の国境ぞいにヒマラヤ、南の国境ぞいに平野（タライ）",
 "ビンロウのような背の高いヤシは、主に東の端の平野（経験則）",
 "茶畑は主に東部（ダランより東）。コーヒーは中部に多いとされる",
 "ナムチェ・バザール：登山の拠点。登山用品の店、標高を示す看板、トレッキングの荷物を背負った人",
];
})();
