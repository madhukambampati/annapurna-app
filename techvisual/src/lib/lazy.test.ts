import { afterEach, expect, it, vi } from 'vitest';
import { loadPagePart } from './lazy';

const failedImport = () => new TypeError('Importing a module script failed.');

afterEach(() => { vi.useRealTimers(); });

it('propagates the original error on an active page', async () => {
  const failure = failedImport();
  const load = vi.fn().mockRejectedValue(failure);
  await expect(loadPagePart(load)).rejects.toBe(failure);
  expect(load).toHaveBeenCalledTimes(1);
});

it('keeps the departing document intact and retries after restoration', async () => {
  vi.useFakeTimers();
  const load = vi.fn().mockRejectedValueOnce(failedImport()).mockResolvedValueOnce('lesson');
  const result = loadPagePart(load);
  window.dispatchEvent(new Event('beforeunload'));
  await vi.advanceTimersByTimeAsync(1_000);
  expect(load).toHaveBeenCalledTimes(1);
  window.dispatchEvent(new Event('pagehide'));
  await vi.advanceTimersByTimeAsync(10_000);
  expect(load).toHaveBeenCalledTimes(1);
  window.dispatchEvent(new Event('pageshow'));
  await expect(result).resolves.toBe('lesson');
  expect(load).toHaveBeenCalledTimes(2);
  expect(vi.getTimerCount()).toBe(0);
});

it('recovers when the user cancels a navigation without a pagehide', async () => {
  vi.useFakeTimers();
  const load = vi.fn().mockRejectedValueOnce(failedImport()).mockResolvedValueOnce('workshop');
  const result = loadPagePart(load);
  window.dispatchEvent(new Event('beforeunload'));
  await vi.advanceTimersByTimeAsync(5_000);
  await expect(result).resolves.toBe('workshop');
  expect(load).toHaveBeenCalledTimes(2);
});

it('returns a persistent failure to the normal retry UI after the user resumes', async () => {
  const failure = failedImport();
  const load = vi.fn().mockRejectedValue(failure);
  const result = loadPagePart(load);
  window.dispatchEvent(new Event('beforeunload'));
  await Promise.resolve();
  window.dispatchEvent(new Event('keydown'));
  await expect(result).rejects.toBe(failure);
  expect(load).toHaveBeenCalledTimes(2);
});

it('does not treat an unrelated module exception as a cancelled download', async () => {
  const failure = new TypeError('Cannot read properties of undefined');
  const result = loadPagePart(() => Promise.reject(failure));
  window.dispatchEvent(new Event('beforeunload'));
  await expect(result).rejects.toBe(failure);
});
