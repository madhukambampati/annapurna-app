import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { STORAGE_KEYS, storage } from './storage';
import { observeVisitors } from './visitors';

const key = STORAGE_KEYS.visitor;
const show = vi.fn();
const fetchMock = vi.fn<(url: string, options: RequestInit) => Promise<Response>>(() =>
  Promise.resolve(Response.json({ monthly: 2, live: 1 })));
let intersect: (near: boolean) => void;
let input: () => void;
let stop: () => void;
const options = () => fetchMock.mock.calls.at(-1)![1];
const headers = () => new Headers(options().headers);
const visitor = () => headers().get('X-TechVisual-Visitor');
const tick = (ms = 1) => vi.advanceTimersByTimeAsync(ms);

async function start() {
  const events = vi.spyOn(window, 'addEventListener');
  stop = observeVisitors(document.createElement('div'), show);
  const handler = events.mock.calls.find(([name]) => name === 'pointerdown')![1] as EventListener;
  input = () => handler({ isTrusted: true } as Event);
  await tick();
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(Date.UTC(2026, 11, 20));
  vi.stubGlobal('fetch', fetchMock);
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback: (entries: {isIntersecting: boolean}[]) => void) {
      intersect = near => callback([{ isIntersecting: near }]);
    }
    observe() {}
    disconnect() {}
  });
});

afterEach(() => {
  stop?.();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  fetchMock.mockClear();
  show.mockClear();
});

it('submits only a durable random ID and idle duration, reused across reloads', async () => {
  localStorage.setItem(STORAGE_KEYS.progress, 'private-learning-marker');
  await start();
  const id = visitor();
  expect(id).toMatch(/^[a-f0-9-]{36}$/);
  expect(options()).toMatchObject({
    method: 'POST', credentials: 'omit', cache: 'no-store', referrer: '', redirect: 'error',
    headers: { 'X-TechVisual-Visitor': id, 'X-TechVisual-Idle-Ms': '0' },
  });
  expect(options().body).toBeUndefined();
  expect(fetchMock.mock.calls[0]![0]).toBe('/api/visitors');
  expect(JSON.stringify(fetchMock.mock.calls)).not.toContain('private-learning-marker');
  expect(show).toHaveBeenCalledWith({ monthly: 2, live: 1 });
  stop();
  await start();
  expect(visitor()).toBe(id);
  stop();
  await tick(30 * 86_400_000);
  await start();
  expect(visitor()).not.toBe(id);
});

it('reads every 30s only near the footer, without keeping idle visitors live', async () => {
  await start();
  await tick(120_000);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  intersect(true);
  await tick(29_999);
  expect(fetchMock).toHaveBeenCalledTimes(2);
  await tick(1);
  expect(fetchMock).toHaveBeenCalledTimes(3);
  await tick(300_000);
  expect(fetchMock).toHaveBeenCalledTimes(13);
  expect(fetchMock.mock.calls.slice(1).every(([, o]) => o.method === 'GET')).toBe(true);
  intersect(false);
  await tick(70_000);
  expect(fetchMock).toHaveBeenCalledTimes(13);
  stop();
  await tick(90_000);
  expect(fetchMock).toHaveBeenCalledTimes(13);
});

it('batches real actions with the age of the last one and respects deletion', async () => {
  await start();
  window.dispatchEvent(new Event('scroll'));
  await tick(65_000);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  input();
  await tick(10_000);
  input();
  await tick(50_000);
  expect(fetchMock).toHaveBeenCalledTimes(3);
  expect(Number(headers().get('X-TechVisual-Idle-Ms'))).toBe(50_000);
  localStorage.removeItem(key);
  input();
  await tick(65_000);
  expect(localStorage.getItem(key)).toBeNull();
  expect(fetchMock).toHaveBeenCalledTimes(3);
});

it('flushes the last real action on hide and pauses polling in hidden and offline tabs', async () => {
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
  const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
  await start();
  intersect(true);
  await tick(2_000);
  input();
  await tick(4_000);
  hidden.mockReturnValue(true);
  document.dispatchEvent(new Event('visibilitychange'));
  expect(options()).toMatchObject({ method: 'POST', keepalive: true });
  expect(headers().get('X-TechVisual-Idle-Ms')).toBe('4000');
  await tick(90_000);
  expect(fetchMock).toHaveBeenCalledTimes(3);
  expect(show).toHaveBeenLastCalledWith(null);
  hidden.mockReturnValue(false);
  online.mockReturnValue(false);
  window.dispatchEvent(new Event('offline'));
  await tick(90_000);
  expect(fetchMock).toHaveBeenCalledTimes(3);
  online.mockReturnValue(true);
  window.dispatchEvent(new Event('online'));
  await tick();
  expect(options().method).toBe('GET');
});

it.each(['doNotTrack', 'globalPrivacyControl', 'webdriver', 'storage'])('uses read-only mode for %s', async mode => {
  if (mode === 'storage') vi.spyOn(storage, 'set').mockReturnValue(false);
  else vi.stubGlobal('navigator', { onLine: true, [mode]: mode === 'doNotTrack' ? '1' : true });
  await start();
  input();
  await tick();
  intersect(true);
  await tick(120_000);
  expect(fetchMock).toHaveBeenCalled();
  expect(fetchMock.mock.calls.every(([, o]) => o.method === 'GET')).toBe(true);
  expect(localStorage.getItem(key)).toBeNull();
});

it('never substitutes zero or a stale value for failed or malformed responses', async () => {
  await start();
  fetchMock.mockRejectedValueOnce(new Error('offline'));
  intersect(true);
  await tick();
  expect(show).toHaveBeenLastCalledWith(null);
  for (const bad of [{ monthly: 1, live: 2 }, { monthly: 1.1, live: 1 }, { monthly: 1, live: -1 }]) {
    fetchMock.mockResolvedValueOnce(Response.json(bad));
    await tick(30_000);
    expect(show).toHaveBeenLastCalledWith(null);
  }
  await tick(30_000);
  expect(show).toHaveBeenLastCalledWith({ monthly: 2, live: 1 });
});
