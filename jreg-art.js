// 日本（8地方）の問題の絵。番号は jpreg.js の問題の順番（0から）
// 写真を用意したら img/jreg/ に入れて、下の JREG_PHOTO に「番号:"ファイル名"」を書くと、絵の代わりに写真が出る
(function(){
window.JREG_PHOTO={
  // 例： 4:"img/jreg/04.jpg",
};
const SKY='<defs><linearGradient id="jsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bcd8f0"/><stop offset="1" stop-color="#e8f1f8"/></linearGradient></defs><rect width="200" height="240" fill="url(#jsky)"/>';
const svg=b=>`<svg class="fsvg" viewBox="0 0 200 240">${b}</svg>`;
const G=(c="#8fa07a",y=205)=>`<rect y="${y}" width="200" height="${240-y}" fill="${c}"/>`;
const WIRE='<path d="M0 44 Q100 54 200 44 M0 60 Q100 70 200 60" stroke="#2b2b2b" stroke-width="1.3" fill="none"/>';
// コンクリートの丸い電柱
const POLE=(x=100)=>`<defs><linearGradient id="jpg" x1="0" x2="1"><stop offset="0" stop-color="#7f7c75"/><stop offset=".35" stop-color="#c2bfb7"/><stop offset="1" stop-color="#6f6c66"/></linearGradient></defs><path d="M${x-8} 18 L${x+8} 18 L${x+11} 212 L${x-11} 212Z" fill="url(#jpg)" stroke="#4a4844"/>`;
const ARM='#5c5f63';
// 支線（電柱から地面へななめの線）とガード
const GUY=(guard)=>`<path d="M100 50 L172 212" stroke="#333" stroke-width="2"/>${guard}`;
const stripes=(cA,cB,n,w)=>{let o="";for(let i=0;i<n;i++)o+=`<rect x="0" y="${i*w}" width="18" height="${w}" fill="${i%2?cB:cA}"/>`;return o};
// ガードは支線にそって回転させて描く
const GUARD=inner=>`<g transform="translate(148 156) rotate(-24)">${inner}</g>`;
const tree=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const signPole=bands=>svg(SKY+G()+`<rect x="95" y="96" width="10" height="114" fill="#9ea3a8" stroke="#666" stroke-width=".8"/>${bands}<path d="M100 28 L148 76 L100 124 L52 76Z" fill="#f5c518" stroke="#1b1b1b" stroke-width="4" stroke-linejoin="round"/><path d="M84 96 L100 56 L116 96" stroke="#1b1b1b" stroke-width="7" fill="none" stroke-linejoin="round"/>`);
const A=[
// 0 東北電力：灰色の枠に白い縦じまの表示板
()=>svg(SKY+G()+WIRE+POLE()+`<rect x="62" y="40" width="76" height="6" fill="${ARM}"/><rect x="84" y="104" width="32" height="52" rx="2" fill="#8d9196" stroke="#555"/><rect x="88" y="108" width="24" height="44" fill="#3d4247"/>${[0,1,2,3].map(i=>`<rect x="${90+i*6}" y="108" width="3" height="44" fill="#f4f4f2"/>`).join("")}`),
// 1 北海道：揺れ止めの器具と雪
()=>svg('<rect width="200" height="240" fill="#dfe7ee"/>'+G("#f4f6f8",196)+POLE()+`<path d="M0 44 Q100 54 200 44 M0 60 Q100 70 200 60" stroke="#2b2b2b" stroke-width="1.3" fill="none"/><rect x="62" y="40" width="76" height="6" fill="${ARM}"/>${[30,150].map(x=>`<g transform="translate(${x} 49)"><rect x="-9" y="-4" width="18" height="8" rx="3" fill="#3d4247"/><path d="M-9 0 L-15 0 M9 0 L15 0" stroke="#3d4247" stroke-width="2"/></g>`).join("")}${[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>`<circle cx="${(i*37)%200}" cy="${20+((i*53)%170)}" r="2" fill="#fff"/>`).join("")}<path d="M60 196 Q100 188 140 196Z" fill="#fff"/>`),
// 2 東京電力：「並」から点を取ったような腕金
()=>svg(SKY+G()+WIRE+POLE()+`<rect x="58" y="36" width="84" height="6" fill="${ARM}"/><rect x="66" y="54" width="68" height="6" fill="${ARM}"/><rect x="78" y="36" width="5" height="24" fill="${ARM}"/><rect x="117" y="36" width="5" height="24" fill="${ARM}"/>${[62,92,108,138].map(x=>`<rect x="${x-2}" y="28" width="4" height="8" rx="1.5" fill="#e9e9e2" stroke="#777"/>`).join("")}`),
// 3 関西電力：120度に曲がった腕金と上の細い棒
()=>svg(SKY+G()+WIRE+POLE()+`<path d="M52 30 L100 52 L148 30" stroke="${ARM}" stroke-width="6" fill="none"/><path d="M100 52 L100 6" stroke="${ARM}" stroke-width="2.5"/>${[56,144].map(x=>`<rect x="${x-2}" y="20" width="4" height="9" rx="1.5" fill="#e9e9e2" stroke="#777"/>`).join("")}`),
// 4 中国電力：細い支えが4本
()=>svg(SKY+G()+WIRE+POLE()+`<rect x="58" y="38" width="84" height="6" fill="${ARM}"/><path d="M66 44 L94 76 M80 44 L96 66 M134 44 L106 76 M120 44 L104 66" stroke="${ARM}" stroke-width="2"/>${[62,88,112,138].map(x=>`<rect x="${x-2}" y="30" width="4" height="8" rx="1.5" fill="#e9e9e2" stroke="#777"/>`).join("")}`),
// 5 四国電力：90度の腕金と、下の番号
()=>svg(SKY+G()+WIRE+POLE()+`<path d="M64 34 L100 62 L136 34" stroke="${ARM}" stroke-width="6" fill="none"/><rect x="88" y="66" width="24" height="12" fill="#fff" stroke="#555"/><text x="100" y="76" text-anchor="middle" font-size="9" font-weight="800" fill="#1b1b1b" font-family="sans-serif">57</text>`),
// 6 細い黄色と黒のしま（下がびん形）
()=>svg(SKY+G()+POLE()+GUY(GUARD(`<rect x="-5" y="-62" width="10" height="92" rx="3" fill="#f2c200" stroke="#555"/>${[0,1,2,3,4,5,6,7,8,9,10].map(i=>`<path d="M-5 ${-58+i*8} L5 ${-52+i*8}" stroke="#1b1b1b" stroke-width="3"/>`).join("")}<path d="M-5 30 L-10 40 L-10 56 Q0 62 10 56 L10 40 L5 30Z" fill="#1b1b1b" stroke="#444"/><path d="M-10 44 H10 M-10 52 H10" stroke="#f2c200" stroke-width="3"/>`))),
// 7 幅の広い黒と黄色の帯
()=>svg(SKY+G()+POLE()+GUY(GUARD(`<g transform="translate(-6 -54)">${[0,1,2,3,4].map(i=>`<rect y="${i*22}" width="12" height="22" fill="${i%2?"#f2c200":"#1b1b1b"}"/>`).join("")}</g><rect x="-6" y="-54" width="12" height="110" fill="none" stroke="#555"/>`))),
// 8 九州・沖縄：太い黄色い筒に、平らな黒いふた
()=>svg(SKY+G()+POLE()+GUY(GUARD(`<rect x="-11" y="-14" width="22" height="72" fill="#e8c23a" stroke="#6b5a10" stroke-width="1.5"/><rect x="-13" y="-21" width="26" height="9" rx="1.5" fill="#1b1b1b"/><path d="M-5 -10 V54" stroke="#fff" stroke-width="3" opacity=".35"/>`))),
// 9 中国地方：下のほうがふくらんだオレンジ色
()=>svg(SKY+G()+POLE()+GUY(GUARD(`<rect x="-4" y="-66" width="8" height="124" rx="3" fill="#f2a017" stroke="#8a5a08"/><path d="M-4 -2 C-6 10 -15 18 -14 30 C-13 44 -6 50 -4 56 L4 56 C6 50 13 44 14 30 C15 18 6 10 4 -2Z" fill="#f2a017" stroke="#8a5a08" stroke-width="1.5"/>`))),
// 10 りんご畑と白い反射シート
()=>svg(SKY+`<path d="M0 120 L200 110 L200 240 L0 240Z" fill="#7c9b5e"/>`+[0,1,2,3].map(r=>{const y=130+r*28,s=.6+r*.18;return `<rect x="0" y="${y+16*s}" width="200" height="${8*s}" fill="#f4f6f8"/>`+[0,1,2,3,4,5].map(i=>{const x=16+i*34+(r%2)*10;return `<rect x="${x-1.5}" y="${y+4}" width="3" height="${12*s}" fill="#6b4a2c"/>`+tree(x,y,12*s,"#3f7a35")+[0,1,2].map(k=>`<circle cx="${x-6*s+k*6*s}" cy="${y-2+(k%2)*5}" r="${2.4*s}" fill="#d7262e"/>`).join("")}).join("")}).join("")),
// 11 等高線にそった茶畑
()=>svg(SKY+`<path d="M0 110 Q100 90 200 110 L200 240 L0 240Z" fill="#9db37a"/>`+[0,1,2,3,4,5].map(i=>{const y=120+i*20;return `<path d="M-10 ${y+10} Q100 ${y-14} 210 ${y+10}" stroke="#1f5a2a" stroke-width="${8+i*1.6}" stroke-linecap="round" fill="none"/>`}).join("")),
// 12 海に面した段々畑のみかん
()=>svg(SKY+`<rect y="150" width="200" height="90" fill="#3f7fb8"/><path d="M0 90 L130 90 L200 150 L0 150Z" fill="#8a7a55"/>`+[0,1,2].map(r=>{const y=96+r*18;return `<path d="M0 ${y+14} L${120+r*22} ${y+14}" stroke="#b9a98a" stroke-width="3"/>`+[0,1,2,3,4,5].map(i=>{const x=12+i*20+r*6;return tree(x,y+6,7,"#3f7a35")+`<circle cx="${x-2}" cy="${y+5}" r="2" fill="#f08a1c"/><circle cx="${x+3}" cy="${y+8}" r="2" fill="#f08a1c"/>`}).join("")}).join("")),
// 13 背の高いサトウキビ畑
()=>svg(SKY+G("#8a7a55",200)+[...Array(22)].map((_,i)=>{const x=4+i*9;return `<path d="M${x} 200 L${x+2} 70" stroke="#6f9a3a" stroke-width="3"/><path d="M${x+2} 90 Q${x+16} 84 ${x+22} 100 M${x+2} 110 Q${x-12} 104 ${x-18} 120 M${x+2} 75 Q${x+12} 66 ${x+18} 70" stroke="#8fbf4a" stroke-width="2.4" fill="none"/>`}).join("")),
// 14 北海道の大きな四角い畑と防風林
()=>svg(SKY+`<rect y="118" width="200" height="122" fill="#a9c27a"/><path d="M0 150 L200 140 L200 175 L0 190Z" fill="#c9b27a"/><path d="M96 118 L104 118 L150 240 L50 240Z" fill="#6d6f73"/><path d="M100 120 L100 240" stroke="#f4f4f2" stroke-width="2" stroke-dasharray="8 8"/>`+[...Array(14)].map((_,i)=>`<path d="M${130+i*5} 118 L${132+i*5} 92 L${134+i*5} 118Z" fill="#2f5a2a"/>`).join("")),
// 15 ため池
()=>svg(SKY+`<rect y="110" width="200" height="130" fill="#8fae6a"/><path d="M20 140 Q70 120 120 138 Q150 150 120 172 Q70 186 30 168 Q6 156 20 140Z" fill="#4f8fbf" stroke="#c9b27a" stroke-width="5"/><path d="M130 196 Q160 186 190 196 Q196 214 168 220 Q140 222 132 210Z" fill="#4f8fbf" stroke="#c9b27a" stroke-width="4"/><path d="M0 112 Q60 96 120 108 Q160 100 200 110 L200 116 L0 116Z" fill="#5f8a4a"/>`),
// 16 赤っぽい瓦（石州瓦）の屋根
()=>svg(SKY+G("#8fa07a",190)+[[20,130],[96,120]].map(([x,y])=>`<rect x="${x+6}" y="${y+30}" width="76" height="${190-y-30}" fill="#f2efe8" stroke="#888"/><path d="M${x} ${y+32} L${x+44} ${y} L${x+88} ${y+32}Z" fill="#a53a24" stroke="#6e2516" stroke-width="2"/>${[1,2,3].map(k=>`<path d="M${x+k*11} ${y+32-k*8} L${x+88-k*11} ${y+32-k*8}" stroke="#7d2a1a" stroke-width="1"/>`).join("")}<rect x="${x+20}" y="${y+48}" width="16" height="14" fill="#5a6b7c"/><rect x="${x+50}" y="${y+48}" width="16" height="14" fill="#5a6b7c"/>`).join("")),
// 17 シラス台地の白っぽい崖
()=>svg(SKY+`<path d="M0 96 L200 96 L200 240 L0 240Z" fill="#7c9b5e"/><path d="M0 104 L200 104 L200 176 L0 176Z" fill="#d9d4c7"/>`+[...Array(10)].map((_,i)=>`<path d="M${i*21} 106 L${i*21+6} 174" stroke="#bdb6a6" stroke-width="2"/>`).join("")+`<path d="M0 96 L200 96 L200 106 L0 106Z" fill="#4f7a3a"/><rect y="176" width="200" height="64" fill="#9db37a"/>`),
// 18 屋根が平らな電話ボックス
()=>svg(SKY+G("#b9b2a6",200)+`<rect x="64" y="60" width="72" height="12" fill="#2f6f4a"/><rect x="68" y="72" width="64" height="130" fill="#cfe4ee" stroke="#2f6f4a" stroke-width="5"/><path d="M100 72 L100 202" stroke="#2f6f4a" stroke-width="3"/><rect x="76" y="100" width="18" height="24" fill="#2f6f4a"/><rect x="74" y="80" width="52" height="10" fill="#fff"/><text x="100" y="88" text-anchor="middle" font-size="7" font-weight="800" fill="#2f6f4a" font-family="sans-serif">電話</text>`),
// 19 黄緑色のカラマツ林
()=>svg(SKY+G("#7c9b5e",196)+[...Array(11)].map((_,i)=>{const x=10+i*18,h=90+(i%3)*14;return `<path d="M${x} ${196-h} L${x+9} 196 L${x-9} 196Z" fill="${i%2?"#b5cf5a":"#a3c24a"}"/><path d="M${x} ${196-h} L${x} 196" stroke="#6b5a3a" stroke-width="1.5"/>`}).join("")),
// 20 正六角形のブロックの擁壁
()=>{let o="";for(let r=0;r<9;r++)for(let c=0;c<8;c++){const x=c*30+(r%2)*15,y=40+r*24;o+=`<path d="M${x} ${y-14} L${x+12} ${y-7} L${x+12} ${y+7} L${x} ${y+14} L${x-12} ${y+7} L${x-12} ${y-7}Z" fill="#b8b4aa" stroke="#7a766c" stroke-width="2"/>`}return svg(SKY+`<rect y="28" width="200" height="212" fill="#9a968c"/>${o}<path d="M0 28 L200 28" stroke="#5f8a4a" stroke-width="6"/>`)},
// 21 縦長のひし形のブロックの擁壁
()=>{let o="";for(let r=0;r<7;r++)for(let c=0;c<9;c++){const x=c*24+(r%2)*12,y=40+r*32;o+=`<path d="M${x} ${y-18} L${x+10} ${y} L${x} ${y+18} L${x-10} ${y}Z" fill="#bdb8ad" stroke="#7a766c" stroke-width="2"/>`}return svg(SKY+`<rect y="28" width="200" height="212" fill="#8f8b81"/>${o}<path d="M0 28 L200 28" stroke="#5f8a4a" stroke-width="6"/>`)},
// 22 熊本：標識の柱に赤いテープ
()=>signPole(`<rect x="95" y="140" width="10" height="7" fill="#d7262e"/><rect x="95" y="158" width="10" height="7" fill="#d7262e"/>`),
// 23 群馬：標識の裏に大きな四角いシール
()=>svg(SKY+G()+`<rect x="95" y="100" width="10" height="110" fill="#9ea3a8" stroke="#666" stroke-width=".8"/><circle cx="100" cy="82" r="56" fill="#a9adb2" stroke="#7a7e83" stroke-width="3"/><rect x="74" y="58" width="52" height="46" fill="#f4f4f2" stroke="#888"/><path d="M80 70 H120 M80 80 H114 M80 90 H118" stroke="#9aa" stroke-width="3"/><path d="M70 82 H130" stroke="#7a7e83" stroke-width="2" opacity=".4"/>`),
// 24 茨城：黄色いテープが3本
()=>signPole([140,154,168].map(y=>`<rect x="95" y="${y}" width="10" height="6" fill="#f2c200"/>`).join("")),
// 25 岐阜：黄色いテープと花のシール
()=>signPole(`<rect x="95" y="138" width="10" height="7" fill="#f2c200"/><rect x="95" y="176" width="10" height="7" fill="#f2c200"/><g transform="translate(100 160)">${[0,72,144,216,288].map(a=>`<circle cx="${Math.cos(a*Math.PI/180)*4}" cy="${Math.sin(a*Math.PI/180)*4}" r="3.2" fill="#e85d9a"/>`).join("")}<circle r="2.2" fill="#f5c518"/></g>`),
// 26 沖縄：白い建物の町並み
()=>svg('<rect width="200" height="240" fill="#8ec9f0"/>'+G("#c9c2b0",196)+`<rect x="8" y="110" width="80" height="86" fill="#f4f4f0" stroke="#aaa"/><rect x="96" y="126" width="96" height="70" fill="#eceae4" stroke="#aaa"/><rect x="8" y="104" width="80" height="6" fill="#ddd"/><rect x="96" y="120" width="96" height="6" fill="#ddd"/>`+[[18,124],[52,124],[18,156],[52,156],[108,140],[146,140]].map(([x,y])=>`<rect x="${x}" y="${y}" width="22" height="16" fill="#5a7f99"/>`).join("")+`<path d="M170 196 L172 120" stroke="#7a5a3a" stroke-width="4"/>${[-60,-20,20,60,100].map(a=>`<path d="M172 120 Q${172+Math.cos(a*Math.PI/180)*20} ${110+Math.sin(a*Math.PI/180)*10} ${172+Math.cos(a*Math.PI/180)*30} ${124+Math.sin(a*Math.PI/180)*14}" stroke="#3f8a3a" stroke-width="5" fill="none" stroke-linecap="round"/>`).join("")}<rect x="0" y="190" width="200" height="6" fill="#9a8f7a"/>`),
// 27 路肩を知らせる下向きの矢印
()=>svg('<rect width="200" height="240" fill="#dfe7ee"/>'+G("#f4f6f8",196)+`<path d="M164 206 L164 40 Q164 30 154 30 L104 30" stroke="#8d9196" stroke-width="6" fill="none"/><path d="M92 30 H116 V74 H128 L104 108 L80 74 H92Z" fill="#d7262e" stroke="#7d1418" stroke-width="2"/><path d="M92 40 L116 52 M92 58 L116 70" stroke="#fff" stroke-width="8"/>`),
// 28 平たい白いボラード：片側オレンジ
()=>svg(SKY+G()+[[50,"#f08a1c"],[126,"#f4f4f2"]].map(([x,c])=>`<rect x="${x}" y="90" width="24" height="120" rx="3" fill="#fbfbf8" stroke="#888" stroke-width="2"/>${[0,1,2].map(i=>`<circle cx="${x+12}" cy="${108+i*16}" r="6" fill="${c}" stroke="#777"/>`).join("")}`).join("")),
// 29 太い白いボラード：八角形の反射板と黄色い帯
()=>svg(SKY+G()+`<rect x="78" y="70" width="44" height="140" rx="6" fill="#fbfbf8" stroke="#888" stroke-width="2"/><path d="M92 86 H108 L116 94 V110 L108 118 H92 L84 110 V94Z" fill="#e8e9ec" stroke="#666" stroke-width="3"/><rect x="78" y="128" width="44" height="14" fill="#f2c200"/>`),
// 30 緑の帯のガードレール
()=>svg(SKY+G()+[30,100,170].map(x=>`<rect x="${x-4}" y="128" width="8" height="82" fill="#d9dbde" stroke="#888"/>`).join("")+`<rect y="122" width="200" height="38" fill="#fbfbf8" stroke="#888"/><rect y="135" width="200" height="12" fill="#2f8a4c"/>`),
// 31 黄色いガードレール
()=>svg(SKY+G()+[30,100,170].map(x=>`<rect x="${x-4}" y="128" width="8" height="82" fill="#d9a800" stroke="#8a6d00"/>`).join("")+`<rect y="122" width="200" height="38" fill="#f5c518" stroke="#8a6d00" stroke-width="2"/><path d="M0 141 H200" stroke="#c99a12" stroke-width="3"/>`),
// 32 たて向きの信号機
()=>svg(SKY+G()+`<rect x="146" y="40" width="9" height="170" fill="#9ea3a8"/><path d="M150 52 H96" stroke="#9ea3a8" stroke-width="6"/><rect x="72" y="42" width="36" height="102" rx="12" fill="#c9ccd1" stroke="#555" stroke-width="2"/>${["#d7262e","#f5c518","#1fa88a"].map((c,i)=>`<circle cx="90" cy="${62+i*31}" r="12" fill="${c}" stroke="#333" stroke-width="2"/>`).join("")}`),
// 33 黄色い丸が2つの黒い板
()=>svg(SKY+G()+`<rect x="95" y="100" width="10" height="110" fill="#9ea3a8"/><rect x="50" y="58" width="100" height="54" rx="6" fill="#161616"/><circle cx="76" cy="85" r="17" fill="#f5c518"/><circle cx="124" cy="85" r="17" fill="#f5c518"/>`),
// 34 家の横の灯油タンク
()=>svg(SKY+G("#e9eef2",196)+`<rect x="6" y="80" width="84" height="116" fill="#b9a68a" stroke="#6b5a3a"/><path d="M0 82 L48 56 L96 82Z" fill="#5a6b7c"/><rect x="24" y="100" width="26" height="24" fill="#cfe4ee"/><rect x="108" y="120" width="76" height="46" rx="14" fill="#eceff2" stroke="#666" stroke-width="2"/><path d="M118 166 L112 196 M174 166 L180 196 M108 184 H90" stroke="#666" stroke-width="4" fill="none"/><circle cx="146" cy="126" r="4" fill="#999"/>`),
// 35 消雪パイプ
()=>svg(SKY+`<rect y="100" width="200" height="140" fill="#f4f6f8"/><path d="M82 100 H118 L188 240 H12Z" fill="#6d6f73"/>`+[0,1,2,3].map(i=>{const y=126+i*32,s=.5+i*.22;return `<path d="M${100} ${y} q${-28*s} ${-22*s} ${-44*s} 0 M${100} ${y} q${28*s} ${-22*s} ${44*s} 0" stroke="#7cc4f0" stroke-width="${3*s}" fill="none"/><ellipse cx="100" cy="${y}" rx="${5*s}" ry="${2.5*s}" fill="#2b2b2b"/>`}).join("")),
// 36 青い線の自転車コース
()=>svg(SKY+`<rect y="110" width="200" height="130" fill="#4f8fbf"/><path d="M0 130 L92 110 H130 L200 240 H0Z" fill="#6d6f73"/><path d="M118 110 L176 240" stroke="#f4f4f2" stroke-width="6"/><path d="M111 110 L150 240" stroke="#2f7fe0" stroke-width="7"/><path d="M0 130 L92 110" stroke="#9db37a" stroke-width="8"/>`),
// 37 赤と黄色のしまのシール
()=>svg(SKY+G()+`<rect x="120" y="132" width="9" height="78" fill="#d9dbde" stroke="#888"/><path d="M200 120 H84 Q56 120 56 141 Q56 162 84 162 H200Z" fill="#fbfbf8" stroke="#888" stroke-width="2"/><defs><pattern id="jry" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="16" fill="#d7262e"/><rect x="8" width="8" height="16" fill="#f5c518"/></pattern></defs><path d="M96 124 H82 Q62 124 62 141 Q62 158 82 158 H96Z" fill="url(#jry)"/>`),
// 38 シーサー
()=>svg(SKY+G("#c9c2b0",196)+`<rect x="56" y="140" width="88" height="70" fill="#eceae4" stroke="#aaa" stroke-width="2"/><g fill="#c8642c" stroke="#7a3514" stroke-width="2"><path d="M72 140 Q70 108 100 108 Q130 108 128 140Z"/><circle cx="100" cy="88" r="32"/></g>${[0,45,90,135,180,225,270,315].map(a=>`<circle cx="${100+Math.cos(a*Math.PI/180)*30}" cy="${88+Math.sin(a*Math.PI/180)*30}" r="9" fill="#a84f1f"/>`).join("")}<circle cx="100" cy="90" r="24" fill="#d97a3c"/><circle cx="90" cy="83" r="5" fill="#fff"/><circle cx="110" cy="83" r="5" fill="#fff"/><circle cx="90" cy="83" r="2.4" fill="#222"/><circle cx="110" cy="83" r="2.4" fill="#222"/><path d="M86 100 Q100 116 114 100 Z" fill="#5a1a10"/><path d="M92 101 l3 6 l3 -6 M102 101 l3 6 l3 -6" fill="#fff"/>`),
// 39 表示板の上のオレンジの矢印
()=>svg(SKY+G()+WIRE+POLE()+`<rect x="62" y="40" width="76" height="6" fill="${ARM}"/><path d="M100 76 L118 98 H108 V118 H92 V98 H82Z" fill="#f08a1c" stroke="#8a4a08" stroke-width="2"/><rect x="86" y="124" width="28" height="40" rx="2" fill="#f4f4f2" stroke="#555"/><path d="M92 134 H108 M92 144 H108 M92 154 H104" stroke="#777" stroke-width="2"/>`),
// 40 オレンジと黒の帯の電柱
()=>svg(SKY+G()+WIRE+POLE()+[0,1,2,3,4].map(i=>`<rect x="90" y="${96+i*14}" width="20" height="14" fill="${i%2?"#1b1b1b":"#f08a1c"}"/>`).join("")),
];
window.JREG_ART=A;
// 問題の番号から、写真（あれば）か絵のHTMLを返す
window.jregPic=function(i){
  const ph=window.JREG_PHOTO[i];
  if(ph)return `<div class="ftile jpic"><img src="${ph}" alt=""></div>`;
  const f=A[i];return f?`<div class="ftile jpic">${window.withBG(f(),"jp","jreg",i)}</div>`:"";
};
})();
