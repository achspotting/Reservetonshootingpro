/* ach.spotting : ouvre l'app même sans réseau, et prend toujours la dernière version en ligne */
const C="ach-spotting-v3", FILES=["./","manifest.json","icon-192.png?v=2","icon-512.png?v=2","apple-touch-icon.png?v=2"];
self.addEventListener("install",e=>{ self.skipWaiting(); e.waitUntil(caches.open(C).then(c=>c.addAll(FILES))); });
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("ach-spotting-")&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const r=e.request; if(r.method!=="GET"||new URL(r.url).origin!==location.origin) return;
  const key=r.mode==="navigate"?(/planning\.html$/.test(new URL(r.url).pathname)?"planning.html":"./"):r;
  const net=fetch(r.mode==="navigate"?new Request(r.url,{cache:"no-cache"}):r).then(async a=>{ if(a.ok){ const c=await caches.open(C); await c.put(key,a.clone()); } return a; });
  e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{
    const old=await caches.match(key);
    if(!old) return net;
    return Promise.race([net.catch(()=>old),new Promise(ok=>setTimeout(()=>ok(old),4000))]);
  })());
});
