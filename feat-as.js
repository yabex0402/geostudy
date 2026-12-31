// アジアのボラード・道路・標識・電柱（GeoGuessrの攻略めも の各国ページをもとに、自分の言葉でまとめたもの）
(function(){
const F=window.FEAT_F,{bollardSVG,lineSVG,signSVG,pole2SVG,railSVG,poleSVG}=window.FEAT_DRAW;
// ボラード
F("bollard","vn",{svg:bollardSVG({shape:"square",top:"#d7262e",refl:null}),ok:1,expl:"小さな四角いコンクリートのボラードで、白く塗られ上が赤。ベトナムで一番よく見る形。"});
F("bollard","bd",{svg:bollardSVG({bands:[[96,22,"#d7262e"],[140,22,"#d7262e"]],refl:null}),ok:1,expl:"赤と白に塗られたコンクリートのボラード（丸いものも四角いものも）。バングラデシュ全土で見られる。"});
F("bollard","kh",{svg:bollardSVG({shape:"square",bands:[[78,22,"#d7262e"],[122,22,"#d7262e"],[166,22,"#d7262e"]],refl:null}),ok:1,expl:"赤と白のしまに塗られた石のボラード。カンボジアでよく見る形。"});
F("bollard","kh",{svg:bollardSVG({shape:"square",top:"#d7262e",refl:null,vrefl:["#f4f4f2",70]}),ok:1,expl:"上が赤く下が白い石のボラード。赤い部分に反射板が付くことが多い。カンボジアの特徴。"});
F("bollard","kh",{svg:bollardSVG({shape:"round",top:"#d7262e",refl:null,text:"3"}),ok:1,expl:"白い石の道路標石で、上が丸くて赤い。細い面に道路番号、広い面に町の名前と距離。カンボジアの特徴。"});
F("sign","kh",{svg:signSVG({kind:"chevronBY"}),set:["kh","br","pt","ie","no","fi"],ok:1,expl:"黒地に黄色（オレンジ）の矢印のシェブロン。ブラジル・ポルトガル・アイルランド・カンボジア・ノルウェー・フィンランドで見られる（まわりの国と逆の色。カンボジアは数が少なめ）。"});
F("road","kh",{svg:lineSVG({center:"#f2c200"}),set:["kh","th","jp"],ok:1,expl:"黄色のセンターライン（点線か実線）。路肩の線はあれば白。カンボジアとタイで見られる（日本にもある）。"});
F("pole","kh",{svg:pole2SVG({kind:"ladder"}),set:["kh","fr","es"],ok:1,expl:"はしごのように、くぼみが縦に並ぶコンクリートの電柱。カンボジア・フランス・スペインでよく見る（フランスとスペインは、てっぺんがひし形の腕金のことが多い）。"});
F("bollard","kg",{svg:bollardSVG({shape:"square",diag:"#1b1b1b",refl:null}),expl:"白い四角い柱に黒い模様のボラード。キルギスで見られる。"});
F("bollard","th",{svg:bollardSVG({shape:"angular",bands:[[120,26,"#1b1b1b"]],refl:null}),set:["th","la","id"],ok:1,expl:"四角くて上がとがった白いボラードに、黒い帯。タイの特徴（ラオス・インドネシアにもある。カンボジアは1本の道だけ）。"});
F("bollard","mn",{svg:bollardSVG({shape:"pin",bands:[[72,9,"#d7262e"],[88,9,"#d7262e"]],refl:null}),ok:1,expl:"白いボウリングのピンのような形で、上に赤い帯が2本。モンゴルだけのボラード。"});
F("sign","mn",{svg:signSVG({kind:"stopText",text:"ЗОГС"}),ok:1,expl:"止まれの標識に「ЗОГС」。モンゴルだけの文字（ロシアなどは「STOP」）。"});
F("sign","la",{svg:signSVG({kind:"stopText",text:"ຢຸດ"}),ok:1,expl:"止まれの標識にラオ文字が2文字（下に「STOP」が付くことも）。タイは3文字なので数えて見分ける。"});
F("bollard","tw",{svg:bollardSVG({shape:"flat",body:"#f2c200",diag:"#1b1b1b",refl:null}).replace("</svg>",'<rect x="88" y="62" width="24" height="64" fill="#1b1b1b"/><circle cx="100" cy="74" r="7" fill="#f39a1e"/><circle cx="100" cy="94" r="7" fill="#f39a1e"/><circle cx="100" cy="114" r="7" fill="#f39a1e"/></svg>'),ok:1,expl:"黒い四角に丸い反射板が2〜3個並ぶボラード（下は黄色と黒のしま）。台湾の特徴。"});
F("bollard","kz",{svg:bollardSVG({shape:"flat",top:"#1b1b1b",refl:null,vrefl:["#d7262e",104]}).replace("</svg>",'<path d="M112 70 L130 80 L130 214 L112 206Z" fill="#dcdcd8" stroke="#7a7a76" stroke-width="1.2"/><path d="M112 70 L130 80 L130 128 L112 118Z" fill="#1b1b1b"/><path d="M117 124 L125 128 L125 154 L117 150Z" fill="#d7262e"/></svg>'),ok:1,expl:"細いボラードを2枚、直角に合わせたような形。カザフスタンだけ（ほかにロシア風やトルコ風のボラードもある）。"});
F("bollard","kr",{svg:bollardSVG({shape:"wedge",top:"#1b1b1b",refl:null}).replace("</svg>",'<circle cx="100" cy="96" r="7" fill="#f2c200" stroke="#7a6a10"/></svg>'),ok:1,expl:"白と黒のくさび形のボラードで、前に丸い黄色の反射板（後ろは灰色）。韓国で見られる。"});
F("bollard","ru",{svg:bollardSVG({shape:"flat",top:"#1b1b1b",vrefl:["#d7262e",112],refl:null}),ok:1,expl:"白い柱の上が黒く、その下に縦長の赤い反射板。ロシアのボラードの一つ（交差点にとても多い）。"});
F("bollard","lk",{svg:bollardSVG({shape:"taper",bottom:"#1b1b1b",refl:null}),ok:1,expl:"低くて幅の広い石のボラード。すそが広がった形で、下が黒く上が白い。スリランカだけ。"});
F("sign","lk",{svg:signSVG({kind:"kmLK"}),ok:1,expl:"背の高い白いコンクリートのキロポストで、下のくぼみに黄色い道路番号。スリランカだけ。"});
F("bollard","ph",{svg:bollardSVG({body:"#9a3b2a",refl:null}),expl:"道ばたの柱や設備が赤茶色。フィリピンの強い手がかり。"});
F("bollard","my",{svg:bollardSVG({shape:"flat",bands:[[136,18,"#1b1b1b"],[172,18,"#1b1b1b"]],vrefl:["#d7262e",84],refl:null}),ok:1,expl:"白い平たい柱に黒い帯と、縦長の赤い反射板。マレーシアのボラード（黒・白・灰色・赤の組み合わせ）。"});
F("sign","my",{svg:signSVG({kind:"kmMY"}),ok:1,expl:"白と青のキロポスト。上に黄色い六角形の道路番号。マレーシアの特徴。"});
// 道路
F("road","my",{svg:lineSVG({center:"#f4f4f2",double:true}),set:["my","dk","gr","pl"],ok:1,expl:"2車線の道路で、センターラインが白の2本線。東南アジアではマレーシアだけ（ヨーロッパではデンマーク・ポーランド・ギリシャにもある）。"});
F("road","my",{svg:lineSVG({bars:true,edge:"#f4f4f2"}),ok:1,expl:"道路を横切る太い黄色の帯。ほぼマレーシアだけ（まれに香港やイギリス）。"});
F("road","th",{svg:lineSVG({concrete:true,edge:null}),set:["th","ph","id"],ok:1,expl:"大きな四角に区切られたコンクリートの道。タイに多い（フィリピンにも、インドネシアにも少し）。"});
F("road","tw",{svg:lineSVG({center:"#f2c200",double:true}),set:["tw","us","br","ca","mx","nz","jp"],ok:1,expl:"黄色の2本線のセンターラインに、白い路肩の線。アメリカ・ブラジル・台湾でよく見る（カナダ・メキシコ・ニュージーランド・日本にもある）。ヨーロッパでは黄色い線はまれ。"});
F("road","tw",{svg:lineSVG({edge:"#d7262e"}),ok:1,expl:"路肩の線が赤（駐車禁止）。町なかに多く、ほぼ台湾だけ。"});
F("road","ru",{svg:lineSVG({cross:"#f2c200",edge:null}),set:["ru","kz"],ok:1,expl:"横断歩道の白線の間が黄色。ロシアとカザフスタンで見られる（カザフスタンは両はしに白い点線が付くことが多い）。"});
// 標識
F("sign","kr",{svg:signSVG({kind:"warnYellow"}),ok:1,expl:"警戒標識は赤いふちに黄色の三角。韓国の特徴。"});
F("sign","ph",{svg:signSVG({kind:"chevron"}),set:["ph","lk"],ok:1,expl:"白地に赤い矢印（シェブロン）。アジアでは主にフィリピン（スリランカにも）。"});
F("sign","vn",{svg:signSVG({kind:"chevronKY"}),ok:1,expl:"黄色地に黒、または赤地に白で、矢印が1つだけのシェブロン。ベトナムの特徴。"});
F("sign","vn",{svg:signSVG({kind:"warnOrangeY"}),ok:1,expl:"標識の地が黄色がかったオレンジ。東南アジアではベトナムだけ。"});
F("bollard","ph",{svg:bollardSVG({shape:"tall",body:"#f2c200",refl:null,text:"K 120"}),ok:1,expl:"背の高い四角い黄色の道路標石。フィリピンだけ。"});
F("road","ph",{svg:lineSVG({mixed:true}),ok:1,expl:"センターラインが黄色と白の組み合わせ（黄色はオレンジっぽい）。東アジアではフィリピンくらい。"});
F("road","vn",{svg:lineSVG({short:true}),ok:1,expl:"短い黄色の点線のセンターライン。ベトナムでよく見られる。"});
F("bollard","id",{svg:bollardSVG({shape:"square",body:"#f2c200",bands:[[96,20,"#1b1b1b"],[136,20,"#1b1b1b"]],refl:"#d7262e"}),ok:1,expl:"黄色と黒のボラード。インドネシアで見られる（白と黒のものも多い）。"});
F("sign","tw",{svg:signSVG({kind:"mirror"}),ok:1,expl:"オレンジのフードが付いたカーブミラー。交差点やカーブに多い。台湾の特徴。"});
F("sign","kz",{svg:signSVG({kind:"chevronStackY"}),ok:1,expl:"黄色地に黒の矢印のシェブロン。まわりの国とちがい、カザフスタンは黄色と黒が多い（T字路は赤と白）。"});
F("sign","kz",{svg:signSVG({kind:"kzStreet"}),ok:1,expl:"建物に付いた青い通りの名前の板。上下に白い飾り模様。2〜3つの言葉で書かれ、QRコードが付くことも。カザフスタンの特徴。"});
F("sign","ru",{svg:signSVG({kind:"pedBlue"}),set:["ru","ua","lt","mn","kz","kg"],ok:1,expl:"青い四角に白い三角の横断歩道の標識。黄緑のふちが付くことも多い。ロシアや旧ソ連の国で見られる。"});
F("sign","my",{svg:signSVG({kind:"hexYellow",text:"3"}),ok:1,expl:"道路番号の標識が黄色い六角形。マレーシアの特徴。"});
F("sign","my",{svg:signSVG({kind:"stopText",text:"BERHENTI"}),ok:1,expl:"止まれの標識に「BERHENTI」。マレーシアだけの文字（ゆずれは「BERI LALUAN」）。"});
F("sign","mo",{svg:signSVG({kind:"tile",text:"Rua"}),set:["mo","pt"],expl:"白いタイルのような通りの名前の板。中国語とポルトガル語の2つで書かれたマカオの特徴（ポルトガルにも似たものがある）。"});
F("sign","bd",{svg:signSVG({kind:"plain",poleStripe:"#1b1b1b",pole:"#f4f4f2"}),set:["bd","bt","lk","my","in","np"],ok:1,expl:"標識の柱が白と黒のしま模様。マレーシア・インド・バングラデシュ・ネパール・スリランカ・ブータンで見られる。"});
F("sign","th",{svg:signSVG({kind:"plain",pole:"#f4f4f2",bulky:true,poleBottom:"#1b1b1b"}),ok:1,expl:"四角くて太い白い標識の柱で、下が黒。東南アジアではタイだけ。"});
F("sign","ru",{svg:signSVG({kind:"plain",poleBottom:"#1b1b1b"}),set:["ru","kz"],ok:1,expl:"細い標識の柱の下が黒く塗られている。ロシアとカザフスタンで多い。"});
F("sign","vn",{svg:signSVG({kind:"plain",poleStripe:"#d7262e",pole:"#f4f4f2"}),ok:1,expl:"標識の柱が赤と白のしま模様。ベトナムの特徴。"});
// 電柱
F("pole","kr",{svg:pole2SVG({kind:"diagband",c2:"#f2c200"}),ok:1,expl:"電柱の下の方に黄色と黒のななめじま（地面までは届かない）。韓国の特徴。台湾は地面まで届く。"});
F("pole","tw",{svg:pole2SVG({kind:"diagbase",c2:"#f2c200"}),ok:1,expl:"電柱の下に黒と黄色のななめじまが地面まで続く。台湾の特徴（韓国は地面まで届かない）。"});
F("pole","tw",{svg:pole2SVG({kind:"twplaque"}),ok:1,expl:"電柱に、英字と数字が書かれた青い札。場所を表す番号になっている。台湾の特徴。"});
F("pole","in",{svg:pole2SVG({kind:"trident"}),ok:1,expl:"四角いコンクリートの電柱で、てっぺんが三つまた。インドで一番よく見る電柱。"});
F("pole","ru",{svg:pole2SVG({kind:"square"}),set:["ru","ua","ee","lt","ge","kz","kg"],ok:1,expl:"四角いコンクリートの電柱。ロシアのほか、ウクライナ・リトアニア・エストニア・ジョージア・カザフスタン・キルギスで見られる。"});
F("pole","lk",{svg:pole2SVG({kind:"hole"}),set:["lk","vn","kh"],ok:1,expl:"穴が縦に並ぶ丸いコンクリートの電柱。ベトナム・カンボジア・スリランカで見られる（スリランカは下半分に大きな穴）。"});
F("pole","id",{svg:pole2SVG({kind:"idflag"}),ok:1,expl:"黒く塗られた鉄の電柱に、国旗の赤と白の帯。インドネシアの特徴。"});
F("pole","th",{svg:pole2SVG({kind:"sqhole"}),set:["th","lk","la"],ok:1,expl:"四角い電柱に、小さな穴が縦に並ぶ。タイのほか、ラオス・スリランカでも見られる（カンボジアではまれ）。"});
F("pole","pk",{svg:pole2SVG({kind:"lattice"}),expl:"電柱の多くが鉄塔のような形。パキスタンで見られる。"});

// 東南アジア（追加）
F("sign","th",{svg:signSVG({kind:"none"}).replace("</svg>",'<path d="M76 50 H124 L152 78 V118 L124 146 H76 L48 118 V78Z" fill="#d7262e" stroke="#fff" stroke-width="4"/><text x="100" y="110" text-anchor="middle" font-size="28" font-weight="800" fill="#fff" font-family="sans-serif">หยุด</text></svg>'),ok:1,expl:"止まれの標識がタイ文字（3文字）。タイ。"});
F("sign","kh",{svg:signSVG({kind:"none"}).replace("</svg>",'<rect x="38" y="62" width="124" height="76" fill="#1f4fa8" stroke="#fff" stroke-width="3"/><circle cx="62" cy="88" r="11" fill="#e8c49a" /><rect x="48" y="100" width="28" height="24" fill="#2a2f3a" /><circle cx="100" cy="88" r="11" fill="#e8c49a" /><rect x="86" y="100" width="28" height="24" fill="#2a2f3a" /><circle cx="138" cy="88" r="11" fill="#e8c49a" /><rect x="124" y="100" width="28" height="24" fill="#2a2f3a" /><text x="100" y="135" text-anchor="middle" font-size="9" font-weight="800" fill="#fff" font-family="sans-serif">គណបក្សប្រជាជន</text></svg>'),ok:1,expl:"3人の政治家が並ぶ青い看板（人民党）。カンボジア。"});
F("pole","my",{svg:poleSVG({arm:"none",trans:false,pole:"#9a9a94"}).replace("</svg>",'<rect x="91" y="120" width="18" height="30" fill="#1b1b1b"/><path d="M91 154 H109 V162 H91Z M91 170 H109 V178 H91Z" fill="#d7262e"/></svg>'),ok:1,expl:"電柱に黒か白のステッカー（下に赤白のしまが付くことも）。マレーシア。"});
F("sign","sg",{svg:signSVG({kind:"none"}).replace("</svg>",'<rect x="30" y="72" width="140" height="52" fill="#1f7a4d" rx="14" stroke="#fff" stroke-width="3"/><text x="100" y="96" text-anchor="middle" font-size="15" font-weight="800" fill="#fff" font-family="sans-serif">Ang Mo Kio</text><text x="100" y="116" text-anchor="middle" font-size="13" font-weight="800" fill="#fff" font-family="sans-serif">Street 31</text></svg>'),ok:1,expl:"角が丸い緑の通りの板。シンガポール。"});
F("sign","sg",{svg:signSVG({kind:"none"}).replace("</svg>",'<rect x="52" y="48" width="96" height="96" fill="#fff" stroke="#777"/><path d="M100 58 L140 128 H60Z" fill="#fff" stroke="#d7262e" stroke-width="8" stroke-linejoin="round"/><text x="100" y="118" text-anchor="middle" font-size="30" font-weight="800" fill="#1b1b1b" font-family="sans-serif">!</text></svg>'),ok:1,expl:"道路標識が必ず四角い白い板の上に付く。シンガポール。"});

// 東アジアなど（追加）
F("sign","id",{svg:signSVG({kind:"none"}).replace("</svg>",'<path d="M74 62 L96 44 H128 V152 H74Z" fill="#f5c518" stroke="#1b1b1b" stroke-width="3"/><text x="101" y="76" text-anchor="middle" font-size="14" font-weight="800" fill="#1b1b1b" font-family="sans-serif">BDG</text><text x="101" y="108" text-anchor="middle" font-size="13" font-weight="800" fill="#1b1b1b" font-family="sans-serif">JKT 120</text><text x="101" y="132" text-anchor="middle" font-size="13" font-weight="800" fill="#1b1b1b" font-family="sans-serif">SMD 45</text></svg>'),ok:1,expl:"上の方が切れた黄色い道路標石に、町の略称が3つ。インドネシア。"});
F("sign","kr",{svg:signSVG({kind:"none"}).replace("</svg>",'<path d="M100 40 L154 78 V150 H46 V78Z" fill="#1f5fbf" stroke="#fff" stroke-width="4"/><path d="M100 70 L142 138 H58Z" fill="#fff" /><circle cx="100" cy="98" r="6" fill="#1b1b1b"/><path d="M100 104 V120 L90 134 M100 120 L112 134 M88 112 L112 110" stroke="#1b1b1b" stroke-width="6" fill="none" /></svg>'),ok:1,expl:"横断歩道の標識が、青い五角形。韓国。"});
F("sign","hk",{svg:signSVG({kind:"none"}).replace("</svg>",'<rect x="38" y="60" width="124" height="76" fill="#fff" stroke="#1b1b1b" stroke-width="8"/><text x="100" y="94" text-anchor="middle" font-size="22" font-weight="800" fill="#1b1b1b" font-family="sans-serif">中環</text><text x="100" y="122" text-anchor="middle" font-size="17" font-weight="800" fill="#1b1b1b" font-family="sans-serif">Central</text></svg>'),ok:1,expl:"白い四角に太い黒ふち、中国語と英語の標識。香港。"});
F("bollard","hk",{svg:bollardSVG({}).split("<defs><clipPath")[0]+'<rect x="78" y="92" width="44" height="120" fill="#f5c518" rx="8" stroke="#9a6d00"/><circle cx="100" cy="124" r="18" fill="#1f4fa8"/><path d="M108 116 L92 132 M92 118 V132 H106" stroke="#fff" stroke-width="5" fill="none" /></svg>',set:["hk","gb"],ok:1,expl:"黄色い柱に青い丸の矢印。香港の横断歩道でよく見る。"});

// 南アジア（追加）
F("sign","bt",{svg:signSVG({kind:"none"}).replace("</svg>",'<rect x="54" y="72" width="92" height="52" fill="#d7262e" stroke="#fff" stroke-width="3"/><text x="100" y="96" text-anchor="middle" font-size="14" font-weight="800" fill="#fff" font-family="sans-serif">འབྲུག</text><text x="100" y="116" text-anchor="middle" font-size="12" font-weight="800" fill="#fff" font-family="sans-serif">THIMPHU</text></svg>'),ok:1,expl:"町の名前が入った赤や青の板と、独特の文字（ゾンカ語）。ブータン。"});
F("bollard","bt",{svg:bollardSVG({}).split("<defs><clipPath")[0]+[[4,206,30],[44,190,27],[82,177,23],[116,166,19],[145,157,16],[170,150,13],[191,144,10]].map(([x,y,w])=>`<path d="M${x} ${y-w*.9} L${x+w} ${y-w*1.05} L${x+w*1.05} ${y-w*.2} L${x+w*.08} ${y}Z" fill="#f4f4f2" stroke="#8a857a" stroke-width="2"/>`).join("")+'</svg>',ok:1,expl:"曲がる山道に白い石のかたまりが並ぶ（ガードレールはまれ）。ブータン。"});
F("bollard","np",{svg:bollardSVG({}).split("<defs><clipPath")[0]+'<rect x="86" y="92" width="28" height="120" fill="#f4f4f2" stroke="#555"/><rect x="86" y="92" width="28" height="18" fill="#d7262e" /><rect x="86" y="128" width="28" height="14" fill="#1b1b1b" /><rect x="86" y="160" width="28" height="14" fill="#1b1b1b" /><rect x="86" y="192" width="28" height="14" fill="#1b1b1b" /></svg>',ok:1,expl:"白黒のしまで、上が赤いコンクリートのボラード。ネパール。"});
F("sign","in",{svg:signSVG({kind:"none"}).replace("</svg>",'<rect x="36" y="66" width="128" height="64" fill="#fff" stroke="#1b1b1b" stroke-width="3"/><text x="100" y="92" text-anchor="middle" font-size="20" font-weight="800" fill="#1b1b1b" font-family="sans-serif">दिल्ली</text><text x="100" y="118" text-anchor="middle" font-size="17" font-weight="800" fill="#1b1b1b" font-family="sans-serif">DELHI</text></svg>'),ok:1,expl:"文字の上に横線がつながるデーヴァナーガリー文字と英語。インド（ヒンディー語）。"});

// 中央アジア（追加）
F("sign","kg",{svg:signSVG({kind:"none"}).replace("</svg>",'<rect x="74" y="52" width="52" height="100" fill="#fff" stroke="#555" stroke-width="3"/><path d="M74 52 H126 L100 86Z" fill="#d7262e" /><text x="100" y="126" text-anchor="middle" font-size="24" font-weight="800" fill="#1b1b1b" font-family="sans-serif">125</text></svg>'),ok:1,expl:"上に赤と白の三角の模様があるキロポスト。キルギスだけ。"});
F("sign","mn",{svg:signSVG({kind:"none"}).replace("</svg>",'<path d="M44 148 Q44 96 100 70 Q156 96 156 148Z" fill="#f4f4f2" stroke="#8a857a" stroke-width="3"/><rect x="90" y="116" width="20" height="32" fill="#c4512d" /><path d="M50 112 Q100 128 150 112" stroke="#8a857a" stroke-width="3" fill="none" /></svg>'),ok:1,expl:"白くて丸いゲル（移動式の家）がどこにでも見える。モンゴル。"});

// 西アジア・中国（追加）
F("sign","il",{svg:signSVG({kind:"none"}).replace("</svg>",'<path d="M76 50 H124 L152 78 V118 L124 146 H76 L48 118 V78Z" fill="#d7262e" stroke="#fff" stroke-width="4"/><path d="M80 122 V84 Q80 78 86 78 V100 H89 V72 Q95 66 98 72 V100 H101 V68 Q107 62 110 68 V100 H113 V76 Q119 70 122 76 V106 L132 96 Q140 96 136 104 L118 128 H90Z" fill="#fff" /></svg>'),ok:1,expl:"止まれの標識が文字ではなく「手のひら」の絵。イスラエル。"});
F("sign","jo",{svg:signSVG({kind:"none"}).replace("</svg>",'<rect x="40" y="70" width="120" height="56" fill="#fff" stroke="#555" stroke-width="2"/><path d="M52 80 L66 98 L52 116" stroke="#d7262e" stroke-width="11" fill="none" /><path d="M102 80 L116 98 L102 116" stroke="#d7262e" stroke-width="11" fill="none" /></svg>'),ok:1,expl:"白地に赤い矢印のシェブロン。ヨルダン（イスラエルは黒地に白）。"});
F("sign","jo",{svg:signSVG({kind:"none"}).replace("</svg>",'<rect x="30" y="80" width="140" height="36" fill="#fff" rx="4" stroke="#333" stroke-width="3"/><rect x="30" y="80" width="22" height="36" fill="#2e8b57" /><text x="112" y="106" text-anchor="middle" font-size="22" font-weight="800" fill="#1b1b1b" font-family="sans-serif">12-3456</text></svg>'),ok:1,expl:"タクシーなどのナンバーの左に緑の帯。中東ではヨルダンだけ。"});
F("sign","om",{svg:signSVG({kind:"none"}).replace("</svg>",'<rect x="40" y="70" width="120" height="56" fill="#1b1b1b" stroke="#555" stroke-width="2"/><path d="M52 80 L66 98 L52 116" stroke="#f5c518" stroke-width="7" fill="none" /><path d="M72 80 L86 98 L72 116" stroke="#f5c518" stroke-width="7" fill="none" /><path d="M92 80 L106 98 L92 116" stroke="#f5c518" stroke-width="7" fill="none" /><path d="M112 80 L126 98 L112 116" stroke="#f5c518" stroke-width="7" fill="none" /><path d="M132 80 L146 98 L132 116" stroke="#f5c518" stroke-width="7" fill="none" /></svg>'),ok:1,expl:"黒地に黄色の矢印がとても多く並ぶシェブロン。オマーン。"});
F("sign","qa",{svg:signSVG({kind:"none"}).replace("</svg>",'<rect x="30" y="80" width="140" height="36" fill="#fff" rx="4" stroke="#333" stroke-width="3"/><rect x="30" y="80" width="22" height="36" fill="#7a1830" /><text x="112" y="106" text-anchor="middle" font-size="22" font-weight="800" fill="#1b1b1b" font-family="sans-serif">123456</text></svg>'),ok:1,expl:"長い白いナンバーの左にえび茶色の帯。カタール。"});
F("sign","qa",{svg:signSVG({kind:"none"}).replace("</svg>",'<rect x="40" y="70" width="120" height="56" fill="#1f5fbf" stroke="#555" stroke-width="2"/><path d="M52 80 L66 98 L52 116" stroke="#fff" stroke-width="11" fill="none" /><path d="M102 80 L116 98 L102 116" stroke="#fff" stroke-width="11" fill="none" /></svg>'),ok:1,expl:"青地に白い矢印のシェブロン（赤地もある）。カタール。"});
F("pole","lb",{svg:poleSVG({arm:"none",trans:false,pole:"#b98a10"}).replace("</svg>",'<path d="M86 212 L96 30 H104 L114 212" stroke="#f5c518" stroke-width="4" fill="none"/><path d="M95 50 L107 76 L92 100 L110 126 L89 152 L113 180 L87 206" stroke="#f5c518" stroke-width="3" fill="none"/></svg>'),ok:1,expl:"黄色く塗られた金属の網目の電柱。レバノン。"});
F("sign","cn",{svg:signSVG({kind:"none"}).replace("</svg>",'<rect x="30" y="74" width="140" height="46" fill="#1f4fa8" rx="4" stroke="#fff" stroke-width="3"/><text x="100" y="105" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" font-family="sans-serif">京A·12345</text></svg>'),ok:1,expl:"青い地に白い字のナンバー。中国本土。"});

// 詳細編用に保存だけしておく情報
const N=window.REGION_NOTES;
N.vn=["電柱の腕金：南部（メコンデルタ・東南部）＝三角の腕と、てっぺんにがいし／北部と中部の多く＝逆台形／中北部・中部の一部＝3段の腕／中部高原など＝山形と三角","メコンデルタ：水路と小さな橋、水ぎわのヤシ／紅河デルタ：田んぼと水路、水ぎわの木は少ない／北部・中部：石灰岩の山","南東部と中部高原の一部：ゴム林。中部高原：赤い土、コーヒーとコショウ","フーコック島：赤い未舗装路と中央分離帯の広い道／ハロン湾：海に浮かぶ石灰岩の島／モンカイ：中国風の看板"];
N.bd=["チッタゴン（シタクンド）：海岸の船の解体場","シレット：茶畑（スリモンゴル・モウルビバザール）","ラクシュミプル・ノアカリ・ボラ：大豆畑","セント・マーチン島：リキシャだけ、コンクリートの道"];
N.bt=["ゲレフ：平らな土地とヤシのような木、赤以外のナンバーが多い。北に高い山"];
N.kh=["撮影はプノンペン・シェムリアップ・バッタンバンのまわりが多い。画質の悪いカメラは南西半分だけ","田んぼ：中央の低い平野／北東：畑が少なく自然の草木、少し丘／南西：丘と低い山、海ぞいは人が多い","白い砂の土：プノンペンとその南東／タイ国境の近く：北に山なみ、赤い土","ゴム：プノンペンの北東（7号線・71号線）、バンルン周辺、ペチュレダ周辺（オレンジの土）","赤白しまの三角のボラード・赤茶の広い路肩・アブラヤシ：4号線（シアヌークビル方面）","シアヌークビル：中国語の看板が多い／シェムリアップ：アンコールワット"];
N.in=["ラダック：チベット文字、レーは標高3,600m以上","北部の平野：ヒンディー語、赤レンガの建物","南部：ラテライトの壁、平たい瓦、黄色い水タンク","ジョードプル：青い家／ゴア・ケララ：急な屋根と高いヤシ／アッサム：竹と高床の家／タール砂漠：砂丘とトゲのある低木","黄色い四角いシール＝ウッタル・プラデーシュ／番号付きの黄色い札＝チャンディーガル","リキシャ：上が黄色で下が緑は北に多い、全部黄色なら南"];
N.id=["電話の市外局番で地域が分かる","プルタミナ（ガソリンスタンド）の番号：1x〜5xは北から南、6xはカリマンタン、7xはスラウェシ","曲がった屋根：ミナンカバウ（西スマトラ）、バタック（北スマトラ）、トンコナン（南スラウェシ）／とがった高い屋根：スンバ","田んぼ＝ジャワ、アブラヤシ＝スマトラとカリマンタン、茶＝西ジャワ"];
N.kz=["季節：西部と中部は夏、北東部は秋、南東部は冬","電話の市外局番は東から西へ、3つの横の列で並ぶ／ナンバーの地域番号はアルファベット順","北部：シラカバの林と緑の畑／北西部（アクモラ・コスタナイ）：広い緑の草原／南西部：砂と低い木の砂漠","南東部（アルマティの東）：雪の山と雪／東カザフスタン州：丘と森、秋の色／セメイ：松林","キジルオルダ：シルダリヤ川ぞいの田んぼ／パブロダル：ひまわり畑／トルキスタン：綿花畑／カスピ海北岸：石油の採掘機","電柱の下の塗り分けで州や町が分かる（例：西カザフスタン州＝赤・白・黒、アティラウ州＝青・白・黒）"];
N.kr=["北東と南西の内陸：道ぞいに山","済州島：黒い火山の土と石垣、ススキ／牛島：黒い石垣と畑","電話の市外局番の最初の数字で地域が分かる"];
N.la=["撮影はビエンチャン・バンビエン・ルアンパバーン・サワンナケート・パクセーの5か所だけ","ビエンチャン以外では銀色の撮影車（屋根にラック）が映る","ルアンパバーン：メコン川と低い山、ヤシ、古い寺やフランス時代の建物。裏が青い標識はここだけ","バンビエン：ごつごつした山なみ、観光の看板が多い／ビエンチャン：撮影車が映らない、450号線はコンクリートの道","サワンナケート：とても平ら、少し赤い土／パクセー：赤い土、乾いた草木と丘、メコン川の長い橋"];
N.my=["キャメロンハイランド：茶畑と温室／サラワク：柱に巻きつくコショウ／ペルリスではアブラヤシがとても少ない","田んぼ：ペルリス・クダ・ペナン本土／イポー周辺：すず鉱山の跡の池と白い砂の山","ジャウィ文字の看板：半島北部の州とジョホール。黄色い看板ならジョホール"];
N.mn=["撮影は大きな道と大きな町だけ。ウランバートルから外へ向かって撮影していることが多い","屋根のラックにゴムが付いていれば西、空なら東","北部：草原の中にカラマツの林／東部：平らな広い草原と土の道／南部：マンダルゴビの南と東に砂漠","南西部：粗い土にまばらな草と低い木／西部：乾いた岩山、湖や川が多い","雪：ウランバートルのまわりとダルハン／秋のオレンジの草木：ルンからハトガルの間","チョイル道路：砂漠の舗装路で、線路が並んで走る"];
N.ph=["トライシクルの屋根に段があれば北、平らなら南／モトレラ（後ろにベンチ）は北ミンダナオ／黒く丸い車のようなトライシクルはパラワン","バナナ園＝ダバオ、パイナップル＝ブキドノンと南コタバト、サトウキビ＝ネグロス、棚田＝イフガオ、チョコレートヒルズ＝ボホール","唐辛子のような形の電柱：ルソン北部の山（バギオ周辺）"];
N.ru=["チェチェンとカラチャイ・チェルケスにはGen4の撮影車の画像がない","2016〜2019年夏の右に大きく傾いたアンテナ＝トヴェリかノヴゴロド","ダゲスタン：4月に緑が濃い、白い石灰岩の家"];
N.lk=["タミル語だけの看板なら北部、シンハラ語だけなら南部","田んぼ：中北部・東部・南部（南西部は少ない）／茶：中央高地の南から南西／ヤシ：西部のクルネーガラ周辺"];
N.tw=["電柱の青い札の英字：A〜Cが北、Vに近いほど南（50×80kmの区画）","電話の市外局番：02（台北）〜08（南）、北から南へ大きくなる。携帯は09","西部：平らな平野と畑／中央〜東：森の山／東海岸の撮影は花蓮〜台東の細長い谷が多い／宜蘭：北・西・南に山","ビンロウ（細いヤシ）：中部と南部の山、屏東は平地に整った列／ヤシ：南の海ぞい／茶畑：嘉義・南投・新竹・苗栗の山／養殖池：雲林〜高雄の海ぞい","桃園：赤レンガのマンション／白い粒の混じった舗装：東海岸","離島：金門（ふわっとした葉の並木と赤い土）、澎湖（ナンヨウスギの並木、青い路肩の線）、馬祖（丘とコンクリートの道）、緑島と蘭嶼（台東の沖）"];
N.th=["東部・東北部：田んぼ／東北部（イサーン）：キャッサバとサトウキビ、砂の土","南部の半島：アブラヤシ・ゴム・ヤシ／ドリアン：チャンタブリー・チュムポーン／パイナップル：プラチュワップキーリーカン","パンガー湾などアンダマン海側：石灰岩の塔／北部：森の山と谷","白い道路番号の柱：上の記号が黒なら県道"];
N.pk=["パンジャブ州（ラホール）：ナンバーの左が緑。撮影はほとんどラホール周辺"];
})();
