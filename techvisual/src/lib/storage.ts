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
        store.setItem(key, value);
        return true;
      } catch {
        return false;
      }
    },
    remove(key) {
      try {
        const store = getStore();
        if (!store) return false;
        store.removeItem(key);
        return true;
      } catch {
        return false;
      }
    },
  };
}

export const storage: SafeStorage = createSafeStorage(() =>
  typeof window === 'undefined' ? undefined : window.localStorage,
);

/** All keys this site writes. Keep in one place so privacy docs stay accurate. */
export const STORAGE_KEYS = {
  language: 'techvisual.lang',
  progress: 'techvisual.progress.v1',
  learning: 'techvisual.learning.v1',
  narration: 'techvisual.narration',
} as const;
