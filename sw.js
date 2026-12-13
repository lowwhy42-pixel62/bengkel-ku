// Cache cangkang app. Berkas milik app = jaringan dulu (deploy baru langsung terpakai, offline pakai cache); library Firebase = cache dulu.
const V = 'bengkelku-v17', isLib = u => u.hostname === 'www.gstatic.com', isApp = u => u.origin === location.origin;
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || !(isApp(u) || isLib(u))) return;
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(r);
    if (isLib(u) && hit) return hit;
    try { const x = await fetch(r); if (x.ok) c.put(r, x.clone()); return x; } catch (err) { if (hit) return hit; throw err; }
  }));
});
