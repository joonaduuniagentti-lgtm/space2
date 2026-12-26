(async function boot() {
  const H = '7898666093d3', S = 1540483477, used = new Set(), sw = isSecureContext && navigator.serviceWorker, box = () => caches.open('v1'), saves = [];
  const dec = b => { const n = b.byteLength, u = new Int32Array(b, 0, n >> 2), t = new Uint8Array(b); let x = S | 0, i = 0; for (; i < u.length; i++) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; u[i] ^= x; } i *= 4; if (i < n) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; for (let j = 0; i < n; i++, j += 8) t[i] ^= (x >>> j) & 255; } return b; };
  const unz = b => new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip')));
  // (the files are opened in a thread of their own: here it would go a piece at a time between the pictures, and slow them down)
  const asked = new Map(); let hand, n = 0; const here = async (b, z) => z ? unz(dec(b)).arrayBuffer() : dec(b);
  const hire = () => { try { const u = URL.createObjectURL(new Blob(['const S=' + S + ',dec=' + dec + ',unz=' + unz + ',here=' + here + ';onmessage=async e=>{const [i,b,z]=e.data;try{const r=await here(b,z);postMessage([i,r],[r])}catch(x){postMessage([i])}}'], { type: 'text/javascript' })), k = new Worker(u);
    k.onmessage = e => { const [i, r] = e.data, q = asked.get(i); asked.delete(i); if (r) q[0](r); else q[1](new Error('unz')); }; k.onerror = () => { hand = null; for (const q of asked.values()) q[1](new Error('worker')); asked.clear(); }; return k; } catch (e) { return null; } };
  const open = (b, z) => { if (hand === undefined) hand = hire(); return hand ? new Promise((ok, no) => { asked.set(++n, [ok, no]); hand.postMessage([n, b, z], [b]); }) : here(b, z); };
  const get = async (h, z, o) => { const r = await fetch('d/' + h, o ? { ...(o.priority && { priority: o.priority }), ...(o.signal && { signal: o.signal }) } : undefined); if (!r.ok) throw new Error(r.status);
    if (sw && !sw.controller) { const c = r.clone(); saves.push(box().then(k => k.put('d/' + h, c)).catch(() => {})); }   // (on the first visit the service worker is not there yet to do it)
    const b = await r.arrayBuffer(); used.add(h); return z === undefined ? dec(b) : open(b, z); };
  const first = async h => { for (let n = 0; ; n++) try { return await get(h); } catch (e) { if (n > 2) throw e; await new Promise(f => setTimeout(f, 1000 * 2 ** n)); } };   // (a connection may drop for a moment)
  try {
    const { css, body, js, map } = await unz(await first(H)).json();
    const f = async (p, o) => { if (/^https?:/.test(p)) return fetch(p, o); const e = map[p]; if (!e) return new Response(null, { status: 404 }); return new Response(await get(e[0], e[1] ? 1 : 0, o)); };
    const u = async p => { const e = map[p]; if (!e) throw new Error('404'); return URL.createObjectURL(new Blob([await get(e[0], 0)], { type: e[2] })); };
    class T { constructor(L) { this.L = L; } load(p, ok, pr, no) { const t = new this.L.Texture(); u(p).then(s => { const im = new Image(); im.onload = () => { URL.revokeObjectURL(s); t.image = im; t.needsUpdate = true; if (ok) ok(t); }; im.onerror = e => no && no(e); im.src = s; }, e => no && no(e)); return t; } }
    globalThis.__a = { f, u, T };
    const st = document.createElement('style'); st.textContent = css; document.head.append(st); document.body.removeAttribute('style'); document.body.innerHTML = body;
    const s = document.createElement('script'); s.type = 'module'; s.src = URL.createObjectURL(new Blob([js], { type: 'text/javascript' })); document.body.append(s);
    if (sw) { sw.register('sw.js').then(r => r.update()).catch(() => {}); later(map); }   // (a new worker is asked for at once: the browser itself may not look before the next visit)
  } catch (e) { const m = document.getElementById('m'); if (m) { m.textContent = 'Lataus ei onnistunut. Napauta yrittääksesi uudelleen.'; m.onclick = () => location.reload(); } console.error(e); if (sw) setTimeout(newer, 3000, {}); }
  async function later(map) {
    const wait = ms => new Promise(f => setTimeout(f, ms)), files = m => [...used].filter(h => m.has(h)), all = new Set([H, ...Object.values(map).map(e => e[0])]);
    try {
      for (let n = 0; !globalThis.__space; n++) { if (n > 300) throw 0; await wait(300); }
      await Promise.all(saves); const c = await box(); await store(c, files(all), '(' + boot + ')();\n');
      await wait(8000); await Promise.all(saves); await fill(c, files(all));
      for (const q of await c.keys()) { const m = q.url.match(/\/d\/(\w+)$/); if (m ? !all.has(m[1]) : q.url.endsWith('?uusi')) await c.delete(q); }   // (what older versions left)
    } catch (e) { /* no room, or no connection: another time */ }
    newer(map);
  }
  async function fill(c, hs) { const there = new Set((await c.keys()).map(q => q.url.split('/').pop())); await Promise.all(hs.filter(h => !there.has(h)).map(h => c.add('d/' + h))); }
  async function store(c, hs, js) {
    await fill(c, hs); await Promise.all(['./', 'manifest.webmanifest', 'i192.png'].map(async q => await c.match(q) || c.put(q, await good(q, 'force-cache'))));
    await c.put('a.js', new Response(js, { headers: { 'content-type': 'text/javascript; charset=utf-8' } }));
  }
  async function good(q, cache) { const r = await fetch(q, { cache }); if (!r.ok) throw new Error(r.status); return r; }
  // Where the connection is so slow that the stored version is opened each time, a new one would never come: so it is fetched here meanwhile, as much of it
  // as this one has needed, and stored in this one's place.
  async function newer(map) {
    try {
      const js = await (await good('a.js?uusi', 'no-cache')).text(), h = (js.match(/H = '(\w+)'/) || [])[1]; if (!h || h === H) return;
      const next = (await unz(await get(h)).json()).map, c = await box(); await store(c, [h, ...Object.keys(map).filter(p => next[p] && used.has(map[p][0])).map(p => next[p][0])], js);
      await Promise.all(['./', 'manifest.webmanifest', 'i192.png'].map(async q => c.put(q, await good(q + '?uusi', 'no-cache'))));
    } catch (e) { /* no connection: another time */ }
  }
})();
