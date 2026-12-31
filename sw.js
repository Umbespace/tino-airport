// Tino Airport: funziona anche senza rete. Con la rete prende sempre la versione nuova;
// i suoni e le voci entrano in memoria la prima volta che suonano.
// «no-cache» (25/12 sera): chiede sempre al sito se il file è cambiato, invece di fidarsi per 10 minuti
// della copia che il browser tiene da parte; così un aggiornamento arriva alla prima apertura.
const C = 'tino-airport-20';   // (27/12) lo stesso numero di V in index.html: si cambiano insieme
const BASE = ['./', './index.html', './gioco.js', './suoni.js', './travestimenti.js', './tutorial.js', './imprevisti.js', './volo.js', './mondi.js',
  './vendor/three.module.js', './vendor/three.core.js', './icona.png', './app.webmanifest'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(BASE.map(u => new Request(u, { cache: 'no-cache' })))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const fresca = e.request.mode === 'navigate'   // la pagina: si richiede per indirizzo, se no il browser rifiuta
    ? new Request(e.request.url, { cache: 'no-cache' })
    : new Request(e.request, { cache: 'no-cache' });
  e.respondWith(
    fetch(fresca).then(r => {
      if (r.ok) { const copia = r.clone(); caches.open(C).then(c => c.put(e.request, copia)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
