const CACHE = 'qawanin-v24';
const FILES = ['./manifest.json', './icon-192.png', './icon-512.png', './data-index.js', './data-laws-1.js', './data-laws-2.js', './data-laws-3.js', './data-regs.js'];
const isData = u => /data-[a-z0-9-]+\.js$/.test(u);
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = e.request.url;
  const isDoc = e.request.mode === 'navigate' || (e.request.headers.get('accept') || '').includes('text/html');
  if (isDoc || isData(url)) {
    e.respondWith(fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(e.request)));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    const copy = res.clone();
    caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
    return res;
  })));
});
