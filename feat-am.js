// アメリカ大陸のボラード・道路・標識・電柱（GeoGuessrの攻略めも の各国ページをもとに、自分の言葉でまとめたもの）
(function(){
const F=window.FEAT_F,{bollardSVG,lineSVG,signSVG,pole2SVG}=window.FEAT_DRAW;
// ---- アメリカ ----
F("sign","us",{svg:signSVG({kind:"speedUS"}),ok:1,expl:"「SPEED LIMIT」の制限速度の標識。単位はマイルなので数字が小さめで、5で終わる数も多い。アメリカの特徴（カナダは「MAXIMUM」）。"});
F("sign","us",{svg:signSVG({kind:"noPass"}),ok:1,expl:"横向きの黄色い三角に「NO PASSING ZONE」。アメリカだけの標識。"});
F("sign","us",{svg:signSVG({kind:"yield"}),set:["us","ie"],ok:1,expl:"赤いふちの逆三角に「YIELD」の文字。アメリカとアイルランドの「ゆずれ」（カナダは文字なし、イギリスは「GIVE WAY」）。"});
F("sign","us",{svg:signSVG({kind:"oneWay"}),ok:1,expl:"横長の黒い板に白い矢印と「ONE WAY」の文字。アメリカは必ず文字が入る（カナダは文字がないことも）。"});
F("sign","us",{svg:signSVG({kind:"junctionUS"}),ok:1,expl:"長方形の黄色い板に、黒い矢印（片方か両方）。T字路の標識。アメリカの形（カナダはひし形）。"});
F("bollard","us",{svg:bollardSVG({shape:"flat",bands:[[66,60,"#f08a1c"],[84,6,"#f4f4f2"],[104,6,"#f4f4f2"]],refl:null}),ok:1,expl:"白い柱の上がオレンジの、光ファイバーケーブルの目印。ほぼアメリカだけ（カナダにまれにある）。"});
F("bollard","us",{svg:bollardSVG({}).split("<defs><clipPath")[0]+'<ellipse cx="100" cy="204" rx="40" ry="9" fill="#1b1b1b"/><path d="M78 110 Q100 104 122 110 L126 198 L74 198Z" fill="#f26a1b" stroke="#a5440f"/><rect x="76" y="126" width="48" height="10" fill="#f4f4f2"/><rect x="75" y="154" width="50" height="10" fill="#f4f4f2"/></svg>',ok:1,expl:"オレンジに白い横じま、下に黒いゴムの台の工事用ドラム。アメリカで一番よく見る形。"});
F("pole","us",{svg:pole2SVG({kind:"wood",c1:"#8a6a4a"}),set:["us","ca"],ok:1,expl:"木の電柱に、大きな円筒形の金属の変圧器。アメリカとカナダの特徴（ヨーロッパにはない）。"});
// ---- カナダ ----
F("sign","ca",{svg:signSVG({kind:"speedCA"}),ok:1,expl:"「MAXIMUM」の制限速度の標識。キロ表示なので数字が大きめ。カナダの特徴（アメリカは「SPEED LIMIT」）。"});
F("sign","ca",{svg:signSVG({kind:"junctionCA"}),ok:1,expl:"ひし形の黄色い板に、黒い市松のふちと矢印。T字路の標識で、カナダだけ。"});
F("sign","ca",{svg:signSVG({kind:"ontDiamond"}),ok:1,expl:"道路わきの、ひし形の目印（色はいろいろ）。オンタリオ州で見られる。"});
F("bollard","ca",{svg:bollardSVG({shape:"flat",bands:[[74,12,"#1b1b1b"],[100,12,"#1b1b1b"]],refl:null}),ok:1,expl:"白い円柱に黒い帯が2本。交差点に多い。アルバータ州の特徴（帯の間が黄色のことも）。"});
F("bollard","ca",{svg:bollardSVG({shape:"flat",bands:[[60,30,"#1b1b1b"],[90,22,"#a9b3bd"],[112,16,"#f08a1c"]],refl:null}),ok:1,expl:"上が黒、その下に灰色とオレンジの帯のボラード。マニトバ州の特徴。"});
F("bollard","ca",{svg:bollardSVG({shape:"thin",refl:"#d7262e"}).replace(/<circle cx="100" cy="84" r="11"[^>]*\/><circle[^>]*\/>/,'<rect x="95" y="80" width="10" height="16" fill="#d7262e"/>'),ok:1,expl:"ガードレールに付いた、細長い白い柱の上に赤か緑の反射板。ケベック州の特徴。"});

// ---- メキシコ ----
F("pole","mx",{svg:pole2SVG({kind:"octagon"}),set:["mx","co"],ok:1,expl:"八角形のコンクリートの電柱で、横に文字が刻まれていることが多い。メキシコで一番よく見る（コロンビアにも）。"});
F("bollard","mx",{svg:bollardSVG({shape:"round",bottom:"#1b1b1b",bands:[[96,8,"#f2c200"]],refl:null}),ok:1,expl:"小さな白い円柱で、下が黒い。黄色い反射の帯が付くことも。メキシコだけのボラード。"});
F("road","mx",{svg:lineSVG({center:"#f2c200",dash:false}),ok:1,expl:"黄色の1本の実線のセンターラインに、白い路肩の線。メキシコで一番よく見る道路。"});
F("sign","mx",{svg:signSVG({kind:"stopText",text:"ALTO"}),set:["mx","pa","cr","gt"],ok:1,expl:"止まれの標識に「ALTO」。メキシコ・パナマ・コスタリカ・グアテマラ（南米やプエルトリコは「PARE」）。"});
F("sign","mx",{svg:signSVG({kind:"kmMX"}),ok:1,expl:"縦長の白い板に、黒い文字と黒いふちのキロポスト。メキシコの特徴。"});
F("sign","mx",{svg:signSVG({kind:"dirMX"}),ok:1,expl:"緑の案内標識に、大きな大文字の白い文字と、「MEXICO」と書かれた国道の盾。メキシコの特徴。"});

// ---- ブラジル ----
F("pole","br",{svg:pole2SVG({kind:"brladder",c1:"#c9c2b4"}),set:["br","py"],ok:1,expl:"四角いコンクリートの電柱で、下の方に長いみぞ、上の方に小さな穴。下が白く塗られることも。ブラジルで一番よく見る（パラグアイにも）。"});
F("sign","br",{svg:signSVG({kind:"kmBR"}),ok:1,expl:"青い板に道路番号（BR-〜）と「km」の数字。道路わきのキロポスト。ブラジルの特徴。"});

// 詳細編用に保存だけしておく情報
const N=window.REGION_NOTES;
N.us=["州間高速道路（Interstate）：偶数は東西で南ほど小さい、奇数は南北で西ほど小さい／US国道はその逆","ミズーリ川より東は人が多い／半分くらいの州は前のナンバーがない","綿花：南東部の海ぞい・ミシシッピ川下流・テキサス西部／米：カリフォルニア北中部とミシシッピ川下流だけ","ストローブマツ：ニューイングランド・五大湖・アパラチア／サザンパイン：南東部／冬に茶色くなる芝：南部","セージブラシ：西部の内陸／サワロサボテン：アリゾナ南部／ダグラスモミ：北西部／スパニッシュモス：南部の奥","国立公園：ガードレールや標識が茶色／テキサス：ざらざらした「ごま塩」の舗装／青と黄色の郡道の盾：一部の州"];
N.ca=["ケベック州：フランス語の標識、黄色い消火栓の目印、道路わきの四角い目印","オンタリオ州：キロポストの下に白い四角、制限速度の標識の下に黒い「km/h」の帯","前のナンバーが必要な州とない州がある（西の州とオンタリオ・ケベックなどは必要）","変圧器の向き：BC州とニューブランズウィック州は道路の方を向く／PEI州とノバスコシア州は45度","第2世代や第3世代の撮影がアメリカより多い"];
N.mx=["ナワトル語の地名が多い（x や tl が多く、-ec・-tlan で終わる）","OXXO（コンビニ）とPemex（ガソリンスタンド）","サボテンがとても多い／屋根に黒か白の円筒形の水タンク","第2世代の撮影がある中南米ではめずらしい国","縁石や橋の手すりに黄色が多い"];
N.br=["撮影はほとんど東半分。アマゾンは少ない","赤い土：ほぼ全国（北東部とリオグランデドスル州の多くは赤くない）","市外局番は最初の数字で地域が分かれる。1で終わる番号は州都や大都市","州道の番号に州の2文字（SP・MGなど）。郵便番号（CEP）はサンパウロから反時計回り","北東部：乾いた土と低い木やサボテン（カーチンガ）／アクレ：小さな草の丘／ロライマ：草原と遠くの山","コーヒー：ミナスジェライス／丸い電柱：南部、特にサンパウロ／木の電柱：リオグランデドスル・ロライマ・アマゾナス・リオ"];
})();
