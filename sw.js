/* © 2026 Adrián Herrera. Todos los derechos reservados. Soy Tejido by Adrián Herrera. Prohibida su copia, modificación o redistribución sin autorización escrita. Ver LICENSE. */
const V='soy-tejido-v45';
const FILES=['./','index.html','i18n.js','en.js','pt.js','lineas.js','extra.js','extra2.js','extra3.js','extra4.js','extra5.js','extra6.js','extra7.js','extra8.js','extra9.js','extra10.js','extra11.js','extra12.js','extra-accesible.js','audio/voces.json','extra.css','fonts.css','fonts/Gelasio-500.woff2','fonts/NunitoSans-400.woff2','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','favicon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const fresh=u=>/\.(html|js|css|json|webmanifest)$/.test(u.pathname)||u.pathname.endsWith('/');
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  if(r.mode==='navigate'){ // red primero para recibir actualizaciones; sin red, la copia guardada
    const k=/\/(index\.html)?$/.test(u.pathname)?'index.html':r;
    e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(k,c))}return res}).catch(()=>caches.match(k,{ignoreSearch:true}).then(h=>h||caches.match('index.html'))));return}
  if(fresh(u)){e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res}).catch(()=>caches.match(r,{ignoreSearch:true})));return}
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res})));
});
