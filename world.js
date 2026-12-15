// 世界の国の一覧：data.js（収録国）にない国・地域を足したもの。出身国・世界一周・収集地図・地図パズルで使う
// [国コード, 地図ID, 日本語名, 地域, 1＝国ではない地域]。国旗は flags1・flags2 のファイル（flag-icons、MIT）
(function(){
const X=`va336バチカンeu md498モルドバeu gg831ガーンジーeu1
am051アルメニアas az031アゼルバイジャンas bh048バーレーンas bn096ブルネイas ir364イランas kw414クウェートas mv462モルディブas mm104ミャンマーas kp408北朝鮮as sa682サウジアラビアas sy760シリアas tj762タジキスタンas tl626東ティモールas tm795トルクメニスタンas uz860ウズベキスタンas ye887イエメンas
dz012アルジェリアaf ao024アンゴラaf bj204ベナンaf bf854ブルキナファソaf bi108ブルンジaf cm120カメルーンaf cv132カーボベルデaf cf140中央アフリカaf td148チャドaf km174コモロaf cg178コンゴ共和国af cd180コンゴ民主共和国af ci384コートジボワールaf dj262ジブチaf gq226赤道ギニアaf er232エリトリアaf et231エチオピアaf ga266ガボンaf gm270ガンビアaf gn324ギニアaf gw624ギニアビサウaf lr430リベリアaf ly434リビアaf mw454マラウイaf mr478モーリタニアaf ma504モロッコaf mz508モザンビークaf ne562ニジェールaf sc690セーシェルaf sl694シエラレオネaf so706ソマリアaf ss728南スーダンaf sd729スーダンaf tg768トーゴaf zm894ザンビアaf zw716ジンバブエaf sh654セントヘレナaf1 eh732西サハラaf1
ag028アンティグア・バーブーダna bs044バハマna bb052バルバドスna bz084ベリーズna cu192キューバna dm212ドミニカ国na gd308グレナダna ht332ハイチna hn340ホンジュラスna jm388ジャマイカna kn659セントクリストファー・ネイビスna lc662セントルシアna vc670セントビンセント・グレナディーンna ni558ニカラグアna sv222エルサルバドルna tt780トリニダード・トバゴna aw533アルバna1 ky136ケイマン諸島na1 vg092英領ヴァージン諸島na1 tc796タークス・カイコス諸島na1 ai660アンギラna1 ms500モントセラトna1 sx534シント・マールテンna1
fj242フィジーoc ki296キリバスoc mh584マーシャル諸島oc fm583ミクロネシア連邦oc nr520ナウルoc pw585パラオoc pg598パプアニューギニアoc ws882サモアoc sb090ソロモン諸島oc to776トンガoc tv798ツバルoc vu548バヌアツoc ck184クック諸島oc1 nu570ニウエoc1 nc540ニューカレドニアoc1 pf258仏領ポリネシアoc1
gy328ガイアナsa sr740スリナムsa ve862ベネズエラsa`.split(/\s+/).map(s=>{const m=/^([a-z]{2})(\d{3})(.+?)(eu|as|af|na|oc|sa)(1?)$/.exec(s);return [m[1],m[2],m[3],m[4],m[5]?1:0]});
// 収録国の中で、国ではない地域
const T=new Set("fo gi gl im je ax sj hk mo as au_ cx cc gu mp cw pr vi bm pm mq re fk".split(" "));
const NAME={xk:"XK"};
const L=window.COUNTRIES.map(c=>({a:c[0],id:NAME[c[0]]||c[1],ja:c[2],reg:c[3],t:T.has(c[0])?1:0,c:1})).concat(X.map(([a,id,ja,reg,t])=>({a,id,ja,reg,t})));
// 地図に形がない、または小さくて押しにくい国の場所
const PT={tv:[179.2,-8.52],va:[12.45,41.9],ki:[173,1.4],mv:[73.5,4.2],fm:[158.2,6.9],mh:[171.2,7.1],nr:[166.93,-.53],pw:[134.6,7.5],to:[-175.2,-21.2],ws:[-172.1,-13.7],sc:[55.45,-4.68],km:[43.3,-11.7],cv:[-23.6,15.1],gi:[-5.35,36.14],cx:[105.63,-10.49],cc:[96.83,-12.17],re:[55.53,-21.12],mq:[-61.02,14.64],sj:[15.65,78.22],mu:[57.55,-20.25],bm:[-64.75,32.3],pm:[-56.2,46.9],ax:[19.95,60.2]};
const SMALL=new Set("ad mc sm li mt sg hk mo gi cx cc je im cw vi gu mp as st lu mu re bm pm mq sj ax va gg bh bn mv tl_ cv km sc sh ag bb dm gd kn lc vc tt aw ky vg tc ai ms sx ki mh fm nr pw ws to tv ck nu vu_ pf".split(" "));
window.WORLDC={L,by:new Map(L.map(c=>[c.a,c])),PT,SMALL,RG:{eu:"ヨーロッパ",as:"アジア",af:"アフリカ",na:"北アメリカ・中米",sa:"南アメリカ",oc:"オセアニア"},
 // 国（地域をのぞく）。世界一周と地図パズルで使う
 get S(){return L.filter(c=>!c.t)}};
})();
