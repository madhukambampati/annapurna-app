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
  /** The original, untrusted string for a user-requested plain text download. */
  rawBackup(): string | null;
}

export function createProgressStore(store: SafeStorage, win?: Window): ProgressStore {
  const listeners = new Set<() => void>();
  function persist(p: Progress, damaged: string | null) {
    // Copy and verify before every attempt to replace a damaged record. Keep
    // the original in place on quota failure or if another tab has edited it.
    if (damaged !== null && (
      store.get(STORAGE_KEYS.progress) !== damaged ||
      !store.set(STORAGE_KEYS.damagedProgress, damaged) ||
      store.get(STORAGE_KEYS.progress) !== damaged
    )) return false;
    return store.set(STORAGE_KEYS.progress, JSON.stringify(p));
  }
  function read(repair = true) {
    const raw = store.get(STORAGE_KEYS.progress);
    const result = readStoredProgress(raw, store.get(STORAGE_KEYS.progressV1), new Date());
    const damaged = result.recovery ? raw : null;
    const saved = damaged === null || (repair && persist(result.progress, damaged));
    return { ...result, saved, pending: saved ? null : damaged, rawBackup: damaged ?? store.get(STORAGE_KEYS.damagedProgress) };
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
    } else if (e.key === STORAGE_KEYS.damagedProgress && state.pending === null) {
      publish({ ...state, rawBackup: store.get(STORAGE_KEYS.damagedProgress) });
    }
  });
  return {
    get: () => state.progress,
    update(fn) {
      const next = fn(state.progress);
      if (next === state.progress) return;
      const saved = persist(next, state.pending);
      if (saved) store.remove(STORAGE_KEYS.progressV1);
      publish({ ...state, progress: next, saved, pending: saved ? null : state.pending });
    },
    replace(p) {
      // Unlike ordinary edits, a restore must not replace even the in-memory
      // state or clear a simulated workspace until persistence is verified.
      if (!persist(p, state.pending)) return 'failed';
      const legacyCleared = store.remove(STORAGE_KEYS.progressV1);
      // Attempt every removal, even when one key is blocked.
      const workspacesCleared = [STORAGE_KEYS.terraform, STORAGE_KEYS.git, STORAGE_KEYS.docker,
        STORAGE_KEYS.linux, STORAGE_KEYS.database, STORAGE_KEYS.kubernetes].map(key => store.remove(key)).every(Boolean);
      const draftsCleared = store.remove(STORAGE_KEYS.lessonDrafts);
      publish({ ...state, progress: p, saved: true, recovery: null, pending: null });
      return legacyCleared && workspacesCleared && draftsCleared ? 'restored' : 'cleanupFailed';
    },
    clearAll() {
      const remaining = Object.values(STORAGE_KEYS).filter(key => !store.remove(key));
      // Report anything left behind without recreating a key during deletion.
      publish(remaining.length ? read(false) : { progress: emptyProgress(), saved: true, recovery: null, pending: null, rawBackup: null });
      return remaining.length === 0;
    },
    subscribe(l) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    writable: () => state.saved,
    recovery: () => state.recovery,
    rawBackup: () => state.rawBackup,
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

export function useRawBackup(): string | null {
  return useSyncExternalStore(progressStore.subscribe, progressStore.rawBackup, () => null);
}

export function useProgressUpdate() {
  return useCallback((fn: (p: Progress) => Progress) => progressStore.update(fn), []);
}
