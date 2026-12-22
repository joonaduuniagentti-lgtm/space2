self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin) return;
  const keep = r => { if (r.ok) { const c = r.clone(); caches.open('v1').then(k => k.put(q, c)); } return r; };
  e.respondWith(u.pathname.includes('/d/') ? caches.match(q).then(r => r || fetch(q).then(keep))
    : fetch(q.url, { cache: 'no-cache' }).then(keep).catch(() => caches.match(q, { ignoreSearch: true }).then(r => r || caches.match('./'))));
});
