// Opens from the saved copy straight away, so no or weak reception never blocks it.
// When there is a connection, it fetches the latest version for next time.
const C='footy-v2',FONT='https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Barlow:wght@400;500;600;700&display=swap';
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(C);await c.addAll(['./','manifest.json','icon.png']);await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('footy-')&&k!==C)await caches.delete(k);await self.clients.claim();
 try{const c=await caches.open(C),r=await fetch(FONT);if(r.ok){const t=await r.clone().text();await c.put(FONT,r);for(const b of t.split('/* ').filter(x=>x.startsWith('latin */'))){const u=b.match(/url\(([^)]+)\)/)?.[1];if(u)await c.add(u)}}}catch{}})()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const nav=e.request.mode==='navigate',key=nav?'./':e.request;
 const net=fetch(e.request).then(async r=>{if(r.ok){const k=r.clone();await(await caches.open(C)).put(key,k)}return r});e.waitUntil(net.catch(()=>{}));
 e.respondWith(caches.match(key).then(hit=>hit||net))});
