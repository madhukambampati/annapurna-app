import { useCallback, useSyncExternalStore } from 'react';
import { storage, STORAGE_KEYS, type SafeStorage } from '../../lib/storage';
import { emptyProgress, readStoredProgress, type Progress, type Recovery } from './model';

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
  /** Explanation of a repair for the current visit, never part of a backup. */
  recovery(): Recovery;
}

export function createProgressStore(store: SafeStorage, win?: Window): ProgressStore {
  const listeners = new Set<() => void>();
  const persist = (p: Progress) => store.set(STORAGE_KEYS.progress, JSON.stringify(p));
  function read(repair = true) {
    const raw = store.get(STORAGE_KEYS.progress);
    const result = readStoredProgress(raw, store.get(STORAGE_KEYS.progressV1), new Date());
    // Never delete first. A denied write leaves both original keys intact.
    // A concurrent edit from another tab also takes precedence over a repair.
    const saved = !result.recovery || (repair && store.get(STORAGE_KEYS.progress) === raw && persist(result.progress));
    return { ...result, saved };
  }
  // Recover once at startup, outside React render. Snapshot getters must be
  // stable and side effect free even when React checks them repeatedly.
  let state = read();
  const publish = (next: typeof state) => {
    state = next;
    listeners.forEach(l => l());
  };
  win?.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEYS.progress || e.key === null) {
      publish(read());
    }
  });
  return {
    get: () => state.progress,
    update(fn) {
      const next = fn(state.progress);
      if (next === state.progress) return;
      const saved = persist(next);
      if (saved) store.remove(STORAGE_KEYS.progressV1);
      publish({ progress: next, saved, recovery: state.recovery });
    },
    replace(p) {
      // Unlike ordinary edits, a restore must not replace even the in-memory
      // state or clear a simulated workspace until persistence is verified.
      if (!persist(p)) return 'failed';
      const legacyCleared = store.remove(STORAGE_KEYS.progressV1);
      const terraformCleared = store.remove(STORAGE_KEYS.terraform);
      const gitCleared = store.remove(STORAGE_KEYS.git);
      const draftsCleared = store.remove(STORAGE_KEYS.lessonDrafts);
      publish({ progress: p, saved: true, recovery: null });
      return legacyCleared && terraformCleared && gitCleared && draftsCleared ? 'restored' : 'cleanupFailed';
    },
    clearAll() {
      const remaining = Object.values(STORAGE_KEYS).filter(key => !store.remove(key));
      // Report anything left behind without recreating a key during deletion.
      publish(remaining.length ? read(false) : { progress: emptyProgress(), saved: true, recovery: null });
      return remaining.length === 0;
    },
    subscribe(l) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    writable: () => state.saved,
    recovery: () => state.recovery,
  };
}

export const progressStore = createProgressStore(storage, typeof window === 'undefined' ? undefined : window);

const EMPTY = emptyProgress();

export function useProgress(): Progress {
  return useSyncExternalStore(progressStore.subscribe, progressStore.get, () => EMPTY);
}

export function useProgressRecovery(): Recovery {
  return useSyncExternalStore(progressStore.subscribe, progressStore.recovery, () => null);
}

export function useProgressUpdate() {
  return useCallback((fn: (p: Progress) => Progress) => progressStore.update(fn), []);
}
