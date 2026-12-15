// アプリ化（ホーム画面に追加）用。ページは毎回ネットから取り、つながらないときだけ保存したものを使う
const CACHE="geo-study-v1.5.1";
self.addEventListener("install",e=>{self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);if(u.origin!==location.origin)return; // Firebaseなど外のサーバーはそのまま
  e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(ca=>ca.put(r,c))}return res}).catch(()=>caches.match(r,{ignoreSearch:false}).then(m=>m||caches.match("./"))));
});
