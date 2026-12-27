const C='commandes-v1',F=['./','index.html','manifest.json','icone.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const net=fetch(e.request).then(r=>{if(r.ok){const k=r.clone();return caches.open(C).then(c=>c.put(e.request,k)).then(()=>r,()=>r)}return r});
  const kept=()=>caches.match(e.request,{ignoreSearch:true});
  // réseau trop lent : après 3 secondes, on ouvre la copie gardée dans le téléphone
  const slow=new Promise(ok=>setTimeout(()=>kept().then(r=>r&&ok(r)),3000));
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(Promise.race([net,slow]).catch(()=>kept().then(r=>r||Response.error())));
});
