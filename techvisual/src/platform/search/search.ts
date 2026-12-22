/**
 * Local search engine (pure). The whole catalogue is small enough to search in
 * memory on every keystroke. Only the public filters are shareable.
 */
import { closestWord } from './spelling';
import { discovery, searchAliases } from './discovery';
import type { ItemKind, Level } from '../../data/types';

// A programming course is searchable but is not a lesson or career path.
// Preserve the narrower ItemKind for callers using only the activity catalogue.
export type SearchKind = ItemKind | 'programming' | 'studio';

export interface SearchDoc<K extends SearchKind = ItemKind> {
  key: `${K}:${string}`;
  kind: K;
  title: string;
  summary: string;
  tags: readonly string[];
  url: string;
  level?: Level;
  /** Topic id, for the technology filter. */
  topic?: string;
}

export interface SearchFilters {
  kinds?: readonly SearchKind[];
  levels?: readonly Level[];
  topic?: string;
}

export interface SearchHit<K extends SearchKind = ItemKind> {
  doc: SearchDoc<K>;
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
    .filter((word) => /[a-z0-9]/.test(word));
}

// Catalogue entries are immutable. Cache only public search terms, never a query.
const index = new WeakMap<SearchDoc<SearchKind>, { title: Set<string>; tags: Set<string>; summary: Set<string> }>();

function fields(doc: SearchDoc<SearchKind>) {
  const cached = index.get(doc);
  if (cached) return cached;
  const terms = {
    title: new Set(tokenize(doc.title)),
    tags: new Set(tokenize(doc.tags.join(' ') + ' ' + searchAliases(doc.key))),
    summary: new Set(tokenize(doc.summary)),
  };
  index.set(doc, terms);
  return terms;
}

function eligible(doc: SearchDoc<SearchKind>, filters: SearchFilters) {
  return (!filters.kinds?.length || filters.kinds.includes(doc.kind))
    && (!filters.levels?.length || (!!doc.level && filters.levels.includes(doc.level)))
    && (!filters.topic || doc.topic === filters.topic);
}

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

/** Every subject word must match the title, tags or summary (as a word or word prefix). */
export function search<K extends SearchKind>(docs: readonly SearchDoc<K>[], query: string, filters: SearchFilters = {}, limit = docs.length): SearchHit<K>[] {
  const terms = tokenize(query.slice(0, MAX_QUERY_LENGTH));
  // A blank box can list a whole category. Punctuation or text outside
  // the indexed alphabet is an actual query and must not list everything.
  if (!terms.length && query.trim()) return [];
  const { words: q, broad, boost } = discovery(terms);
  const phrase = q.join(' ');
  const hits: SearchHit<K>[] = [];
  for (const doc of docs) {
    if (!eligible(doc, filters)) continue;
    if (q.length === 0) {
      const score = boost(doc.key, doc.level);
      if (!broad || score) hits.push({ doc, score });
      continue;
    }
    const { title, tags, summary } = fields(doc);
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
    const heading = tokenize(doc.title).join(' ');
    if (heading === phrase) score += 60;
    else if (q.length === 1 && sameWord(heading, phrase)) score += 30;
    else if (heading.startsWith(phrase + ' ')) score += 12;
    else if (q.length > 1 && heading.includes(phrase)) score += 10;
    // Lead with teaching material for the subject itself. An interview or
    // assessment can contain that entire subject name in its own title.
    if (heading.includes(phrase) && (doc.kind === 'topic' || doc.kind === 'lesson')) score += 12;
    hits.push({ doc, score: score + boost(doc.key, doc.level) });
  }
  // For equally strong hits, surface a beginner lesson in catalogue order.
  const starter = (h: SearchHit<K>) => Number(h.doc.kind === 'lesson' && h.doc.level === 'beginner');
  return hits.sort((a, b) => b.score - a.score || starter(b) - starter(a)).slice(0, limit);
}

interface SearchResults<K extends SearchKind> {
  hits: SearchHit<K>[];
  suggestion?: string;
}

/**
 * Prefer the user's own query, including prefixes. A weak stem match can
 * hide a missed double consonant (programing → program). A suggested
 * spelling must actually produce results under the selected filters.
 * Help calls search() directly for answers and uses corrections only for links.
 */
export function searchWithSuggestion<K extends SearchKind>(
  docs: readonly SearchDoc<K>[], query: string, filters: SearchFilters = {}, limit = docs.length,
): SearchResults<K> {
  const hits = search(docs, query, filters, limit);
  const { words: terms } = discovery(tokenize(query.slice(0, MAX_QUERY_LENGTH)));
  if (!terms.length || terms.length > 8) return { hits };

  // Only revisit a stem-only match when the catalogue actually contains the
  // doubled spelling. Keep genuine words and partial searches unchanged.
  const doubled = /([bcdfghjklmnpqrstvwxyz])(ing|ed)$/;
  if (hits.length && !terms.some(term => doubled.test(term))) return { hits };

  const vocabulary = new Set<string>();
  for (const doc of docs) {
    if (!eligible(doc, filters)) continue;
    const { title, tags } = fields(doc);
    for (const word of title) vocabulary.add(word);
    for (const word of tags) vocabulary.add(word);
  }
  const suggestion = terms.map(term => {
    if (vocabulary.has(term)) return term;
    if (!hits.length) return closestWord(term, vocabulary) ?? term;
    const candidate = term.replace(doubled, '$1$1$2');
    if (!vocabulary.has(candidate)) return term;
    const literal = hits.some(({ doc }) => Object.values(fields(doc)).some(words =>
      [...words].some(word => word.startsWith(term))));
    return literal ? term : candidate;
  }).join(' ');
  if (suggestion === terms.join(' ')) return { hits };
  const corrected = search(docs, suggestion, filters, limit);
  return corrected.length ? { hits: corrected, suggestion } : { hits };
}
