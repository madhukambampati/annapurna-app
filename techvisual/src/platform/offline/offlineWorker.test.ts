import { readFileSync } from 'node:fs';
import { Blob as WorkerBlob } from 'node:buffer';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const source = readFileSync('scripts/offline-worker.js', 'utf8');
const origin = 'https://example.test';
const text = 'A lesson about load balancing. '.repeat(200);
const files: Record<string, [body: string, type: string]> = {
  '/': ['<!doctype html>' + text, 'text/html'],
  '/assets/lesson.js': [text, 'text/javascript'],
  '/assets/tiny.js': ['1', 'text/javascript'],
  '/assets/small.webp': ['small picture', 'image/webp'],
};

/** Run the real worker against in-memory caches and a small fake site. */
function start({ compression = true, missing = '' } = {}) {
  const stores = new Map<string, Map<string, Response>>();
  const site = { online: true };
  const caches = {
    open: async (name: string) => {
      const store = stores.get(name) ?? new Map<string, Response>();
      stores.set(name, store);
      return { put: async (path: string, response: Response) => void store.set(path, response) };
    },
    delete: async (name: string) => stores.delete(name),
    keys: async () => [...stores.keys()],
    match: async (path: string, { cacheName }: { cacheName: string }) => stores.get(cacheName)?.get(path)?.clone(),
  };
  const fetch = vi.fn(async (request: { url: string }) => {
    if (!site.online) throw new TypeError('Failed to fetch');
    const path = new URL(request.url).pathname;
    const file = files[path];
    return file && path !== missing
      ? new Response(file[0], { headers: { 'content-type': file[1], 'content-security-policy': "default-src 'self'" } })
      : new Response('', { status: 404 });
  });
  type Listener = (event: object) => void;
  const listeners: Record<string, Listener> = {};
  const self = {
    addEventListener: (type: string, listener: Listener) => { listeners[type] = listener; },
    location: { origin }, clients: { claim: async () => {} },
  };
  class SiteRequest { url: string; constructor(path: string) { this.url = origin + path; } }
  const streams = compression ? [CompressionStream, DecompressionStream] : [undefined, undefined];
  new Function('self', 'caches', 'fetch', 'Request', 'CompressionStream', 'DecompressionStream', 'OFFLINE_CACHE', 'OFFLINE_PATHS', 'OFFLINE_ART', source)(
    self, caches, fetch, SiteRequest, ...streams, 'techvisual-offline-new', Object.keys(files),
    { small: '/assets/small.webp', large: '/assets/large.webp' });
  const wait = async (type: string) => {
    let work: Promise<unknown> | undefined;
    listeners[type]!({ waitUntil: (p: Promise<unknown>) => { work = p; } });
    await work;
  };
  const get = async (path: string, mode = 'cors') => {
    let reply: Promise<Response> | undefined;
    listeners.fetch!({ request: { url: origin + path, method: 'GET', mode }, respondWith: (p: Promise<Response>) => { reply = p; } });
    return reply;
  };
  return { stores, site, fetch, wait, get, store: () => stores.get('techvisual-offline-new')! };
}

describe('offline worker', () => {
  // A worker has web streams. Node 24's Response.blob() otherwise picks up
  // jsdom's DOM-only Blob, which lacks stream() even when gzip is available.
  beforeEach(() => {
    vi.stubGlobal('Blob', WorkerBlob);
    return () => { vi.unstubAllGlobals(); };
  });

  it('saves files compressed and returns them unchanged offline', async () => {
    const worker = start();
    await worker.wait('install');
    expect([...worker.store().keys()].sort()).toEqual(Object.keys(files).sort());
    expect((await worker.store().get('/assets/lesson.js')!.clone().arrayBuffer()).byteLength).toBeLessThan(text.length / 3);
    worker.site.online = false;
    for (const [path, [body, type]] of Object.entries(files)) {
      const reply = (await worker.get(path))!;
      expect(await reply.text(), path).toBe(body);
      expect(reply.headers.get('content-type')).toBe(type);
      expect(reply.headers.get('content-security-policy')).toBe("default-src 'self'");
      expect(reply.headers.has('x-techvisual-packed')).toBe(false);
    }
    expect(await (await worker.get('/learn/ai', 'navigate'))!.text()).toBe(files['/']![0]);
    expect(await (await worker.get('/assets/large.webp'))!.text()).toBe('small picture');
  });

  it('keeps the originals in a browser without compression', async () => {
    const worker = start({ compression: false });
    await worker.wait('install');
    expect(await worker.store().get('/assets/lesson.js')!.clone().text()).toBe(text);
    worker.site.online = false;
    expect(await (await worker.get('/assets/lesson.js'))!.text()).toBe(text);
  });

  it('fetches a saved file again when it cannot be unpacked', async () => {
    const worker = start();
    await worker.wait('install');
    worker.store().set('/assets/lesson.js', new Response('damaged', { headers: { 'x-techvisual-packed': 'gzip' } }));
    expect(await (await worker.get('/assets/lesson.js'))!.text()).toBe(text);
  });

  it('leaves nothing behind when a file is missing', async () => {
    const worker = start({ missing: '/assets/lesson.js' });
    await expect(worker.wait('install')).rejects.toThrow('/assets/lesson.js');
    expect(worker.stores.size).toBe(0);
  });

  it('replaces the previous uncompressed download once the new one is active', async () => {
    const worker = start();
    worker.stores.set('techvisual-offline-old', new Map([['/', new Response('old')]]));
    worker.stores.set('another-cache', new Map());
    await worker.wait('install');
    await worker.wait('activate');
    expect([...worker.stores.keys()].sort()).toEqual(['another-cache', 'techvisual-offline-new']);
  });
});
