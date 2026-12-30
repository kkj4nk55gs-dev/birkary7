// Works offline: serve the saved copy at once, refresh it in the background.
const C = 'birkary7', FILES = ['./', 'style.css', 'math.js', 'kinds.js', 'sizes.js', 'pages.js', 'figs.js', 'ch1.js', 'ch2.js', 'ch3.js', 'ch4.js', 'ch5.js', 'ch6.js', 'learn1.js', 'learn2.js', 'learn3.js', 'learn4.js', 'learn5.js', 'learn6.js', 'words.js', 'extra.js', 'anim.js', 'app.js', 'pics.js', 'icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(C).then(async c => {
    const old = await c.match(e.request);
    const net = fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; });
    if (!old) return net;
    e.waitUntil(net.catch(() => 0));
    return old;
  }));
});
