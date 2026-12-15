import { storage, STORAGE_KEYS, type SafeStorage } from '../lib/storage';
import { DEFAULT_LANG, isLang, isPublishedLang, type Lang } from './languages';

/** Home has a local Telugu view, independent of the published lesson languages. */
export function getHomeLanguage(store: SafeStorage = storage): Lang {
  const value = store.get(STORAGE_KEYS.language);
  return isLang(value) ? value : DEFAULT_LANG;
}

export function getStoredLang(store: SafeStorage = storage): Lang | null {
  const v = store.get(STORAGE_KEYS.language);
  return isPublishedLang(v) ? v : null;
}

export function storeLang(lang: Lang, store: SafeStorage = storage): void {
  store.set(STORAGE_KEYS.language, lang);
}

/**
 * Language for a visitor who arrives at "/": remembered choice first, then a
 * browser preference for a published language, otherwise English.
 */
export function pickInitialLang(stored: Lang | null, browserLanguages: readonly string[]): Lang {
  if (stored && isPublishedLang(stored)) return stored;
  for (const tag of browserLanguages) {
    const base = tag.toLowerCase().split('-')[0];
    if (isPublishedLang(base)) return base;
  }
  return DEFAULT_LANG;
}

/** Swap the language segment of a path: /en/load-balancing -> /te/load-balancing. */
export function switchLangInPath(pathname: string, to: Lang): string {
  const parts = pathname.split('/');
  if (isLang(parts[1])) {
    parts[1] = to;
    return parts.join('/') || `/${to}`;
  }
  return `/${to}`;
}
