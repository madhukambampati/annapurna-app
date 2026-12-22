import { useCallback, useSyncExternalStore } from 'react';
import { storage, LAB_STORAGE_KEYS, STORAGE_KEYS, type SafeStorage } from '../../lib/storage';
import { emptyProgress, joinProgress, readMore, readStoredProgress, sameRecords, savedRecords, type Progress, type Recovery } from './model';
import { mergeBuild } from './pythonBuild';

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

/** Original text of any damaged record, copied verbatim before a repair. */
interface Damage { main: string | null; more: string | null }
const originals = (d: Damage) => [d.main, d.more].filter(text => text !== null).join('\n');

// Remember which damaged copy has been searched for practice, without keeping
// a second copy. A restore marks it too, so old work cannot return afterwards.
function fingerprint(text: string) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return `${text.length}-${(hash >>> 0).toString(36)}`;
}

export function createProgressStore(store: SafeStorage, win?: Window): ProgressStore {
  const { progress: mainKey, moreProgress: moreKey, damagedProgress: copyKey, progressV1: oldKey } = STORAGE_KEYS;
  const listeners = new Set<() => void>();
  function persist(p: Progress, damage: Damage | null, replacing = false) {
    // Copy and verify before every attempt to replace a damaged record. Keep
    // the original in place on quota failure or if another tab has edited it.
    const intact = () => !damage || ((damage.main === null || store.get(mainKey) === damage.main)
      && (damage.more === null || store.get(moreKey) === damage.more));
    if (damage && (!intact() || !store.set(copyKey, originals(damage)) || !intact())) return false;
    const { main, more, all } = savedRecords(p);
    const copy = store.get(copyKey);
    const marked = copy?.includes('"pythonBuild"');
    const extra = Object.keys(more).length || marked
      ? JSON.stringify({ version: 1, ...(marked ? { checked: fingerprint(copy!) } : {}), ...more }) : null;
    const text = JSON.stringify(main);
    // Another tab reads a second record without a main one as a deletion.
    if (store.get(mainKey) === null && !store.set(mainKey, text)) return false;
    const before = store.get(moreKey);
    let separate = extra === null ? before === null || store.remove(moreKey) : store.set(moreKey, extra);
    if (!separate && replacing) {
      // Never leave the replaced learner's practice behind to be merged later.
      if (!store.remove(moreKey)) return false;
    }
    separate ||= extra === null;
    // Out of space for a second key: v2 can still hold everything, as before.
    const saved = store.set(mainKey, separate ? text : JSON.stringify(all));
    if (!saved && replacing && before !== null) store.set(moreKey, before);
    return saved;
  }
  function read(repair = true) {
    const raw = store.get(mainKey);
    const now = new Date();
    const result = readStoredProgress(raw, store.get(oldKey), now);
    // Older builds cannot delete the second record. No main record means the
    // learner deleted their progress there, so do not bring practice back.
    const moreRaw = raw === null ? null : store.get(moreKey);
    const more = readMore(moreRaw, now);
    const copy = raw === null ? null : store.get(copyKey);
    const unread = copy !== null && more.checked !== fingerprint(copy) ? copy : null;
    const progress = joinProgress(result.progress, more, unread, now);
    const damage = result.recovery || more.damaged
      ? { main: result.recovery ? raw : null, more: more.damaged ? moreRaw : null } : null;
    const recovery: Recovery = result.recovery ?? (more.damaged ? 'repaired' : null);
    // Move practice out of the reach of older builds as soon as it is found.
    const wanted = savedRecords(progress).more;
    const current = savedRecords(joinProgress(emptyProgress(), more, null)).more;
    const moved = raw !== null && (!sameRecords(current, wanted) || !!result.progress.pythonBuild);
    const saved = damage || moved ? (repair && persist(progress, damage)) || (!damage && !repair) : true;
    return { progress, recovery, saved, pending: saved ? null : damage, rawBackup: damage ? originals(damage) : store.get(copyKey) };
  }
  // Recover once at startup, outside React render. Snapshot getters must be
  // stable and side effect free even when React checks them repeatedly.
  if (store.get(mainKey) === null && store.get(moreKey) !== null) store.remove(moreKey);
  let state = read();
  const publish = (next: typeof state) => {
    state = next;
    listeners.forEach(l => l());
  };
  win?.addEventListener('storage', (e) => {
    if (e.key === mainKey || e.key === moreKey || e.key === null) {
      if (e.key === mainKey && e.oldValue !== null && e.newValue === null) store.remove(moreKey);
      publish(read());
    } else if (e.key === copyKey && state.pending === null) {
      publish({ ...state, rawBackup: store.get(copyKey) });
    }
  });
  return {
    get: () => state.progress,
    update(fn) {
      let next = fn(state.progress);
      if (next === state.progress) return;
      // A second tab may have saved practice since this one last looked.
      const latest = store.get(mainKey) === null ? undefined : readMore(store.get(moreKey), new Date()).pythonBuild;
      const pythonBuild = mergeBuild(next.pythonBuild, latest);
      if (pythonBuild) next = { ...next, pythonBuild };
      const saved = persist(next, state.pending);
      if (saved) store.remove(oldKey);
      publish({ ...state, progress: next, saved, pending: saved ? null : state.pending });
    },
    replace(p) {
      // Unlike ordinary edits, a restore must not replace even the in-memory
      // state or clear a simulated workspace until persistence is verified.
      if (!persist(p, state.pending, true)) return 'failed';
      const legacyCleared = store.remove(oldKey);
      // Attempt every removal, even when one key is blocked.
      const workspacesCleared = Object.values(LAB_STORAGE_KEYS).map(key => store.remove(key)).every(Boolean);
      const draftsCleared = [STORAGE_KEYS.lessonDrafts, STORAGE_KEYS.pythonDrafts].map(key => store.remove(key)).every(Boolean);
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
