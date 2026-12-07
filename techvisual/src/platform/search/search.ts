/**
 * Local search engine (pure). The whole catalogue is small enough to search in
 * memory on every keystroke; nothing is sent anywhere.
 */
import type { ItemKey, ItemKind, Level } from '../../data/types';

export interface SearchDoc {
  key: ItemKey;
  kind: ItemKind;
  title: string;
  summary: string;
  tags: readonly string[];
  url: string;
  level?: Level;
  /** Topic id, for the technology filter. */
  topic?: string;
}

export interface SearchFilters {
  kinds?: readonly ItemKind[];
  levels?: readonly Level[];
  topic?: string;
}

export interface SearchHit {
  doc: SearchDoc;
  score: number;
}

export const MAX_QUERY_LENGTH = 100;

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .split(/[\s-]+/)
    .map((w) => w.replace(/^\.+|\.+$/g, ''))
    .filter(Boolean);
}

const words = (s: string) => new Set(tokenize(s));

/**
 * Possible base forms of a word, for matching only: "hashing" and "hashes"
 * match "hash", "tables" matches "table", "queries" matches "query".
 * Words of 3 letters or fewer are left alone.
 */
export function stems(word: string): string[] {
  const out = [word];
  if (word.length <= 3) return out;
  if (word.endsWith('ies') && word.length > 4) out.push(`${word.slice(0, -3)}y`);
  for (const suffix of ['ing', 'es', 'ed', 's']) {
    if (word.endsWith(suffix) && word.length - suffix.length >= 3) out.push(word.slice(0, -suffix.length));
  }
  return out;
}
const sameWord = (a: string, b: string) => {
  const sa = stems(a);
  return stems(b).some((x) => sa.includes(x));
};

function tokenScore(token: string, title: Set<string>, tags: Set<string>, summary: Set<string>): number {
  const match = (set: Set<string>) => {
    if (set.has(token)) return 2;
    for (const w of set) if (w.startsWith(token)) return 1;
    for (const w of set) if (sameWord(w, token)) return 1;
    return 0;
  };
  return match(title) * 6 + match(tags) * 4 + match(summary) * 1;
}

/** Every query word must match the title, tags or summary (as a word or word prefix). */
export function search(docs: readonly SearchDoc[], query: string, filters: SearchFilters = {}, limit = 30): SearchHit[] {
  const q = tokenize(query.slice(0, MAX_QUERY_LENGTH));
  const phrase = q.join(' ');
  const hits: SearchHit[] = [];
  for (const doc of docs) {
    if (filters.kinds?.length && !filters.kinds.includes(doc.kind)) continue;
    if (filters.levels?.length && (!doc.level || !filters.levels.includes(doc.level))) continue;
    if (filters.topic && doc.topic !== filters.topic) continue;
    if (q.length === 0) {
      hits.push({ doc, score: 0 });
      continue;
    }
    const title = words(doc.title);
    const tags = words(doc.tags.join(' '));
    const summary = words(doc.summary);
    let score = 0;
    let all = true;
    for (const token of q) {
      const s = tokenScore(token, title, tags, summary);
      if (s === 0) {
        all = false;
        break;
      }
      score += s;
    }
    if (!all) continue;
    if (q.length > 1 && tokenize(doc.title).join(' ').includes(phrase)) score += 10;
    hits.push({ doc, score });
  }
  return hits.sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title)).slice(0, limit);
}
