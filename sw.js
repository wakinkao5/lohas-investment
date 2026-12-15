const CACHE_PREFIX = 'lohas-investment-';
const CACHE = CACHE_PREFIX + 'v1.0.4.2';
const ASSETS = [
  './index.html', './order-demo.html', './style.css', './app.js', './manifest.webmanifest',
  './style.css?v=1.0.4.2', './app.js?v=1.0.4.2',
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
    if (event.request.mode === 'navigate') {
      const root = new URL(self.registration.scope);
      const page = url.pathname === new URL('order-demo.html', root).pathname
        ? 'order-demo.html'
        : (url.pathname === root.pathname || url.pathname === new URL('index.html', root).pathname ? 'index.html' : null);
      if (!page) return fetch(event.request);
      try {
        const response = await fetch(event.request);
        if (response.ok) return response;
        const cached = await cache.match(new URL(page, root).href);
        return cached || response;
      } catch (error) {
        const cached = await cache.match(new URL(page, root).href);
        if (cached) return cached;
        throw error;
      }
    }
    const saved = await cache.match(event.request);
    return saved || fetch(event.request);
  })());
});
