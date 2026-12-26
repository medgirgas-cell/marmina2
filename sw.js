const C='yt-v11';
const LIBS=[...['app','auth','database'].map(n=>'https://www.gstatic.com/firebasejs/10.12.2/firebase-'+n+'.js')];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled(['./','manifest.webmanifest','auth.js','database.js','firebase-init.js','qrcode.js','jsQR.js','icon-192.png','icon-512.png','apple-touch-icon.png',...LIBS].map(u=>c.add(u)))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||(u.origin!==location.origin&&!LIBS.includes(r.url)))return;
  e.respondWith(fetch(r).then(res=>{if(res.ok&&!u.search){const x=res.clone();caches.open(C).then(c=>c.put(r,x))}return res})
    .catch(async()=>(await caches.match(r,{ignoreSearch:true}))||(r.mode==='navigate'?caches.match('./'):Response.error())));
});
