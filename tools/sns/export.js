// サイトのデータから、ショート動画に使う国の情報を書き出す（node export.js → data.json と flags/*.svg）
const fs=require("fs"),path=require("path"),R=path.join(__dirname,"../../");
global.window={FEAT:[]};
for(const f of ["data.js","memo.js","trivia.js","flags.js","lang/en.js"])require(R+f);
const D=window.I18N_DICT,M=window.MEMO.flag,T=window.TRIVIA,F=window.FLAGS;
const en=new Intl.DisplayNames(["en"],{type:"region"});
fs.mkdirSync(path.join(__dirname,"flags"),{recursive:true});
const out=[];
for(const [cc,mid,ja,reg] of window.COUNTRIES){
  if(!F[cc]||!M[cc])continue;
  fs.writeFileSync(path.join(__dirname,"flags",cc+".svg"),F[cc]);
  let n=cc.length===2?en.of(cc.toUpperCase()):ja;
  out.push({cc,mid,reg,ja,en:n,memo_ja:M[cc],memo_en:D[M[cc]]||"",tri_ja:(T[cc]||[]),tri_en:(T[cc]||[]).map(t=>D[t]||"")});
}
fs.writeFileSync(path.join(__dirname,"data.json"),JSON.stringify(out,null,0));
console.log(out.length,"countries");
