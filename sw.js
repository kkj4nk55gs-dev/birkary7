// Works offline: serve the saved copy at once, refresh it in the background.
// After any change of the files raise V here and "?v=" in index.html together, so that old and new files never mix.
const V = 10, C = 'birkary7-' + V, FILES = ['./', 'icon-192.png', ...'style.css math.js kinds.js sizes.js pages.js figs.js ch1.js ch2.js ch3.js ch4.js ch5.js ch6.js learn1.js learn2.js learn3.js learn4.js learn5.js learn6.js words.js extra.js anim.js clips.js clips1.js clips2.js clips3.js clips4.js clips5.js clips6.js clipsq.js figq5.js figq6.js clipsr.js planq.js app.js pics.js'.split(' ').map(f => `${f}?v=${V}`)];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => /^birkary7(-|$)/.test(k) && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const page = e.request.mode === 'navigate', key = page ? './' : e.request;
  e.respondWith(caches.open(C).then(async c => {
    const old = await c.match(key);
    if (old && !page) return old;
    const net = fetch(page ? new Request(e.request.url, { cache: 'no-cache' }) : e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(key, r.clone()); return r; });
    if (!old) return net;
    e.waitUntil(net.catch(() => 0));
    return old;
  }));
});
