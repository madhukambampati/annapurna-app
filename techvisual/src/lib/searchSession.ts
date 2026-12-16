import { MAX_QUERY_LENGTH } from '../platform/search/search';
import { STORAGE_KEYS, tabStorage } from './storage';

// History entries hold only an opaque ID. Remember a few entries in memory
// for Back and Forward. Only the active term survives a refresh in this tab.
const entries = new Map<string, string>();
const key = STORAGE_KEYS.search;

export function newSearchId() {
  return crypto.getRandomValues(new Uint32Array(3)).join('-');
}

export function cleanQuery(text: string): string {
  return text.replace(/[\r\n]/g, '').slice(0, MAX_QUERY_LENGTH);
}

export function readSearch(id: string): string {
  if (entries.has(id)) return entries.get(id)!;
  const saved = tabStorage.get(key);
  if (!saved || saved.length > 1024) return '';
  try {
    const draft = JSON.parse(saved);
    return draft?.id === id && typeof draft.text === 'string' ? cleanQuery(draft.text) : '';
  } catch {
    return '';
  }
}

export function rememberSearch(id: string, text: string) {
  entries.delete(id);
  entries.set(id, text);
  if (entries.size > 8) entries.delete(entries.keys().next().value!);
  if (!text || !tabStorage.set(key, JSON.stringify({ id, text }))) tabStorage.remove(key);
}

export function clearSearchSession() {
  entries.clear();
  return tabStorage.get(key) === null || tabStorage.remove(key);
}
