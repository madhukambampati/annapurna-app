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
const PACKED = 'x-techvisual-packed';

// Lessons are text and shrink to about a third of their size, so keep each
// file compressed. Browsers without compression streams keep the original.
async function pack(response) {
  if (typeof CompressionStream === 'undefined' || typeof DecompressionStream === 'undefined') return response;
  const original = await response.blob();
  const small = await new Response(original.stream().pipeThrough(new CompressionStream('gzip'))).blob();
  const packed = small.size < original.size;
  const headers = new Headers(response.headers);
  // The body is already decoded here, so the transfer headers no longer apply.
  headers.delete('content-encoding');
  headers.delete('content-length');
  if (packed) headers.set(PACKED, 'gzip');
  return new Response(packed ? small : original, { headers });
}

/** A saved file as the site served it, or undefined if it is missing or unreadable. */
async function saved(path) {
  const response = await caches.match(path, { cacheName: OFFLINE_CACHE });
  if (!response?.headers.has(PACKED)) return response;
  try {
    const body = await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    const headers = new Headers(response.headers);
    headers.delete(PACKED);
    return new Response(body, { headers });
  } catch {
    return undefined;
  }
}

async function download(cache) {
  const waiting = [...OFFLINE_PATHS];
  await Promise.all(Array.from({ length: 12 }, async () => {
    for (let path; (path = waiting.shift());) {
      const response = await fetch(new Request(path, { cache: 'reload' }));
      if (!response.ok) throw new Error(`Could not download ${path}`);
      await cache.put(path, await pack(response));
    }
  }));
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(OFFLINE_CACHE);
    try {
      await download(cache);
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
    event.respondWith(fetch(request).catch(async () => (await saved(SHELL)) ?? Response.error()));
    return;
  }
  if (!url.search && url.pathname === OFFLINE_ART.large) {
    event.respondWith(fetch(request).catch(async () =>
      (await saved(OFFLINE_ART.small)) ?? Response.error()));
    return;
  }
  if (!url.search && publicPaths.has(url.pathname)) {
    // Built files are content-hashed, so the cached copy is always correct.
    event.respondWith((async () => (await saved(url.pathname)) ?? fetch(request))());
  }
});
