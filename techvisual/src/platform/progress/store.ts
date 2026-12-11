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
  replace(p: Progress): void;
  /** Delete every TechVisual key from this browser. */
  clearAll(): void;
  subscribe(listener: () => void): () => void;
  /** False when the last write failed (private mode, quota, disabled storage). */
  writable(): boolean;
}

export function createProgressStore(store: SafeStorage, win?: Window): ProgressStore {
  let state: Progress | null = null;
  let ok = true;
  const listeners = new Set<() => void>();
  const read = () => loadFromRaw(store.get(STORAGE_KEYS.progress), store.get(STORAGE_KEYS.progressV1));
  const emit = () => listeners.forEach((l) => l());
  const save = (p: Progress) => {
    state = p;
    ok = store.set(STORAGE_KEYS.progress, JSON.stringify(p));
    if (ok) store.remove(STORAGE_KEYS.progressV1);
    emit();
  };
  win?.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEYS.progress || e.key === null) {
      state = read();
      emit();
    }
  });
  return {
    get: () => (state ??= read()),
    update(fn) {
      const current = state ?? read();
      const next = fn(current);
      if (next !== current) save(next);
    },
    replace(p) { store.remove(STORAGE_KEYS.terraform); save(p); },
    clearAll() {
      for (const key of Object.values(STORAGE_KEYS)) store.remove(key);
      state = emptyProgress();
      emit();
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
