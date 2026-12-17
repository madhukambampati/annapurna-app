/**
 * localStorage access that never throws. Storage can be unavailable (private
 * mode, disabled cookies, quota exceeded, sandboxed iframes); the site must
 * keep working, just without remembering anything.
 */
export interface SafeStorage {
  get(key: string): string | null;
  set(key: string, value: string): boolean;
  remove(key: string): boolean;
}

export function createSafeStorage(getStore: () => Storage | undefined): SafeStorage {
  return {
    get(key) {
      try {
        return getStore()?.getItem(key) ?? null;
      } catch {
        return null;
      }
    },
    set(key, value) {
      try {
        const store = getStore();
        if (!store) return false;
        // Do not overwrite an unreadable record. A write only counts if the
        // same value is available on readback, even if setItem silently failed.
        if (store.getItem(key) === value) return true;
        store.setItem(key, value);
        return store.getItem(key) === value;
      } catch {
        return false;
      }
    },
    remove(key) {
      try {
        const store = getStore();
        if (!store) return false;
        store.removeItem(key);
        return store.getItem(key) === null;
      } catch {
        return false;
      }
    },
  };
}

export const storage: SafeStorage = createSafeStorage(() =>
  typeof window === 'undefined' ? undefined : window.localStorage,
);

export const tabStorage: SafeStorage = createSafeStorage(() =>
  typeof window === 'undefined' ? undefined : window.sessionStorage,
);

/** All keys this site writes. Keep in one place so privacy docs stay accurate. */
export const STORAGE_KEYS = {
  language: 'techvisual.lang',
  /** All learning progress (src/platform/progress/model.ts). */
  progress: 'techvisual.progress.v2',
  /** Most recent damaged progress, saved verbatim before repair. Never imported as progress. */
  damagedProgress: 'techvisual.progress.damaged.v2',
  lessonDrafts: 'techvisual.lesson-drafts.v1',
  /** Old format, migrated to v2 on first read and then removed. */
  progressV1: 'techvisual.progress.v1',
  /** Old narration setting; deleted on start-up (src/lib/legacyAudio.ts). */
  narration: 'techvisual.narration',
  /** Optional "Read aloud" for diagram steps: 'on' | 'off'. Off unless chosen. */
  readAloud: 'techvisual.readAloud',
  theme: 'techvisual.theme',
  git: 'techvisual.git.v1',
  linux: 'techvisual.linux.v1',
  docker: 'techvisual.docker.v1',
  database: 'techvisual.database.v1',
  kubernetes: 'techvisual.kubernetes.v1',
  terraform: 'techvisual.terraform.v1',
  /** Last catalogue query for this tab, sessionStorage only. */
  search: 'techvisual.search.v1',
} as const;
