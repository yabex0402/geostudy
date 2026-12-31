const fs=require('fs'),vm=require('vm');const R=require('path').resolve(__dirname,'../..')+'/';
const ctx={window:{},console,document:{createElement:()=>({})}};ctx.window.window=ctx.window;vm.createContext(ctx);
for(const f of ['data.js','feat.js','feat-as.js','feat-eu.js','feat-am.js','feat-oc.js','feat-af.js']){try{vm.runInContext(fs.readFileSync(R+f,'utf8'),ctx,{filename:f})}catch(e){console.error(f,e.message)}}
const W=ctx.window;const C=W.COUNTRIES||W.DATA;console.log(Object.keys(W).join(' '));
const names=C.map(r=>[r[0],r[2]]).filter(x=>x[1]);
const items=W.FEAT;console.log('items',items.length,'country',names.length);
// 解説で名前が出る国
const alias={"米国":"us","英国":"gb"};
const neg=/(ない|まれ|少ない|除く|以外|ちがう|違う|ではなく|でなく|と違|と異な|には無|と区別|見分け|まちがえ|間違え)/;
let out=[];
for(const it of items){const e=it.expl||"";if(!e)continue;const found=new Map();
  for(const [a,ja] of names){let i=e.indexOf(ja);while(i>=0){const after=e.slice(i+ja.length,i+ja.length+14);const before=e.slice(Math.max(0,i-2),i);found.set(a,(found.get(a)||[]).concat(after));i=e.indexOf(ja,i+1)}}
  // 長い名前に含まれる短い名前（例：ニジェール/ナイジェリア、ギニア/パプアニューギニア）をのぞく
  const miss=[];for(const [a,afters] of found){if(it.set.includes(a))continue;const ja=names.find(x=>x[0]===a)[1];if(names.some(([b,jb])=>b!==a&&jb.includes(ja)&&found.has(b)&&e.includes(jb)&&e.split(jb).join('').indexOf(ja)<0))continue;miss.push({a,ja,ctx:afters.join('|'),neg:afters.some(x=>neg.test(x))})}
  if(miss.length)out.push({m:it.m,a:it.a,set:it.set,expl:e,miss})}
fs.writeFileSync(require('path').join(__dirname,'miss.json'),JSON.stringify(out,null,1));
console.log('items with missing',out.length,'missing total',out.reduce((t,x)=>t+x.miss.length,0),'neg',out.reduce((t,x)=>t+x.miss.filter(m=>m.neg).length,0));
