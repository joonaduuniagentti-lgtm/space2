let mute = -1e9;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin || u.search === '?uusi') return;
  // (what comes is stored once it is all here. It goes through by hand, and not as a clone: when the page lets a file go, because something else is needed first, a clone would go on taking its share of the network)
  const keep = r => { if (!r.ok || !r.body) return r; const from = r.body.getReader(), got = [], how = { headers: { 'content-type': r.headers.get('content-type') || '' } }; let over; e.waitUntil(new Promise(f => { over = f; }));
    return new Response(new ReadableStream({
      pull: c => from.read().then(({ done, value }) => { if (!done) { got.push(value); c.enqueue(value); return; } c.close(); caches.open('v1').then(k => k.put(q, new Response(new Blob(got), how))).catch(() => {}).then(over); }, x => { over(); throw x; }),
      cancel: x => { over(); return from.cancel(x); } }), how); };
  e.respondWith(u.pathname.includes('/d/') ? caches.match(q).then(r => r || fetch(q).then(keep)) : shell(q));
});
async function shell(q) {
  const old = await caches.match(q, { ignoreSearch: true }) || (q.mode === 'navigate' && await caches.match('./')), net = fetch(q.url, { cache: 'no-cache' }); if (!old) return net;
  // (all of it has to come in time, not only its beginning)
  let t; const whole = net.then(async r => r.ok ? new Response(await r.blob(), { headers: { 'content-type': r.headers.get('content-type') || '' } }) : null).catch(() => null);
  const r = await Promise.race([whole, new Promise(f => { t = setTimeout(() => { mute = Date.now(); f(null); }, Date.now() - mute < 30000 ? 0 : 3000); })]); clearTimeout(t);
  return r || old;
}
