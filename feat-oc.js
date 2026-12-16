// オセアニアのボラード・道路・標識・電柱（GeoGuessrの攻略めも の各国ページをもとに、自分の言葉でまとめたもの）
(function(){
const F=window.FEAT_F,{bollardSVG,lineSVG,signSVG,pole2SVG}=window.FEAT_DRAW;
// ---- オーストラリア ----
F("bollard","au",{svg:bollardSVG({shape:"flat",refl:null,vrefl:["#c0182a",80]}),ok:1,expl:"白い柱の前に赤い反射板、後ろに灰色の反射板。オーストラリアのボラード（ニュージーランドは赤い反射板が後ろまで回りこむ）。"});
F("sign","au",{svg:signSVG({kind:"speedAU"}),ok:1,expl:"白い大きな長方形に、赤い丸と黒い数字の制限速度。オーストラリアの特徴（ニュージーランドは長方形がない）。"});
F("sign","au",{svg:signSVG({kind:"dirAU"}),ok:1,expl:"緑の矢印形の案内標識に、黄色い道路番号（A2など英字と数字）。オーストラリアの特徴（ニュージーランドは赤い盾に数字）。"});
F("road","au",{svg:lineSVG({center:"#f4f4f2",rumble:true}),set:["au","nz"],ok:1,expl:"線はほぼ白だけ。路肩の線に細かい横じまのランブルストリップが付くことも。オーストラリア（ニュージーランドにも）。"});

// ---- ニュージーランド ----
F("bollard","nz",{svg:bollardSVG({shape:"flat",bands:[[66,18,"#d7262e"]],refl:null,vrefl:["#f2c200",92]}),ok:1,expl:"白いボラードの上に赤い帯がぐるっと回りこむ。細い黄色か白の反射板も。ニュージーランドだけ。"});
F("pole","nz",{svg:pole2SVG({kind:"nzpole"}),ok:1,expl:"コンクリートの電柱に、上から下まで1本の長いみぞ。銀色の板（ポッサムよけ）が巻かれていることが多い。ニュージーランドの特徴。"});
F("sign","nz",{svg:signSVG({kind:"givewayR"}),ok:1,expl:"「GIVE WAY」の文字が赤い。ニュージーランドの形（オーストラリアとイギリスは黒い文字）。"});
F("sign","nz",{svg:signSVG({kind:"chevronNZ"}),ok:1,expl:"黄色地に黒の矢印のシェブロンに、細い黒いふちと速度の数字。ニュージーランドの特徴（オーストラリアはふちがない）。"});
F("sign","nz",{svg:signSVG({kind:"streetNZ"}),ok:1,expl:"白い柱に付いた、青地に白い文字の通りの名前の板。いなかに多い。ニュージーランドの特徴（オーストラリアはほぼない）。"});
F("sign","nz",{svg:signSVG({kind:"dirNZ"}),ok:1,expl:"緑の案内標識で、国道の番号は赤い盾の中。ニュージーランドの特徴（オーストラリアは黄色の英字と数字）。"});

// 北マリアナ諸島（追加）
F("sign","mp",{svg:signSVG({kind:"none"}).replace("</svg>",'<rect x="94" y="66" width="12" height="146" fill="#7a5a3a" /><rect x="44" y="70" width="112" height="32" fill="#1f5fbf" stroke="#fff" stroke-width="3"/><text x="100" y="92" text-anchor="middle" font-size="15" font-weight="800" fill="#fff" font-family="sans-serif">Beach Rd</text></svg>'),ok:1,expl:"青い通りの板と木の電柱。北マリアナ諸島（グアムは緑の板）。"});

// 詳細編用に保存だけしておく情報
const N=window.REGION_NOTES;
N.au=["市外局番：02＝ニューサウスウェールズ・首都、03＝ビクトリア・タスマニア、07＝クイーンズランド、08＝西・南・北部準州","州ごとにナンバーとバス停のデザインがちがう","南オーストラリアから西オーストラリアの南：乾いた低木と横に広がるユーカリ、オレンジがかった砂の土（アデレードの東は白っぽい土）","ヨーク半島の南〜エチューカ：緑や金色の畑／クイーンズランド北部の海ぞい：ヤシと濃い緑の熱帯","ニューサウスウェールズの内陸：平らで、内陸ほど赤い土、うす緑の低木"];
N.nz=["市外局番：09＝オークランドと北、07・06＝北島の中部、04＝ウェリントン、03＝南島（02は携帯）","国道の番号は北から南へ順番に大きくなる（2けたの番号は1X〜9Xで北から南）","フォンテラ（牧場）の看板の数字の最初の1けたで地域が分かる","オークランド・ウェリントン・クライストチャーチはバス停の形がちがう","森にシダが多い／路面に白い逆三角（ゆずれ）が描かれた交差点"];
})();
