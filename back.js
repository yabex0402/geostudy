// 後ろ面の見た目が違うと分かっているボラードは、「前」と「後ろ」の2本を並べる（memo.js のあと、app.js より前に読み込む）
(function(){
const base=window.FEAT_DRAW.bollardSVG({}).split("<defs><clipPath")[0];
const W="#fbfbf8",edge='stroke="#555" stroke-width="1"';
const dots=(ys,r,fill)=>ys.map(y=>`<circle cx="100" cy="${y}" r="${r}" fill="${fill}" ${edge}/>`).join("");
const sub=(s,re,to)=>{if(!re.test(s))console.warn("後ろ面を作れません",re);return s.replace(re,to)};
const fill=(s,from,to)=>sub(s,new RegExp(`fill="${from}"[^>]*/>`),`fill="${to}" ${edge}/>`);
// [国, 後ろ面の作り方, 解説に足す一言]
const B={
  kr:[p=>fill(p,"#f2c200","#9aa0a6")],
  es:[p=>sub(p,/<rect x="96" y="90"[^>]*\/>/,dots([96,112],5,W))],
  gb:[p=>fill(p,"#d7262e","#e4eaf0")],
  it:[p=>fill(p,"#d7262e",W)],
  fi:[p=>sub(p,/<rect x="96.5"[^>]*\/>/,dots([83,97],3.3,W))],
  pl:[p=>fill(p,"#ff8a80",W)],
  be:[p=>fill(p,"#f5b800",W)],
  cz:[p=>sub(p,/(<rect x="94"[^>]*\/>){2}/,`<rect x="94" y="84" width="12" height="14" fill="${W}" ${edge}/>`)],
  hu:[p=>fill(p,"#d7262e",W),"後ろは白の反射板。"],
  ee:[p=>sub(p,/<rect x="96.5"[^>]*\/>/,dots([87,100],3.3,W))],
  lt:[p=>fill(p,"#f5820f",W)],
  gr:[p=>fill(p,"#d7262e",W)],
  lv:[p=>sub(sub(p,/<rect x="97.5"[^>]*\/>/,dots([86,98],2.6,W)),/<text[^>]*>9<\/text>/,""),"後ろは丸い反射板が2つ。"],
  at:[p=>fill(p,"#8f2226","#8d9196"),"（前はこい赤、後ろは灰色か黒）"],
  si:[p=>fill(p,"#ff2a2a",W),"後ろは白の反射板。"],
  cy:[p=>fill(p,"#d7262e",W),"後ろは白の反射板。"],
  au:[p=>fill(p,"#c0182a","#9aa0a6")]
};
// 同じ国にボラードが何種類かあるので、解説の目印で1つに決める
const KEY={"kr":"黄色の反射板","es":"白い点が2つ","gb":"前に赤、後ろに白","it":"前に赤・後ろに白","fi":"裏は点が2つ","pl":"前は赤、後ろは白","be":"黄色い四角の反射板","cz":"裏は白が1つ","hu":"前は赤（青も）","ee":"裏は丸2つ","lt":"前はオレンジ","gr":"前は赤、裏は白","lv":"反射板の下に数字","at":"こい赤か灰色","si":"明るい赤","cy":"三角柱","au":"前に赤い反射板"};
const tag=(x,t)=>`<rect x="${x-24}" y="24" width="48" height="22" rx="11" fill="#1b2440"/><text x="${x}" y="40" text-anchor="middle" font-size="13" font-weight="900" fill="#fff" font-family="sans-serif">${t}</text>`;
for(const f of window.FEAT){
  const d=f.m==="bollard"&&B[f.a]&&f.expl.includes(KEY[f.a])&&B[f.a];if(!d)continue;
  if(!f.svg.startsWith(base)){console.warn("後ろ面を作れません",f.a);continue}
  const front=f.svg.slice(base.length,-"</svg>".length),back=d[0](front);
  f.svg=`${base}<g transform="translate(-45 0)">${front}</g><g transform="translate(45 0)">${back}</g>${tag(55,"前")}${tag(145,"後ろ")}</svg>`;
  if(d[1])f.expl+=d[1];
}
})();
