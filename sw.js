/* Only public application assets are cached. No patient records enter Cache Storage. */
const PREFIX = 'denge-pwa:' + self.registration.scope + ':';
const CACHE = PREFIX + 'v10-tarif-yonetimi';
const ROOT = new URL(self.registration.scope);
const HOME = new URL('index.html', ROOT).href;
const ASSETS = ['index.html','manifest.webmanifest','icon-192.png','icon-512.png','maskable-512.png'].map(p=>new URL(p,ROOT).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==ROOT.origin)return;
  if(req.mode==='navigate'&&(url.href===ROOT.href||url.href===HOME)){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      try{const res=await fetch(req,{cache:'no-cache'});if(res.ok&&res.headers.get('content-type')?.includes('text/html')){await cache.put(HOME,res.clone());return res;}return await cache.match(HOME)||res;}
      catch(e){return await cache.match(HOME)||Response.error();}
    })());
  }else if(ASSETS.includes(url.href)){
    event.respondWith(caches.open(CACHE).then(async cache=>await cache.match(req)||fetch(req)));
  }
});
