(async () => {
  const H = 'fc8c1c5fd206', S = 1540483477, used = new Set();
  const dec = b => { const n = b.byteLength, u = new Int32Array(b, 0, n >> 2), t = new Uint8Array(b); let x = S | 0, i = 0; for (; i < u.length; i++) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; u[i] ^= x; } i *= 4; if (i < n) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; for (let j = 0; i < n; i++, j += 8) t[i] ^= (x >>> j) & 255; } return b; };
  const get = async h => { const r = await fetch('d/' + h); if (!r.ok) throw new Error(r.status); used.add(h); return dec(await r.arrayBuffer()); };
  const unz = b => new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip')));
  try {
    const { css, body, js, map } = await unz(await get(H)).json();
    const f = async (p, o) => { if (/^https?:/.test(p)) return fetch(p, o); const e = map[p]; if (!e) return new Response(null, { status: 404 }); const b = await get(e[0]); return e[1] ? unz(b) : new Response(b); };
    const u = async p => { const e = map[p]; if (!e) throw new Error('404'); return URL.createObjectURL(new Blob([await get(e[0])], { type: e[2] })); };
    class T { constructor(L) { this.L = L; } load(p, ok, pr, no) { const t = new this.L.Texture(); u(p).then(s => { const im = new Image(); im.onload = () => { URL.revokeObjectURL(s); t.image = im; t.needsUpdate = true; if (ok) ok(t); }; im.onerror = e => no && no(e); im.src = s; }, e => no && no(e)); return t; } }
    globalThis.__a = { f, u, T };
    const st = document.createElement('style'); st.textContent = css; document.head.append(st); document.body.removeAttribute('style'); document.body.innerHTML = body;
    const s = document.createElement('script'); s.type = 'module'; s.src = URL.createObjectURL(new Blob([js], { type: 'text/javascript' })); document.body.append(s);
    if ('serviceWorker' in navigator && isSecureContext) { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready;
      // what this version has loaded is kept for use without a connection; what older versions left is cleared
      setTimeout(async () => { const c = await caches.open('v1'), all = new Set([H, ...Object.values(map).map(e => e[0])]); for (const q of await c.keys()) { const m = q.url.match(/\/d\/(\w+)$/); if (m && !all.has(m[1])) c.delete(q); } for (const h of used) if (!await c.match('d/' + h)) await c.add('d/' + h); for (const q of ['./', 'a.js', 'manifest.webmanifest', 'i192.png']) await c.add(new Request(q, { cache: 'no-cache' })); }, 8000); }
  } catch (e) { const m = document.getElementById('m'); if (m) { m.textContent = 'Lataus ei onnistunut. Napauta yrittääksesi uudelleen.'; m.onclick = () => location.reload(); } console.error(e); }
})();
