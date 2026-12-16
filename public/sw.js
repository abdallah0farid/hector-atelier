/* Pages are always network navigation. Only immutable release assets may be cached. */
const VERSION='ha-release-__RELEASE__';
const PREFIX='/assets/releases/';
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith('ha-')&&key!==VERSION).map(key=>caches.delete(key)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request, url=new URL(req.url);
  if(req.mode==='navigate'||req.method!=='GET'||url.origin!==self.location.origin||url.search||!url.pathname.startsWith(PREFIX)||req.headers.has('range'))return;
  event.respondWith((async()=>{
    const cache=await caches.open(VERSION), hit=await cache.match(req);
    if(hit) return hit;
    const res=await fetch(req);
    const type=res.headers.get('content-type')||'';
    if(res.ok&&res.type==='basic'&&(type.includes('javascript')||type.includes('text/css'))) await cache.put(req,res.clone()).catch(()=>{});
    return res;
  })());
});
