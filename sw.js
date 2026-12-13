/* Service worker Kasir: cangkang aplikasi tersedia offline. Data tetap di IndexedDB. */
const V = 'kasir-v1';   // naikkan (kasir-v2, ...) jika ingin memaksa cache lama dibuang
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x != V).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method != 'GET' || u.hostname == 'script.google.com' || u.hostname.endsWith('googleusercontent.com')) return; // API Apps Script: selalu langsung ke jaringan
  if (r.mode == 'navigate') { // halaman: ambil terbaru bila online (update langsung terlihat), cadangan dari cache bila offline
    e.respondWith(fetch(r).then(x => { const c = x.clone(); caches.open(V).then(k => k.put('index.html', c)); return x; }).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(h => { // aset lain (font, ZXing, ikon): cache dulu, perbarui di belakang
    const n = fetch(r).then(x => { if (x.ok || x.type == 'opaque') { const c = x.clone(); caches.open(V).then(k => k.put(r, c)); } return x; }).catch(() => h);
    return h || n;
  }));
});
