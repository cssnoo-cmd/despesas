// Deixa o app abrir mesmo sem internet (com a última planilha guardada no aparelho).
const V = 'despesas-0a8aff56';
const BASE = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'fonts/ui.woff2', 'icons/carteira-192.png', 'icons/carteira-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(BASE)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || /googleapis\.com|accounts\.google\.com|gstatic\.com\/_\/gsi/.test(u.host + u.pathname)) return; // Google: sempre direto
  if (u.origin === location.origin) { // app: tenta a versão nova, senão usa a guardada
    e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch:true })));
    return; }
  if (/cdnjs\.cloudflare\.com|cdn\.pluggy\.ai/.test(u.host)) { // biblioteca da planilha e ícones dos bancos: guardados
    e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); return r; })));
  }
});
