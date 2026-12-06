/* The build prepends the cache name and the list of public paths. */
const publicPaths = new Set(OFFLINE_PATHS);

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(OFFLINE_CACHE);
    try {
      await cache.addAll(OFFLINE_PATHS.map((path) => new Request(path, { cache: 'reload' })));
    } catch (error) {
      await caches.delete(OFFLINE_CACHE);
      throw error;
    }
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith('techvisual-offline-') && name !== OFFLINE_CACHE)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const path = url.pathname.replace(/\/$/, '') || '/';
  if (request.mode === 'navigate') {
    // Keep normal routing and analytics live online. Use the public snapshot on network loss.
    if (!publicPaths.has(path) && path !== '/my-learning') return;
    event.respondWith(fetch(request).catch(async () => {
      return await caches.match(path === '/my-learning' ? '/' : path, { cacheName: OFFLINE_CACHE }) ?? Response.error();
    }));
  } else if (!url.search && publicPaths.has(path)) {
    event.respondWith((async () => {
      return await caches.match(path, { cacheName: OFFLINE_CACHE }) ?? fetch(request);
    })());
  }
});
