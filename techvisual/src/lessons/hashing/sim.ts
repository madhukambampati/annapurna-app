/**
 * Hash table model for the hashing lesson: separate chaining, a choice of
 * hash functions, load factor and resizing, and a key that changes after it
 * was stored. Deliberately small; real tables (Java HashMap, Python dict)
 * add tree bins, open addressing, randomised seeds and more.
 */

export const NAMES = [
  'Asha', 'Ravi', 'Mira', 'Kiran', 'Sita', 'Arjun', 'Divya', 'Rahul', 'Lakshmi', 'Vikram', 'Anil', 'Priya',
  'Suresh', 'Meena', 'Gopal', 'Kavya', 'Naveen', 'Uma', 'Harish', 'Padma', 'Teja', 'Swathi', 'Vamsi', 'Bhavana',
] as const;

export type HashFn = 'good' | 'letterSum' | 'firstLetter' | 'length' | 'constant';

/** Letter value used by the simple hashes: a = 1 … z = 26, anything else 0. */
const letter = (c: string) => {
  const v = c.toLowerCase().charCodeAt(0) - 96;
  return v >= 1 && v <= 26 ? v : 0;
};

/** The hash code of a key (before reducing it to a bucket index). */
export function hashCode(key: string, fn: HashFn): number {
  switch (fn) {
    case 'constant':
      return 0;
    case 'length':
      return key.length;
    case 'firstLetter':
      return letter(key[0] ?? '');
    case 'letterSum':
      return [...key].reduce((s, c) => s + letter(c), 0);
    case 'good': {
      // Polynomial rolling hash (like Java's String.hashCode), kept positive and below 2^31.
      let h = 0;
      for (const c of key) h = (h * 31 + c.charCodeAt(0)) % 2147483647;
      return h;
    }
  }
}

export const bucketOf = (hash: number, size: number) => hash % size;

export interface TableStats {
  buckets: string[][];
  loadFactor: number;
  longestChain: number;
  emptyBuckets: number;
  /** Average key comparisons to find a key that is in the table. */
  avgComparisons: number;
}

export function buildTable(keys: readonly string[], size: number, fn: HashFn): TableStats {
  const buckets: string[][] = Array.from({ length: size }, () => []);
  for (const k of keys) buckets[bucketOf(hashCode(k, fn), size)]!.push(k);
  // A key at position i in its chain takes i + 1 comparisons to find.
  const total = buckets.reduce((s, b) => s + (b.length * (b.length + 1)) / 2, 0);
  return {
    buckets,
    loadFactor: keys.length / size,
    longestChain: Math.max(0, ...buckets.map((b) => b.length)),
    emptyBuckets: buckets.filter((b) => b.length === 0).length,
    avgComparisons: keys.length ? total / keys.length : 0,
  };
}

/** Average comparisons for a linear search through an unsorted list of n keys. */
export const linearSearchComparisons = (n: number) => (n ? (n + 1) / 2 : 0);

// ---------------------------------------------------------------------------
// Break it: resizing and a key that changes after it was stored.

export const START_SIZE = 4;
export const MAX_LOAD = 0.75;
export const BATCH = 4;
export const MUTATED_KEY = 'Asha K';
export const MAX_HASH_EVENTS = 8;

export interface Entry {
  key: string;
  value: number;
  /** Hash code computed when the entry was stored (tables cache it). */
  hash: number;
}

export type HashEventType = 'inserted' | 'resized' | 'found' | 'lost' | 'mutated' | 'blocked' | 'full';

export interface HashEvent {
  n: number;
  type: HashEventType;
  count?: number;
  size?: number;
  comparisons?: number;
  key?: string;
}

export interface BreakState {
  size: number;
  resize: boolean;
  immutable: boolean;
  entries: Entry[];
  events: HashEvent[];
}

export const createBreakState = (resize = true, immutable = false): BreakState => ({
  size: START_SIZE,
  resize,
  immutable,
  entries: [],
  events: [],
});

const log = (s: BreakState, e: Omit<HashEvent, 'n'>): HashEvent[] =>
  [...s.events, { n: (s.events.at(-1)?.n ?? 0) + 1, ...e }].slice(-MAX_HASH_EVENTS);

export const breakLoadFactor = (s: BreakState) => s.entries.length / s.size;

export function chainLengths(s: BreakState): number[] {
  const lengths = new Array<number>(s.size).fill(0);
  for (const e of s.entries) lengths[bucketOf(e.hash, s.size)]! += 1;
  return lengths;
}

/** Insert the next few names; with resizing on, double the table when the load factor passes MAX_LOAD. */
export function insertBatch(s: BreakState): BreakState {
  const next = NAMES.slice(s.entries.length, s.entries.length + BATCH);
  if (next.length === 0) return { ...s, events: log(s, { type: 'full' }) };
  let size = s.size;
  let events = s.events;
  const entries = [...s.entries];
  for (const key of next) {
    entries.push({ key, value: entries.length + 1, hash: hashCode(key, 'good') });
    if (s.resize && entries.length / size > MAX_LOAD) {
      size *= 2;
      events = log({ ...s, events }, { type: 'resized', size });
    }
  }
  events = log({ ...s, events }, { type: 'inserted', count: entries.length, size });
  return { ...s, size, entries, events };
}

/** Change the first key after it was stored, as code that mutates a key object would. */
export function mutateKey(s: BreakState): BreakState {
  const target = s.entries.find((e) => e.key === NAMES[0]);
  if (!target) return s;
  if (s.immutable) return { ...s, events: log(s, { type: 'blocked', key: NAMES[0] }) };
  // The entry stays in the bucket chosen by its old hash: nothing tells the table the key changed.
  const entries = s.entries.map((e) => (e === target ? { ...e, key: MUTATED_KEY } : e));
  return { ...s, entries, events: log(s, { type: 'mutated', key: MUTATED_KEY }) };
}

export interface Lookup {
  found: boolean;
  comparisons: number;
}

/** Look a key up the way a table does: hash it, go to one bucket, compare keys in that chain. */
export function lookup(s: BreakState, key: string): Lookup {
  const h = hashCode(key, 'good');
  const chain = s.entries.filter((e) => bucketOf(e.hash, s.size) === bucketOf(h, s.size));
  let comparisons = 0;
  for (const e of chain) {
    comparisons += 1;
    if (e.hash === h && e.key === key) return { found: true, comparisons };
  }
  return { found: false, comparisons };
}

export function runLookup(s: BreakState, key: string): BreakState {
  const r = lookup(s, key);
  return { ...s, events: log(s, { type: r.found ? 'found' : 'lost', key, comparisons: r.comparisons }) };
}

/** True when an entry is stored but cannot be found by its own (current) key. */
export const hasLostEntry = (s: BreakState) => s.entries.some((e) => !lookup(s, e.key).found);

export const setResize = (s: BreakState, resize: boolean): BreakState => ({ ...createBreakState(resize, s.immutable) });
export const setImmutable = (s: BreakState, immutable: boolean): BreakState => ({ ...createBreakState(s.resize, immutable) });
