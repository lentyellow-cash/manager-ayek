// Menyimpan kerangka aplikasi saja. Data pribadi (/api/) tidak pernah disimpan di sini.
const N = 'kerangka-4', F = ['/', '/app.js', '/ikon.js', '/potong.js', '/gaya.css', '/huruf/jakarta.woff2', '/huruf/kalam.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(N).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== N).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const s = r.clone(); caches.open(N).then(c => c.put(e.request.mode === 'navigate' ? '/' : e.request, s)); } return r; }).catch(() => caches.match(e.request.mode === 'navigate' ? '/' : e.request).then(r => r || Response.error())));
});
