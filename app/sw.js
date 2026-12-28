// Offline support. Saves every file on first visit, then answers from the saved copy
// and refreshes it in the background, so a fix arrives on the next open.
const CACHE = 'chair-companion-mvp-1';
const FILES = [
  './', 'index.html', 'styles.css', 'app.js', 'strings.js', 'art.js',
  'core/sizing.js', 'core/care.js', 'core/board.js',
  'data/chairs.json', 'manifest.json', 'icon.svg', 'fonts/urbanist-latin-wght-normal.woff2',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('chair-companion') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    const saved = await cache.match(e.request, { ignoreSearch: true });
    const update = fetch(e.request).then((res) => {
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    });
    if (saved) { e.waitUntil(update.catch(() => {})); return saved; }
    return update;
  }));
});
