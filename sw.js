let mute = -1e9;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin || u.search === '?uusi') return;
  const keep = r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open('v1').then(k => k.put(q, c)).catch(() => {})); } return r; };
  e.respondWith(u.pathname.includes('/d/') ? caches.match(q).then(r => r || fetch(q).then(keep)) : shell(q));
});
async function shell(q) {
  const old = await caches.match(q, { ignoreSearch: true }) || (q.mode === 'navigate' && await caches.match('./')), net = fetch(q.url, { cache: 'no-cache' }); if (!old) return net;
  // (all of it has to come in time, not only its beginning)
  let t; const whole = net.then(async r => r.ok ? new Response(await r.blob(), { headers: { 'content-type': r.headers.get('content-type') || '' } }) : null).catch(() => null);
  const r = await Promise.race([whole, new Promise(f => { t = setTimeout(() => { mute = Date.now(); f(null); }, Date.now() - mute < 30000 ? 0 : 3000); })]); clearTimeout(t);
  return r || old;
}
