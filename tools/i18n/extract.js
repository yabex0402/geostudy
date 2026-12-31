// 日本語の文字列を全部ぬき出す（翻訳の辞書のもと）
const fs=require('fs'),path=require('path');
const acorn=require('acorn'),walk=require('acorn-walk');
const ROOT=path.resolve(__dirname,'../..');
const JP=/[\u3040-\u30ff\u3400-\u9fff\uff01-\uff5e]/; const JPS=/[\u3040-\u30ff\u3400-\u9fff]/;
const keys=new Map();
function add(k,f){k=k.replace(/\s+/g,' ').trim();if(!k||!JPS.test(k))return;if(k.length>400)return;if(!keys.has(k))keys.set(k,new Set());keys.get(k).add(f)}
function seg(s,f){ // s: 文字列（\u0001n\u0001 が式の場所）
  // タグの属性の中の日本語
  s.replace(/<[^>]*>/g,t=>{t.replace(/\b(?:placeholder|title|aria-label|alt|content|data-tip)\s*=\s*(["'])(.*?)\1/g,(_,q,v)=>{proc(v,f)});return ''});
  for(const part of s.split(/<[^>]*>/))proc(part,f);
}
function proc(part,f){
  for(const line of part.split(/\n/)){
    let t=line.replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').trim(); if(!JPS.test(t))continue;
    // 端の式は外す（「${n}か国」→「{0}か国」はそのまま）
    let i=0;const m={};t=t.replace(/\u0001(\d+)\u0001/g,(_,n)=>{if(!(n in m))m[n]=i++;return '{'+m[n]+'}'});
    add(t,f);
  }
}
function doJS(file,src){
  let ast;try{ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'script',allowHashBang:true,allowReturnOutsideFunction:true})}catch(e){try{ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'module'})}catch(e2){console.error('PARSE FAIL',file,e2.message);return}}
  walk.full(ast,n=>{
    if(n.type==='Literal'&&typeof n.value==='string'&&JPS.test(n.value))seg(n.value,file);
    else if(n.type==='TemplateLiteral'){let s='';n.quasis.forEach((q,i)=>{s+=q.value.cooked??q.value.raw;if(i<n.expressions.length)s+='\u0001'+i+'\u0001'});if(JPS.test(s))seg(s,file)}
  });
}
function doHTML(file,src){
  src=src.replace(/<style[\s\S]*?<\/style>/g,'').replace(/<script([^>]*)>([\s\S]*?)<\/script>/g,(_,a,b)=>{if(b.trim())doJS(file+'#inline',b);return ''}).replace(/<!--[\s\S]*?-->/g,'');
  seg(src,file);
}
function doJSON(file,src){const o=JSON.parse(src);(function w(v){if(typeof v==='string')seg(v,file);else if(Array.isArray(v))v.forEach(w);else if(v&&typeof v==='object')Object.values(v).forEach(w)})(o)}
function walkDir(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name),r=path.relative(ROOT,p);if(e.isDirectory()){if(['.git','lib','flags1','flags2','bg','se','lang'].includes(e.name))continue;walkDir(p)}else{if(r==='flags.js'||r.startsWith('lang/'))continue;const s=fs.readFileSync(p,'utf8');if(r.endsWith('.js'))doJS(r,s);else if(r.endsWith('.html'))doHTML(r,s);else if(r.endsWith('.json')&&r!=='manifest.json'&&!/countries|japan-pref/.test(r))doJSON(r,s)}}}
walkDir(ROOT);
const out=[...keys].map(([k,f])=>({k,f:[...f]}));
fs.writeFileSync(path.join(__dirname,'keys.json'),JSON.stringify(out,null,0));
const tot=out.reduce((t,x)=>t+x.k.length,0);console.log('keys',out.length,'chars',tot);
const byF={};for(const x of out)for(const f of x.f){byF[f]=(byF[f]||0)+x.k.length}
console.log(Object.entries(byF).sort((a,b)=>b[1]-a[1]).slice(0,40).map(e=>e.join(':')).join('  '));
