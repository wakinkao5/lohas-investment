const CACHE_PREFIX = 'lohas-investment-';
const CACHE = CACHE_PREFIX + 'v1.0-release';
const ASSETS = [
  './index.html', './style.css', './app.js', './manifest.webmanifest',
  './facade.jpg', './interior.jpg', './plan.jpg',
  './icon-192.png', './icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS.map(file => new Request(file, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = event.request.mode === 'navigate'
      ? new URL('index.html', self.registration.scope).href
      : event.request;
    const saved = await cache.match(key);
    return saved || fetch(event.request);
  })());
});
