// Offline play: the page is fetched fresh when online; models and libraries come from the cache
const C='langgar-v2';
const CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png',...['bus','bus2','lorry','lorry2','moto','moto1','barrier','roadworks'].map(k=>`models/${k}.glb`),...[0,1,2,3,4,5,6].map(i=>`trees/tree${i}.png`),...['satria','eg6','eg9','iswara','waja','z370','seal','police','l200'].map(k=>`models/${k}.glb`)];
const LIBS=[...new Set(['https://fonts.googleapis.com', 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;800&family=Barlow:wght@400;600&display=swap', 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js', 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/utils/BufferGeometryUtils.js'])];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.allSettled([...CORE,...LIBS].map(u=>c.add(u)))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('langgar-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.hostname.includes('open-meteo'))return;
 const save=res=>{if(res.ok){const copy=res.clone();caches.open(C).then(c=>c.put(r,copy))}return res};
 if(r.mode==='navigate')e.respondWith(fetch(r).then(save).catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||caches.match('index.html'))));
 else e.respondWith(caches.match(r).then(x=>x||fetch(r).then(save)))});
