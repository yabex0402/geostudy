// 地球儀の絵（SVG）を作る：node globe.js 地図ID 出力.svg  → 答えの国を赤、まわりをクリーム色で描き、赤いピンを立てる
const fs=require("fs"),path=require("path");
const d3=require("d3-geo"),topo=require("topojson-client");
const [,,mid,out]=process.argv;
const T=JSON.parse(fs.readFileSync(path.join(__dirname,"../../countries-50m.json")));
const obj=T.objects[Object.keys(T.objects).find(k=>/countr/.test(k))||Object.keys(T.objects)[0]];
const fc=topo.feature(T,obj);
const tgt=fc.features.find(f=>String(f.id).padStart(3,"0")===String(mid).padStart(3,"0"));
const S=900,C=[S/2,S/2];
let cen=[0,0];if(tgt)cen=d3.geoCentroid(tgt);
const Z=Number(process.argv[4]||2.2); // 拡大（1で地球全体）
const proj=d3.geoOrthographic().scale(S*0.46*Z).translate([C[0],C[1]+S*0.06]).rotate([-cen[0],-cen[1]]).clipAngle(90);
const p=d3.geoPath(proj);
const NAVY="#1b2c47",SEA="#2c4a72",LAND="#f6f1e4",LINE="#1d2630",RED="#e6483e";
let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">`;
s+=`<defs><clipPath id="c"><circle cx="${C[0]}" cy="${C[1]}" r="${S*0.46}"/></clipPath></defs>`;
s+=`<circle cx="${C[0]}" cy="${C[1]}" r="${S*0.46+12}" fill="${LINE}"/><g clip-path="url(#c)"><rect width="${S}" height="${S}" fill="${SEA}"/>`;
s+=`<path d="${p({type:"Sphere"})}" fill="${SEA}"/>`;
s+=`<path d="${p(d3.geoGraticule10())}" fill="none" stroke="#3a5a85" stroke-width="1"/>`;
for(const f of fc.features){if(f===tgt)continue;const d=p(f);if(d)s+=`<path d="${d}" fill="${LAND}" stroke="${LINE}" stroke-width="1.2"/>`}
if(tgt){const d=p(tgt);if(d)s+=`<path d="${d}" fill="${RED}" stroke="${LINE}" stroke-width="2"/>`;
  const [x,y]=proj(cen);const k=1.6;  // ピン
  s+=`<g transform="translate(${x},${y}) scale(${k})"><path d="M0 0 C -6 -14 -18 -20 -18 -34 A18 18 0 1 1 18 -34 C 18 -20 6 -14 0 0Z" fill="${RED}" stroke="${LINE}" stroke-width="3"/><circle cx="0" cy="-34" r="7" fill="#fff"/></g>`}
s+=`</g></svg>`;fs.writeFileSync(out,s);console.log(tgt?String(d3.geoArea(tgt)):"0");
