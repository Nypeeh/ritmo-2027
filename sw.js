// Red primero (para recibir mejoras) y copia guardada cuando no hay internet.
const C = 'ritmo-v1';
const BASE = ['./', 'index.html', 'styles.css', 'app.js', 'manifest.webmanifest', 'fonts/YoungSerif.woff2', 'fonts/Figtree.woff2', 'iconos/icono.svg', 'iconos/icono-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(BASE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(x => x.startsWith('ritmo-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || /\.(pdf|zip)$/.test(u.pathname)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })
    .then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
