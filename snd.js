// 息抜き・麻雀・世界一周・VS演出の、専用のBGMと効果音。全部プログラムで合成している（GEO STUDY オリジナル）
// あとで曲のファイルに差し替えるときは、fx.js の FILES に名前を足して、se/ に mp3 を置く
(function(){
const FX=window.FX,{tone,noise,kick,hat}=FX.synth;
const mf=n=>440*Math.pow(2,(n-69)/12),T=(n,d,o)=>tone(mf(n),d,o);
const soft=(n,d,at,vol,type,lp)=>T(n,d,{type:type||"triangle",vol,at,attack:.01,lp:lp||2600});
const pluck=(n,at,vol)=>{T(n,.28,{type:"triangle",vol,at,attack:.002,lp:3200});T(n+12,.1,{type:"sine",vol:vol*.4,at,attack:.002})};
const shk=(at,v)=>noise(.035,{vol:v,at,from:8000,to:6500,type:"highpass"});
const tick=(at,v,hi)=>tone(hi?1900:1300,.03,{type:"sine",vol:v,at,attack:.001});
const seq=(str)=>str.trim().split(/\s+/).map(x=>x==="."?null:+x);

// ================= BGM =================
// 国ゴマ：速くて熱い。低音が強い（152BPM、Dm）
{const bass=[38,38,34,36],m=seq(`74 . 74 77 . 74 72 . 69 . 72 74 . . 69 72  70 . 70 74 . 70 69 . 65 . 67 69 . . . .  74 . 77 79 . 77 74 . 72 . 74 77 . 81 . 79  77 . 74 72 . 69 72 . 74 . . . . . . .`);
FX.addBgm("koma",{bpm:152,play(i,at,st){const s=i%16,b=Math.floor(i/16)%4,r=bass[b];if(s%4===0)kick(at,.42);if(s===4||s===12)noise(.12,{vol:.12,at,from:2300,to:1100,q:.6});if(s%2)hat(at,.03);
  T(r+(s%4===2?12:0),st*.9,{type:"sawtooth",vol:.12,at,lp:420});const n=m[i%64];if(n&&Math.floor(i/64)%2===0)T(n,st*1.5,{type:"square",vol:.03,at,lp:2600});if(Math.floor(i/64)%2&&s%2===0)T(r+24+[0,7,12,7][(s>>1)%4],st,{type:"square",vol:.022,at,lp:2400})}})}
// 国ぶっ飛ばし：明るく軽い、空を飛ぶ感じ（126BPM、C）
{const ch=[[60,64,67],[65,69,72],[62,65,69],[67,71,74]],m=seq(`76 . 79 . 84 . 83 79 . . 76 . 79 . . .  77 . 81 . 84 . 86 84 . . 81 . 77 . . .  74 . 77 . 81 . 79 77 . . 74 . 77 . . .  79 . 83 . 86 . 88 86 . 83 . 79 . . . .`);
FX.addBgm("toss",{bpm:126,play(i,at,st){const s=i%16,c=ch[Math.floor(i/16)%4];if(s===0||s===8)kick(at,.25);if(s===4||s===12)noise(.05,{vol:.05,at,from:3500,to:2500,q:1.5});if(s%4===2)shk(at,.02);if(s%8===0)soft(c[0]-24,st*5,at,.14,"sine");if(s%4===2)c.forEach(n=>soft(n,st*1.3,at,.022,"square",1800));const n=m[i%64];if(n)soft(n,st*2,at,.06)}})}
// ジオ・コンボ：考えごとのじゃまをしない、明るいパズル風（100BPM、F）
{const ch=[[53,57,60,64],[50,53,57,60],[55,58,62,65],[48,52,55,58]],m=seq(`72 . . 76 . . 77 . . . 76 . 72 . . .  74 . . 77 . . 76 . . . 74 . 69 . . .  70 . . 74 . . 77 . . . 74 . 70 . . .  72 . . 76 . . 79 . . . 76 . 72 . . .`);
FX.addBgm("geo",{bpm:100,play(i,at,st){const s=i%16,c=ch[Math.floor(i/16)%4];if(s===0||s===8)soft(c[0]-12,st*4,at,.14,"sine");if(s===4||s===12)tick(at,.025);if(s%4===2)c.slice(1).forEach(n=>soft(n,st*1.2,at,.02,"triangle",1500));const n=m[i%64];if(n)pluck(n,at,.04)}})}
// 国カード：落ち着いた作戦タイム（88BPM、Am）
{const ch=[[57,60,64,67],[53,57,60,64],[50,53,57,60],[52,56,59,62]],m=seq(`. . 76 . . 74 72 . . . 71 . 72 . . .  . . 72 . . 71 69 . . . 67 . 69 . . .  . . 74 . . 72 69 . . . 65 . 69 . . .  . . 71 . . 68 71 . . . 74 . 71 . . .`);
FX.addBgm("card",{bpm:88,play(i,at,st){const s=i%16,c=ch[Math.floor(i/16)%4];if(s===0||s===7||s===10)soft(c[0]-12,st*3,at,.15,"sine");if(s===4||s===12)tick(at,.03);if(s%4===2)shk(at,.014);if(s===0)c.forEach((n,k)=>soft(n,st*12,at+k*.03,.026,"triangle",1300));const n=m[i%64];if(n)pluck(n,at,.045)}})}
// 国つみ：のんびり、少しハラハラ（100BPM、G。高く積むと少し速い）
{const ch=[[55,59,62],[52,55,59],[48,52,55],[50,54,57]],m=seq(`71 . . 74 . . 79 . 78 . 74 . . . . .  71 . . 74 . . 76 . 74 . 71 . . . . .  72 . . 76 . . 79 . 76 . 72 . . . . .  74 . . 78 . . 81 . 78 . 74 . . . . .`);
FX.tension=0;FX.addBgm("tower",{bpm:()=>100+Math.min(30,FX.tension||0),play(i,at,st){const s=i%16,c=ch[Math.floor(i/16)%4];if(s%8===0)soft(c[0]-12,st*3,at,.15,"sine");if(s%8===4)c.forEach(n=>soft(n,st*1.2,at,.025,"triangle",1500));if(s%4===2)tick(at,.02,1);const n=m[i%64];if(n)pluck(n,at,.05)}})}
// 世界地図パズル：静かで考えやすい（72BPM、F）
{const ch=[[53,57,60,64],[50,53,57,60],[46,50,53,57],[48,52,55,58]],ar=[0,2,1,3,2,1,3,2];
FX.addBgm("puzzle",{bpm:72,play(i,at,st){const s=i%16,c=ch[Math.floor(i/16)%4];if(s===0){soft(c[0]-12,st*14,at,.12,"sine");c.forEach(n=>soft(n,st*15,at,.018,"sine"))}if(s%2===0)soft(c[ar[s>>1]]+24,st*3,at,.024,"sine")}})}
// 国の合体：かわいく軽い（116BPM、C）
{const ba=[48,45,41,43],m=seq(`79 . 76 79 . . 81 . 79 . 76 . 72 . . .  76 . 72 76 . . 79 . 76 . 72 . 69 . . .  77 . 74 77 . . 81 . 77 . 74 . 72 . . .  74 . 71 74 . . 77 . 79 . . . 79 . . .`);
FX.addBgm("merge",{bpm:116,play(i,at,st){const s=i%16,b=ba[Math.floor(i/16)%4];if(s%8===0)soft(b,st*2,at,.14,"sine");if(s%8===4)soft(b+7,st*2,at,.1,"sine");if(s%4===2){soft(b+16,st,at,.025);soft(b+19,st,at,.025)}if(s===6||s===14)tick(at,.025,1);const n=m[i%64];if(n)pluck(n,at,.048)}})}
// 国の麻雀：ちょっと中華風でゆったり（84BPM、五音音階のオリジナル）
{const m=seq(`69 . 72 74 . . 76 . 79 . 76 74 72 . . .  74 . 76 . 72 . 69 . 67 . 69 . . . . .  81 . 79 76 . . 74 . 76 . 79 . 76 . 74 72  69 . 72 . 74 . 72 . 69 . . . . . . .`),ba=[45,50,48,45];
FX.addBgm("mj",{bpm:84,play(i,at,st){const s=i%16,b=ba[Math.floor(i/16)%4];if(s===0||s===8)soft(b,st*5,at,.14,"sine");if(s===4||s===12){soft(b+12,st,at,.04);soft(b+19,st,at,.03)}if(s===0&&i%32===0)tone(980,.9,{type:"sine",vol:.02,at,attack:.002});if(s%8===6)tick(at,.03);const n=m[i%64];if(n){T(n,.5,{type:"triangle",vol:.055,at,attack:.002,lp:2800});T(n,.16,{type:"sawtooth",vol:.018,at,attack:.002,lp:3600});if(s%16===7)T(n+3,.06,{type:"triangle",vol:.03,at:at-.05<0?at:at-.05,attack:.002})}}})}
// 世界一周：時計を感じる。進むほど少しずつ速くなる（96〜140BPM、Em）
{const ba=[40,36,43,38],m=seq(`. . 71 . . . 76 . . . 74 . 71 . . .  . . 72 . . . 76 . . . 74 . 72 . . .  . . 71 . . . 74 . . . 79 . 78 . . .  . . 74 . . . 78 . . . 76 . . . . .`);
FX.prog=0;FX.addBgm("tour",{bpm:()=>96+44*(FX.prog||0),play(i,at,st){const s=i%16,b=ba[Math.floor(i/16)%4];if(s%4===0)tick(at,.05,s%8===0);if(s%8===0)kick(at,.2);if(s%4===2)soft(b+12,st*1.2,at,.07,"triangle",900);if(s===0)soft(b,st*6,at,.14,"sine");const n=m[i%64];if(n)pluck(n,at,.04)}})}

// ================= 効果音 =================
const bell=(f,at,v,d)=>{tone(f,d||.5,{type:"sine",vol:v,at,attack:.002});tone(f*2.76,(d||.5)*.4,{type:"sine",vol:v*.35,at,attack:.001})};
const up=(ns,at,gap,v)=>ns.forEach((n,i)=>pluck(n,at+i*gap,v));
const S={
 pick:()=>tone(900,.04,{type:"triangle",vol:.08}),
 win:()=>{up([72,76,79,84],0,.1,.13);[60,64,67].forEach(n=>soft(n,.9,.4,.05))},
 lose:()=>{[67,64,60].forEach((n,i)=>soft(n,.3,i*.16,.09))},
 count:()=>tone(660,.09,{type:"triangle",vol:.13}),go:()=>{tone(990,.2,{type:"triangle",vol:.15});tone(1320,.25,{type:"sine",vol:.07,at:.02})},
 // 国ゴマ
 launch:()=>{noise(.32,{vol:.2,from:900,to:6500,q:1.6});tone(300,.3,{type:"triangle",vol:.08,slide:3})},                     // シュン
 clash:k=>{const v=.05+.1*k;bell(2100+Math.random()*700,0,v,.28);bell(3300+Math.random()*500,.004,v*.5,.18);noise(.04,{vol:v*1.2,from:6000,to:3000,q:1})}, // キィン
 crack:()=>{noise(.07,{vol:.2,from:2600,to:700,q:.7});noise(.11,{vol:.13,at:.04,from:1500,to:350,q:.8});tone(170,.1,{type:"triangle",vol:.12,slide:.6})}, // バキッ
 spinup:()=>{tone(260,1.5,{type:"triangle",vol:.09,slide:4.2,attack:.1});tone(263,1.5,{type:"sine",vol:.08,slide:4.2,attack:.1})},
 special:()=>{noise(.5,{vol:.14,from:500,to:7000,q:1});[62,69,74,81].forEach((n,i)=>soft(n,.35,i*.05,.09,"sawtooth",2400))},
 // 国ぶっ飛ばし
 boing:()=>{tone(170,.34,{type:"triangle",vol:.2,slide:3.4});tone(340,.2,{type:"sine",vol:.08,at:.05,slide:2})},              // ビヨン
 land:()=>{tone(95,.16,{type:"sine",vol:.2,slide:.55});noise(.08,{vol:.06,from:500,to:120,type:"lowpass"})},
 bomb:()=>{noise(.35,{vol:.22,from:900,to:70,q:.4,type:"lowpass"});tone(80,.25,{type:"sine",vol:.2,slide:.5})},                // ボフッ
 banana:()=>tone(520,.26,{type:"sine",vol:.14,slide:2.4}),balloon:()=>{tone(420,.16,{type:"sine",vol:.13,slide:1.5});tone(630,.2,{type:"sine",vol:.09,at:.1,slide:1.3})},
 wind:()=>noise(.7,{vol:.14,from:400,to:2600,q:2}),magnet:()=>{tone(330,.35,{type:"triangle",vol:.12,slide:.5})},rock:()=>{noise(.08,{vol:.2,from:900,to:200,q:.7});tone(120,.1,{type:"triangle",vol:.15,slide:.6})},
 eagle:()=>{tone(1500,.18,{type:"triangle",vol:.07,slide:.7});tone(1650,.22,{type:"triangle",vol:.07,at:.18,slide:.6})},rocket:()=>{noise(.6,{vol:.18,from:300,to:4500,q:.8});tone(130,.5,{type:"sawtooth",vol:.06,slide:3,lp:1500})},
 wave:()=>noise(.5,{vol:.14,from:2600,to:500,q:.6}),star:()=>up([84,88,91,96],0,.05,.08),
 // 国カード
 card:()=>noise(.11,{vol:.17,from:2500,to:6500,q:.9}),                                                                        // シャッ
 field:()=>up([72,79,84],0,.06,.09),ally:()=>up([67,71,74,79],0,.07,.09),cont:()=>{up([60,64,67,72,76,79],0,.06,.1);soft(48,.8,0,.12,"sine")},
 crit:()=>{noise(.12,{vol:.18,from:8000,to:2500,q:.8});up([84,83,88,91],.06,.05,.1)},people:()=>{[62,65,69,74].forEach((n,i)=>soft(n,.4,i*.09,.09))},
 // 国つみ
 put:()=>{tone(430,.06,{type:"triangle",vol:.17,slide:.7});noise(.03,{vol:.08,from:1800,to:900,q:1})},turn:()=>tone(1500,.03,{type:"triangle",vol:.09}),
 fall:()=>{for(let i=0;i<9;i++){const at=i*.07+Math.random()*.03;noise(.06,{vol:.09,at,from:1300-i*80,to:300,q:.8});tone(240-i*14,.07,{type:"triangle",vol:.07,at,slide:.7})}}, // ガラガラ
 // パズル・合体
 fit:()=>{tone(1250,.04,{type:"triangle",vol:.15});tone(1880,.06,{type:"sine",vol:.09,at:.03})},clap:()=>{for(let i=0;i<14;i++)noise(.05,{vol:.05,at:i*.07+Math.random()*.05,from:2200,to:1200,q:1.2})},
 plop:()=>tone(340,.09,{type:"sine",vol:.15,slide:.6}),pop:lv=>{const f=880*Math.pow(.88,lv||0);tone(f,.13,{type:"sine",vol:.2,slide:1.7});noise(.02,{vol:.07,from:3000,to:1500})},
 // 麻雀
 tile:()=>{tone(1750,.025,{type:"triangle",vol:.13});noise(.02,{vol:.12,from:4200,to:2200,q:1.5})},
 pon:()=>{T(69,.14,{type:"sawtooth",vol:.08,lp:1500});T(69,.22,{type:"triangle",vol:.12,at:.02})},riichi:()=>{T(76,.16,{type:"triangle",vol:.13});T(81,.4,{type:"triangle",vol:.13,at:.16})},ron:()=>{T(81,.12,{type:"triangle",vol:.14});T(76,.12,{type:"triangle",vol:.14,at:.11});T(84,.5,{type:"triangle",vol:.14,at:.22})},
 gong:()=>{[98,146,203,311,422].forEach((f,i)=>tone(f,2.6-i*.3,{type:"sine",vol:.16/(1+i*.45),attack:.01}));noise(1.4,{vol:.06,from:2200,to:200,q:.4})},                // 銅鑼
 yaku:()=>up([69,74,76,81],0,.09,.12),
 // 世界一周
 ok:()=>tone(1320,.09,{type:"triangle",vol:.15}),ng:()=>tone(150,.15,{type:"square",vol:.07,lp:700}),area:()=>up([67,72,76,79,84],0,.07,.11),
 // VS演出
 zuba:()=>noise(.28,{vol:.28,from:6500,to:500,q:.8}),gakin:()=>{bell(1300,0,.16,.7);bell(1960,.005,.11,.5);noise(.09,{vol:.28,from:5000,to:900,q:.6});tone(90,.3,{type:"sine",vol:.3,slide:.5})},
 vs:()=>{[45,52,57].forEach(n=>T(n,1,{type:"sawtooth",vol:.09,lp:1500,attack:.01}));kick(0,.6);T(76,.8,{type:"triangle",vol:.08,at:.06})},
 hap:()=>{up([76,79,76,79,84],0,.08,.12)}
};
FX.SND=new Proxy(S,{get:(o,k)=>(...a)=>{try{o[k]&&o[k](...a)}catch(e){}}});
})();
