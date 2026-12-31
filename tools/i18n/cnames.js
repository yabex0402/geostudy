const fs=require('fs'),vm=require('vm');const R=require('path').resolve(__dirname,'../..')+'/';
const ctx={window:{},console};ctx.window.window=ctx.window;vm.createContext(ctx);
for(const f of ['data.js','world.js','names-out.js'])vm.runInContext(fs.readFileSync(R+f,'utf8'),ctx);
const W=ctx.window,s=new Set();W.COUNTRIES.forEach(r=>s.add(r[2]));W.WORLDC.L.forEach(c=>s.add(c.ja));Object.values(W.NAMES_OUT).forEach(n=>s.add(n));
const pairs={};W.COUNTRIES.forEach(r=>pairs[r[2]]=r[0]);W.WORLDC.L.forEach(c=>pairs[c.ja]=pairs[c.ja]||c.a);
const byId={};W.WORLDC.L.forEach(c=>{if(c.id)byId[c.id]=c.a});W.COUNTRIES.forEach(r=>byId[r[1]]=r[0]);
Object.entries(W.NAMES_OUT).forEach(([id,n])=>{if(!pairs[n]&&byId[id])pairs[n]=byId[id]});
fs.writeFileSync('cnames.json',JSON.stringify([...s]));fs.writeFileSync('cpairs.json',JSON.stringify(pairs));
console.log(s.size,Object.keys(pairs).length,Object.keys(W.WORLDC.L[0]).join(','),[...s].filter(n=>!pairs[n]).join(' '));
