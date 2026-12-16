/**
 * A tiny retrieval pipeline over a made-up company handbook. Real systems use
 * a neural embedding model; here an "embedding" is a bag of words (minus
 * filler words, with a simple plural rule) and similarity is the cosine
 * between two of them. That keeps every score checkable, while ranking
 * behaves like the real thing: chunks that share meaningful words score higher.
 */

export interface Chunk {
  id: string;
  /** Short source name shown as the citation. */
  source: string;
  text: string;
}

export const LEAVE_OLD: Chunk = { id: 'leave', source: 'Leave policy', text: 'Leave policy: new employees get 18 days of paid leave per year.' };
export const LEAVE_NEW: Chunk = { id: 'leave', source: 'Leave policy', text: 'Leave policy (updated): new employees get 24 days of paid leave per year.' };

export const HANDBOOK: readonly Chunk[] = [
  LEAVE_OLD,
  { id: 'wfh', source: 'Remote work', text: 'Remote work: employees may work from home up to two days per week.' },
  { id: 'probation', source: 'Probation', text: 'Probation lasts six months for new employees, with a review after three months.' },
  { id: 'laptop', source: 'IT equipment', text: 'Laptops: new employees collect a laptop from the IT desk on their first day.' },
  { id: 'password', source: 'Passwords', text: 'Passwords must be changed every ninety days and have at least twelve characters.' },
  { id: 'travel', source: 'Travel', text: 'Travel: book flights for a work trip through the travel portal, economy class only.' },
  { id: 'expenses', source: 'Expenses', text: 'Expenses: submit receipts for work costs within thirty days to be reimbursed.' },
  { id: 'canteen', source: 'Canteen', text: 'Canteen: lunch is served from twelve to two on weekdays.' },
];

export interface Question {
  id: string;
  text: string;
  /** Chunks that together contain the answer. */
  needs: string[];
}

export const QUESTIONS: readonly Question[] = [
  { id: 'leave', text: 'How many days of leave do new employees get?', needs: ['leave'] },
  { id: 'laptop', text: 'Where do I get my laptop on the first day?', needs: ['laptop'] },
  { id: 'trip', text: 'How do I book a work trip and claim the costs?', needs: ['travel', 'expenses'] },
];

const STOP = new Set(
  'a an and are at be can do for from get have how i in is it many may me must my of on or per the their through to up what when where with within'.split(' '),
);

export function terms(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w && !STOP.has(w))
    .map((w) => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w));
}

export type Vector = Map<string, number>;

export function embed(text: string): Vector {
  const v: Vector = new Map();
  for (const t of terms(text)) v.set(t, (v.get(t) ?? 0) + 1);
  return v;
}

export function cosine(a: Vector, b: Vector): number {
  let dot = 0;
  for (const [k, x] of a) dot += x * (b.get(k) ?? 0);
  const norm = (v: Vector) => Math.sqrt([...v.values()].reduce((s, x) => s + x * x, 0));
  const d = norm(a) * norm(b);
  return d === 0 ? 0 : dot / d;
}

export interface Scored {
  chunk: Chunk;
  score: number;
}

/** Every chunk ranked by similarity to the question, best first (ties keep handbook order). */
export function rank(question: string, chunks: readonly Chunk[] = HANDBOOK): Scored[] {
  const q = embed(question);
  return chunks
    .map((chunk, i) => ({ chunk, score: cosine(q, embed(chunk.text)), i }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .map(({ chunk, score }) => ({ chunk, score }));
}

export type RetrievalStatus = 'grounded' | 'partial';

export interface Retrieval {
  ranked: Scored[];
  retrieved: Scored[];
  status: RetrievalStatus;
  /** Retrieved chunks the answer does not need: extra tokens and distraction. */
  irrelevant: number;
}

export function retrieve(question: Question, k: number): Retrieval {
  const ranked = rank(question.text);
  const retrieved = ranked.slice(0, k);
  const found = question.needs.filter((id) => retrieved.some((r) => r.chunk.id === id)).length;
  const status: RetrievalStatus = found === question.needs.length ? 'grounded' : 'partial';
  return { ranked, retrieved, status, irrelevant: retrieved.filter((r) => !question.needs.includes(r.chunk.id)).length };
}

/* ---------- Break it ---------- */

export type Outcome = 'correct' | 'stale' | 'hallucinated' | 'refused';
export type RagEventType = Outcome | 'updated' | 'reindexed' | 'removed';

export interface RagEvent {
  n: number;
  type: RagEventType;
  /** For answers: the days the model said (null if it declined) and the cited source. */
  days?: number | null;
  source?: string | null;
}

export interface RagState {
  rag: boolean;
  strict: boolean;
  /** Version of the leave policy HR has published. */
  docVersion: 1 | 2;
  /** Version of the leave policy in the search index, or null if it is missing from the index. */
  indexVersion: 1 | 2 | null;
  events: RagEvent[];
  n: number;
}

export const LEAVE_QUESTION = QUESTIONS[0]!;
/** What a model "remembers" from public text on the internet: a plausible, wrong number. */
export const GUESS_DAYS = 20;
export const daysFor = (version: 1 | 2) => (version === 1 ? 18 : 24);

export function createRagState(rag = true, strict = false): RagState {
  return { rag, strict, docVersion: 1, indexVersion: 1, events: [], n: 0 };
}

export const MAX_RAG_EVENTS = 64;
const push = (s: RagState, type: RagEventType, extra: Partial<RagEvent> = {}): RagState => ({
  ...s,
  n: s.n + 1,
  events: [...s.events, { ...extra, n: s.n + 1, type }].slice(-MAX_RAG_EVENTS),
});

/** The index the retriever searches: the handbook as it was last indexed. */
export function indexedChunks(s: RagState): Chunk[] {
  return HANDBOOK.filter((c) => c.id !== 'leave').concat(s.indexVersion === null ? [] : [s.indexVersion === 1 ? LEAVE_OLD : LEAVE_NEW]);
}

/** Retrieve top 3 from the index; a chunk only counts as evidence if it shares meaningful words. */
export const MIN_SCORE = 0.3;

export function answer(s: RagState): { outcome: Outcome; days: number | null; source: string | null } {
  if (!s.rag) return s.strict ? { outcome: 'refused', days: null, source: null } : { outcome: 'hallucinated', days: GUESS_DAYS, source: null };
  const hit = rank(LEAVE_QUESTION.text, indexedChunks(s))
    .slice(0, 3)
    .find((r) => r.chunk.id === 'leave' && r.score >= MIN_SCORE);
  if (!hit) return s.strict ? { outcome: 'refused', days: null, source: null } : { outcome: 'hallucinated', days: GUESS_DAYS, source: null };
  const days = hit.chunk === LEAVE_OLD ? 18 : 24;
  return { outcome: days === daysFor(s.docVersion) ? 'correct' : 'stale', days, source: hit.chunk.source };
}

export function ask(s: RagState): RagState {
  const a = answer(s);
  return push(s, a.outcome, { days: a.days, source: a.source });
}
export const updatePolicy = (s: RagState): RagState => (s.docVersion === 2 ? s : push({ ...s, docVersion: 2 }, 'updated'));
export const reindex = (s: RagState): RagState => push({ ...s, indexVersion: s.docVersion }, 'reindexed');
export const removeFromIndex = (s: RagState): RagState => (s.indexVersion === null ? s : push({ ...s, indexVersion: null }, 'removed'));
export const setRag = (s: RagState, rag: boolean): RagState => ({ ...s, rag });
export const setStrict = (s: RagState, strict: boolean): RagState => ({ ...s, strict });
