// リンク集・意見と不具合の受付・管理者の画面
(function(){
const GS=window.GS,$=id=>document.getElementById(id),{store,FX,escH}=GS,VER="1.8.6";
// ================= リンク集 =================
const LK=[
["GeoGuessr","本家","https://www.geoguessr.com/","#1f8a4c","ストリートビューの景色だけで、世界のどこかを当てる本家のゲーム。1日に無料で遊べる回数があります。",'<path d="M0 78q40-26 84-12t116-18v62H0z" fill="#3f9d5c"/><path d="M88 110L96 60h10l12 50z" fill="#5d6b7c"/><path d="M101 64v8M102 80v10M103 98v12" stroke="#ffcc33" stroke-width="3"/><path d="M150 18a17 17 0 0 0-17 17c0 13 17 33 17 33s17-20 17-33a17 17 0 0 0-17-17z" fill="#e8453c" stroke="#0f1a2c" stroke-width="3.500"/><circle cx="150" cy="35" r="6" fill="#fff"/>'],
["Plonk It","国の見分け方","https://www.plonkit.net/","#1f6fd0","国ごとの見分け方を、たくさんの写真でまとめた英語のサイト。1つの国をじっくり覚えたいときに。",'<path d="M30 104V58h54v46zM30 58l27-22 27 22z" fill="#fff" stroke="#0f1a2c" stroke-width="3.500" stroke-linejoin="round"/><path d="M110 24h60v72h-60z" fill="#ffcc33" stroke="#0f1a2c" stroke-width="3.500"/><path d="M120 40h40M120 54h40M120 68h26" stroke="#0f1a2c" stroke-width="4" stroke-linecap="round"/>'],
["GeoHints","ヒントの写真集","https://geohints.com/","#e07b14","ボラードや電柱、標識、車などを、種類ごとに世界じゅうの写真で見くらべられる英語のサイト。",'<g stroke="#0f1a2c" stroke-width="3.500"><path d="M34 104V40h16v64z" fill="#fff"/><path d="M34 52h16v12H34z" fill="#e8453c"/><path d="M86 104V34h16v70z" fill="#fff"/><path d="M86 46l16 8v12l-16-8z" fill="#22262e"/><path d="M138 104V40q8-10 16 0v64z" fill="#ffcc33"/><circle cx="146" cy="56" r="5" fill="#e8453c"/></g>'],
["GeoPinning","日本語の攻略メモ","https://geopinning.space/","#e8453c","日本語で読める攻略メモ。はじめての人向けの説明と、国ごとの手がかりがそろっています。",'<path d="M26 26l46-10 56 12 46-12v76l-46 12-56-12-46 10z" fill="#fff" stroke="#0f1a2c" stroke-width="3.500" stroke-linejoin="round"/><path d="M72 16v76M128 28v76" stroke="#0f1a2c" stroke-width="2.500" stroke-dasharray="5 5"/><circle cx="50" cy="56" r="8" fill="#e8453c" stroke="#0f1a2c" stroke-width="3"/><circle cx="100" cy="44" r="8" fill="#3aa58f" stroke="#0f1a2c" stroke-width="3"/><circle cx="150" cy="68" r="8" fill="#ffcc33" stroke="#0f1a2c" stroke-width="3"/>'],
["GeoTips","地域ごとのコツ","https://geotips.net/","#7a4fc4","大陸と地域ごとに、見分けるコツを文章と写真でまとめた英語のサイト。似た国のちがいを知りたいときに。",'<circle cx="100" cy="58" r="42" fill="#bfe0f2" stroke="#0f1a2c" stroke-width="3.500"/><path d="M74 40q16-14 28-4t-6 20-18 4zM104 62q18-6 26 8t-12 20-14-14z" fill="#3aa58f" stroke="#0f1a2c" stroke-width="2.500"/><path d="M130 88l28 22" stroke="#0f1a2c" stroke-width="9" stroke-linecap="round"/>'],
["Learnable Meta","遊びながら覚える","https://learnablemeta.com/","#14858b","本家のマップで遊びながら、その場所の見分け方を覚えられる英語のサイト。使うには、パソコンのブラウザに追加機能を入れます。",'<path d="M40 32h50q10 0 10 10v62q0-8-10-8H40zM160 32h-50q-10 0-10 10v62q0-8 10-8h50z" fill="#fff" stroke="#0f1a2c" stroke-width="3.500" stroke-linejoin="round"/><path d="M52 48h34M52 62h34M52 76h20" stroke="#14858b" stroke-width="5" stroke-linecap="round"/><path d="M118 74l10 10 20-26" fill="none" stroke="#e8453c" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>']];
$("lkG").innerHTML=LK.map(([n,k,u,c,d,a],i)=>`<a class="lk${i?"":" lk0"}" href="${u}" target="_blank" rel="noopener noreferrer" style="--lc:${c}"><svg viewBox="0 0 200 110" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${a}</svg><div><em>${k}</em><b>${n}</b><p>${d}</p><span>${u.replace(/^https:\/\/(www\.)?|\/$/g,"")}</span></div></a>`).join("");

// ================= 意見・不具合 =================
const KN={bug:"不具合",req:"要望",tr:"翻訳",etc:"その他"};let fk="bug";
const paintK=()=>document.querySelectorAll("#fbK button").forEach(b=>b.classList.toggle("on",b.dataset.k===fk));
function openF(){FX.SFX.tap();GS.toHome("fbk");$("fbM").textContent="";paintK()}
$("fbkBtn").onclick=openF;$("fbkB2").onclick=openF;
$("fbK").onclick=e=>{const b=e.target.closest("button");if(b){fk=b.dataset.k;FX.SFX.tap();paintK()}};
$("fbS").onclick=async()=>{const t=$("fbT").value.trim();if(t.length<5){$("fbM").textContent="5文字以上で書いてください";return}
  const wait=Math.ceil(((store.fbT||0)+180000-Date.now())/1000);if(wait>0){$("fbM").textContent=`続けて送るときは、あと${wait}秒待ってください`;return}
  $("fbS").disabled=true;$("fbM").textContent="送っています…";
  try{const {db,uid}=await GS.fb(),id=db.ref("fbk/m").push().key;
    await db.ref("fbk").update({["m/"+id]:{u:uid,n:(store.name||"ななし").slice(0,10),k:fk==="tr"?"etc":fk,t:(fk==="tr"?`[翻訳:${(window.I18N&&I18N.lang)||"ja"}] `:"")+t.slice(0,500),v:VER,ts:GS.TS()},["l/"+uid]:GS.TS()});
    store.fbT=Date.now();GS.save();$("fbT").value="";$("fbM").textContent="送りました。ありがとうございます！";GSX.toast("送りました。ありがとうございます！","✉️")}
  catch(e){$("fbM").textContent=/PERMISSION/i.test(String(e))?"続けて送れるのは3分に1回です。少し待ってからもう一度押してください":GS.fbErr(e)}
  $("fbS").disabled=false};

// ================= 管理者の画面 =================
// 入れるのは、Firebaseの admins/自分のID に true がある人だけ。ほかの人が開いても、ルールで読めない
const fmt=t=>{const d=new Date(t);return `${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2,"0")}`};
async function openA(){GS.toHome("adm");$("admBody").innerHTML='<p class="hnone">確認しています…</p>';
  if(!await GS.isAdmin()){$("admBody").innerHTML='<p class="hnone">管理者だけが見られる画面です。</p>';return}
  const {db}=await GS.fb();
  $("admBody").innerHTML=`<div class="ocols"><div><h3 class="oh">プレイヤーをさがす</h3><p class="setn">名前のはじめの文字を入れてください（オンラインで遊んだことがある人が出ます）。</p><div class="mgj"><input id="aq" maxlength="10" placeholder="名前"><button class="sub2" id="aqB">さがす</button></div><div id="aqR"></div>
    <h3 class="oh">公認テスター</h3><div id="aT"></div><h3 class="oh">出入り禁止の人</h3><div id="aB"></div></div>
    <div><h3 class="oh">意見・不具合（新しい50件）</h3><div id="aF"></div><h3 class="oh">通報</h3><div id="aR"></div></div></div>`;
  const row=(u,n,x)=>`<div class="adr" data-u="${escH(u)}" data-n="${escH(n)}"><b>${escH(n)}</b><small>${escH(u.slice(0,8))}…</small>${x||""}<div class="adb"><button data-k="t">テスターにする</button><button data-k="n">名前を直す</button><button data-k="b">出入り禁止</button></div></div>`;
  const val=p=>db.ref(p).once("value").then(s=>s.val()||{});
  const paint=async()=>{const [T,B,F,R]=await Promise.all([val("testers"),val("bans"),db.ref("fbk/m").limitToLast(50).once("value").then(s=>s.val()||{}),val("reports")]);
    const names=async o=>Promise.all(Object.keys(o).map(async u=>[u,((await val("pl/"+u)).n)||"（名前なし）"]));
    $("aT").innerHTML=(await names(T)).map(([u,n])=>`<div class="adr" data-u="${escH(u)}"><b>${escH(n)}</b><small>${escH(u.slice(0,8))}…</small><div class="adb"><button data-k="t0">はずす</button></div></div>`).join("")||'<p class="hnone">まだいません</p>';
    const gl=Object.fromEntries(await Promise.all(Object.keys(B).map(async u=>[u,(await db.ref("gl/"+u).once("value")).val()])));
    $("aB").innerHTML=(await names(B)).map(([u,n])=>`<div class="adr" data-u="${escH(u)}"><b>${escH(n)}</b><small>${escH(u.slice(0,8))}…</small><div class="adb"><button data-k="b0">解除する</button></div>${gl[u]?"<small>Googleのアカウントごと停止中</small>":""}</div>`).join("")||'<p class="hnone">いません</p>';
    $("aF").innerHTML=Object.entries(F).sort((a,b)=>b[1].ts-a[1].ts).map(([id,m])=>`<div class="adr fb" data-id="${escH(id)}" data-u="${escH(m.u)}" data-n="${escH(m.n)}"><em class="k-${escH(m.k)}">${KN[m.k]||"その他"}</em><b>${escH(m.n)}</b><small>${fmt(m.ts)}・v${escH(m.v||"")}</small><p>${escH(m.t)}</p><div class="adb"><button data-k="fx">読んだので消す</button></div></div>`).join("")||'<p class="hnone">まだありません</p>';
    $("aR").innerHTML=Object.entries(R).map(([u,o])=>{const l=Object.values(o),r=l[l.length-1]||{};return row(u,r.n||"？",`<small>通報 ${l.length}件・${escH(r.p||"")}・${r.s||0}問 ${((r.t||0)/1000).toFixed(1)}秒</small>`).replace('<div class="adb">',`<div class="adb"><button data-k="rk" data-p="${escH(r.p||"")}">この記録を消す</button><button data-k="r0">通報を消す</button>`)}).join("")||'<p class="hnone">ありません</p>'};
  const find=async()=>{const q=$("aq").value.trim();if(!q)return;const s=await db.ref("pl").orderByChild("n").startAt(q).endAt(q+"").limitToFirst(20).once("value");let h="";s.forEach(c=>{h+=row(c.key,c.val().n,`<small>最後に来た日 ${fmt(c.val().t)}</small>`)});$("aqR").innerHTML=h||'<p class="hnone">見つかりませんでした</p>'};
  $("aqB").onclick=find;$("aq").onkeydown=e=>{if(e.key==="Enter")find()};
  $("admBody").onclick=async e=>{const b=e.target.closest(".adb button");if(!b)return;const el=b.closest(".adr"),u=el.dataset.u,n=el.dataset.n||"",k=b.dataset.k;
    try{
      if(k==="t"){await db.ref("testers/"+u).set(true);GSX.toast(`「${n}」をテスターにしました`,"🧪")}
      if(k==="t0")await db.ref("testers/"+u).remove();
      // Googleログインしたことがある人は、Googleのアカウント（番号）ごと止める
      const gid=async()=>(await db.ref("gl/"+u).once("value")).val();
      if(k==="b"){const g=await gid();if(!confirm(`「${n}」を出入り禁止にしますか？ オンラインの機能が全部使えなくなります。\n${g?"Googleのアカウントごと止めます（記録を消しても、同じGoogleでは入れません）。":"Googleログインをしていない人なので、IDだけを止めます。"}`))return;const up={["bans/"+u]:true};if(g)up["gbans/"+g]=true;await db.ref().update(up)}
      if(k==="b0"){const g=await gid(),up={["bans/"+u]:null};if(g){up["gbans/"+g]=null;(await db.ref("gl").orderByValue().equalTo(g).once("value")).forEach(c=>{up["bans/"+c.key]=null})}await db.ref().update(up)}
      if(k==="n"){const v=prompt(`「${n}」の新しい名前（10文字まで）`,"ゲスト");if(!v)return;await db.ref("names/"+u).set({n:v.slice(0,10),t:GS.TS()});await db.ref(`pl/${u}/n`).set(v.slice(0,10));GSX.toast("次にオンラインにつながったとき、名前が変わります","✏️")}
      if(k==="fx")await db.ref("fbk/m/"+el.dataset.id).remove();
      if(k==="r0")await db.ref("reports/"+u).remove();
      if(k==="rk"){if(!confirm("この記録をランキングから消しますか？"))return;await db.ref(`rank/${b.dataset.p}/${u}`).remove();GSX.toast("記録を消しました","🗑️")}
      await paint();
    }catch(x){alert(GS.fbErr(x))}};
  paint().catch(x=>{$("aF").innerHTML=`<p class="hnone">${escH(GS.fbErr(x))}</p>`});
}
$("admB").onclick=()=>{FX.SFX.tap();openA()};
if(location.hash==="#admin")setTimeout(openA,300);
window.EXTRA={openA,openF};
})();
