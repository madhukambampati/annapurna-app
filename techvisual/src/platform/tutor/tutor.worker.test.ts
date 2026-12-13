import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { MODEL_URL, type TutorRequest, type TutorResponse } from './protocol';

const cache = vi.hoisted(() => ({
  getNameFromURL: vi.fn(async () => 'qwen-file'),
  list: vi.fn<() => Promise<{ name: string }[]>>(),
  delete: vi.fn(async () => {}),
}));
const load = vi.hoisted(() => vi.fn<(_url: string, options: { signal: AbortSignal }) => Promise<void>>());

vi.mock('@wllama/wllama', () => ({
  Wllama: class {
    cacheManager = cache;
    loadModelFromUrl = load;
    setCompat() {}
    async exit() {}
  },
}));

let worker: EventTarget;
let response: Promise<TutorResponse>;

beforeEach(async () => {
  vi.resetModules();
  vi.clearAllMocks();
  response = new Promise<TutorResponse>(resolve => {
    worker = Object.assign(new EventTarget(), { location: window.location, postMessage: resolve });
  });
  vi.stubGlobal('self', worker);
  await import('./tutor.worker');
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function remove() {
  worker.dispatchEvent(new MessageEvent<TutorRequest>('message', { data: { type: 'remove' } }));
  return response;
}

it('reports an absent model without deleting other files or loading the model', async () => {
  cache.list.mockResolvedValueOnce([{ name: 'other-file' }]);
  expect(await remove()).toEqual({ type: 'absent' });
  expect(cache.getNameFromURL).toHaveBeenCalledWith(MODEL_URL);
  expect(cache.delete).not.toHaveBeenCalled();
  expect(load).not.toHaveBeenCalled();
});

it('reports removal only after verifying the selected file is gone', async () => {
  cache.list.mockResolvedValueOnce([{ name: 'qwen-file' }]).mockResolvedValueOnce([]);
  expect(await remove()).toEqual({ type: 'removed' });
  expect(cache.delete).toHaveBeenCalledExactlyOnceWith(MODEL_URL);
});

it('reports an error if storage silently keeps the file', async () => {
  cache.list.mockResolvedValue([{ name: 'qwen-file' }]);
  expect(await remove()).toEqual({ type: 'error', operation: 'remove' });
});

it('distinguishes unavailable storage from an empty cache', async () => {
  cache.list.mockRejectedValueOnce(new Error('Storage unavailable'));
  expect(await remove()).toEqual({ type: 'error', operation: 'remove' });
  expect(cache.delete).not.toHaveBeenCalled();
});

it('aborts loading and stays cancelled even if the runtime finishes preparing', async () => {
  load.mockResolvedValueOnce(undefined);
  worker.dispatchEvent(new MessageEvent<TutorRequest>('message', { data: { type: 'load' } }));
  worker.dispatchEvent(new MessageEvent<TutorRequest>('message', { data: { type: 'cancel' } }));
  expect(load.mock.calls[0]?.[1].signal.aborted).toBe(true);
  expect(await response).toEqual({ type: 'cancelled' });
});
