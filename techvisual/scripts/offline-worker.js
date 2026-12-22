/*
 * TechVisual offline download (opt-in from My learning). The build prepends
 * OFFLINE_CACHE, OFFLINE_PATHS and OFFLINE_ART: the app shell, learning scripts and
 * styles, and the starter files. The optional AI runtime is excluded. Nothing is cached until the learner
 * chooses to download, and "Remove offline download" unregisters this worker
 * and deletes the cache. Learning progress lives in localStorage and is never
 * touched here.
 */
const publicPaths = new Set(OFFLINE_PATHS);
const SHELL = '/';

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
    await Promise.all(names.filter((name) => name.startsWith('techvisual-offline-') && name !== OFFLINE_CACHE).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    // Online, pages come from the network as usual. Offline, any page falls
    // back to the cached app shell, which renders the route in the browser.
    event.respondWith(fetch(request).catch(async () => (await caches.match(SHELL, { cacheName: OFFLINE_CACHE })) ?? Response.error()));
    return;
  }
  if (!url.search && url.pathname === OFFLINE_ART.large) {
    event.respondWith(fetch(request).catch(async () =>
      (await caches.match(OFFLINE_ART.small, { cacheName: OFFLINE_CACHE })) ?? Response.error()));
    return;
  }
  if (!url.search && publicPaths.has(url.pathname)) {
    // Built files are content-hashed, so the cached copy is always correct.
    event.respondWith((async () => (await caches.match(url.pathname, { cacheName: OFFLINE_CACHE })) ?? fetch(request))());
  }
});
