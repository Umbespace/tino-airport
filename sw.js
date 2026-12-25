// Tino Airport: funziona anche senza rete. Con la rete prende sempre la versione nuova;
// i suoni e le voci entrano in memoria la prima volta che suonano.
const C = 'tino-airport-1';
const BASE = ['./', './index.html', './gioco.js', './suoni.js', './travestimenti.js',
  './vendor/three.module.js', './vendor/three.core.js', './icona.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(BASE)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copia = r.clone(); caches.open(C).then(c => c.put(e.request, copia)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
