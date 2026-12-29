const CACHE = "fm2027-56-v1.0-rc11";
const FILES = ["./","./index.html","./style.css","./manager.js","./engine.js","./app.js","./tutorial.js","./manifest.webmanifest","./arena.webp","./cover.webp","./private-collectibles.png","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./apple-touch-icon.png","./FM27.ico"].map(p=>["./","./index.html","./manifest.webmanifest"].includes(p)?p:p.replace("./","../web/"));
self.addEventListener("install", event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(url=>new Request(url,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate", event => event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("fm2027-56-")&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener("fetch", event => {
  if(event.request.method!=="GET"||new URL(event.request.url).origin!==self.location.origin)return;
  event.respondWith((async()=>{
    const hit=await caches.match(event.request,{cacheName:CACHE});
    if(hit)return hit;
    try {
      const response=await fetch(event.request);
      if(response.ok)return response;
      const cached=await caches.match(event.request,{cacheName:CACHE});
      return cached??response;
    } catch {
      return (await caches.match(event.request,{cacheName:CACHE}))??(event.request.mode==="navigate"?await caches.match("./index.html",{cacheName:CACHE}):Response.error())??Response.error();
    }
  })());
});

self.addEventListener("message",event=>{
  if(!["check90","repair7"].includes(event.data)||!event.ports[0])return;
  event.waitUntil((async()=>{
    try{
      const cache=await caches.open(CACHE);
      const missing=async()=>{const found=await Promise.all(FILES.map(url=>cache.match(url)));return FILES.filter((_,i)=>!found[i]?.ok)};
      let absent=await missing();
      if(absent.length&&event.data==="repair7"){
        await cache.addAll(absent.map(url=>new Request(url,{cache:"reload"})));
        absent=await missing();
      }
      event.ports[0].postMessage(absent.length?"missing":"1.0-rc11");
    }catch{event.ports[0].postMessage("missing")}
  })());
});
