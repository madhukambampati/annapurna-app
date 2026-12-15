import { useCallback, useSyncExternalStore } from 'react';
import { storage, STORAGE_KEYS, type SafeStorage } from '../../lib/storage';
import { emptyProgress, loadFromRaw, type Progress } from './model';

/**
 * Client-side progress store shared by every page. Reads once, writes through
 * SafeStorage (never throws) and listens for changes from other tabs.
 */
export interface ProgressStore {
  get(): Progress;
  update(fn: (p: Progress) => Progress): void;
  replace(p: Progress): 'restored' | 'failed' | 'cleanupFailed';
  /** True only when every TechVisual localStorage key is gone. */
  clearAll(): boolean;
  subscribe(listener: () => void): () => void;
  /** False when the latest progress is only available in this tab. */
  writable(): boolean;
}

export function createProgressStore(store: SafeStorage, win?: Window): ProgressStore {
  let state: Progress | null = null;
  let ok = true;
  const listeners = new Set<() => void>();
  const read = () => loadFromRaw(store.get(STORAGE_KEYS.progress), store.get(STORAGE_KEYS.progressV1), new Date());
  const emit = () => listeners.forEach((l) => l());
  const persist = (p: Progress) => store.set(STORAGE_KEYS.progress, JSON.stringify(p));
  const publish = (p: Progress, saved: boolean) => {
    state = p;
    ok = saved;
    emit();
  };
  win?.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEYS.progress || e.key === null) {
      publish(read(), true);
    }
  });
  return {
    get: () => (state ??= read()),
    update(fn) {
      const current = state ?? read();
      const next = fn(current);
      if (next === current) return;
      const saved = persist(next);
      if (saved) store.remove(STORAGE_KEYS.progressV1);
      publish(next, saved);
    },
    replace(p) {
      // Unlike ordinary edits, a restore must not replace even the in-memory
      // state or clear a simulated workspace until persistence is verified.
      if (!persist(p)) return 'failed';
      const legacyCleared = store.remove(STORAGE_KEYS.progressV1);
      const workspaceCleared = store.remove(STORAGE_KEYS.terraform);
      publish(p, true);
      return legacyCleared && workspaceCleared ? 'restored' : 'cleanupFailed';
    },
    clearAll() {
      const remaining = Object.values(STORAGE_KEYS).filter(key => !store.remove(key));
      publish(remaining.length ? read() : emptyProgress(), true);
      return remaining.length === 0;
    },
    subscribe(l) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    writable: () => ok,
  };
}

export const progressStore = createProgressStore(storage, typeof window === 'undefined' ? undefined : window);

const EMPTY = emptyProgress();

export function useProgress(): Progress {
  return useSyncExternalStore(progressStore.subscribe, progressStore.get, () => EMPTY);
}

export function useProgressUpdate() {
  return useCallback((fn: (p: Progress) => Progress) => progressStore.update(fn), []);
}
