// Online: ambil versi terbaru lalu simpan. Offline: pakai simpanan.
const NAMA = 'ayotebak-v1';
const FILE = ['./', 'index.html', 'levels.js', 'cadangan.js', 'akun.js', 'firebase-config.js', 'suara.js', 'manifest.json', 'ikon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(NAMA).then(c => c.addAll(FILE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const simpanBoleh = url.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (e.request.method !== 'GET' || !simpanBoleh) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const salinan = r.clone(); e.waitUntil(caches.open(NAMA).then(c => c.put(e.request, salinan))); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error()))
  );
});
