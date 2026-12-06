/**
 * Illustrative token splits (hand-written to resemble a typical BPE tokenizer)
 * and toy 4-dimensional embeddings for semantic search.
 */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type Sample = 'english' | 'code' | 'numbers' | 'telugu';

export const SAMPLES: Record<Sample, { text: string; tokens: string[] }> = {
  english: { text: 'The cat sat on the mat.', tokens: ['The', ' cat', ' sat', ' on', ' the', ' mat', '.'] },
  code: { text: 'kubectl rollout undo deploy/web', tokens: ['k', 'ube', 'ctl', ' roll', 'out', ' undo', ' deploy', '/', 'web'] },
  numbers: { text: 'Total: 3141.59 USD', tokens: ['Total', ':', ' ', '314', '1', '.', '59', ' USD'] },
  telugu: { text: 'నమస్కారం ప్రపంచం', tokens: ['న', 'మ', 'స్', 'కా', 'రం', ' ', 'ప్ర', 'ప', 'ం', 'చ', 'ం'] },
};

export function tokenStats(s: Sample) {
  const { text, tokens } = SAMPLES[s];
  const chars = [...text].length;
  return { chars, tokens: tokens.length, perToken: Math.round((chars / tokens.length) * 10) / 10 };
}

const show = (t: string) => t.replace(/^ /, '␣');

export const EXPERIMENT: PanelModel = {
  testId: 'tok-exp',
  controls: [
    { kind: 'choice', id: 'sample', labelKey: 'exp.sample', options: (['english', 'code', 'numbers', 'telugu'] as const).map((v) => ({ value: v, labelKey: `exp.sample.${v}` })), initial: 'english' },
  ],
  evaluate(x: Inputs): Outcome {
    const s = x.sample as Sample;
    const r = tokenStats(s);
    const key = r.perToken >= 3 ? 'efficient' : r.perToken >= 2 ? 'average' : 'expensive';
    return {
      status: key === 'efficient' ? 'ok' : key === 'average' ? 'busy' : 'overloaded',
      statusKey: `exp.status.${key}`,
      metrics: [
        { labelKey: 'exp.m.chars', value: String(r.chars) },
        { labelKey: 'exp.m.tokens', value: String(r.tokens) },
        { labelKey: 'exp.m.perToken', value: String(r.perToken), ...(key === 'expensive' ? { tone: 'bad' as const } : key === 'average' ? { tone: 'warn' as const } : { tone: 'ok' as const }) },
      ],
      table: { headKeys: ['exp.col.index', 'exp.col.token'], rows: SAMPLES[s].tokens.map((t, i) => ({ cells: [String(i + 1), show(t)] })) },
    };
  },
};

type Vec = [number, number, number, number];
export const DOCS: { id: string; words: string[]; v: Vec }[] = [
  { id: 'd1', words: ['how', 'to', 'get', 'your', 'money', 'back', 'for', 'a', 'purchase'], v: [0.9, 0.1, 0.1, 0.2] },
  { id: 'd2', words: ['changing', 'or', 'ending', 'your', 'plan'], v: [0.2, 0.1, 0.95, 0] },
  { id: 'd3', words: ["can't", 'sign', 'in', 'recover', 'your', 'account'], v: [0, 0.95, 0.1, 0] },
  { id: 'd4', words: ['tracking', 'your', 'delivery'], v: [0.1, 0, 0, 0.95] },
];
export type Query = 'refund' | 'cancel' | 'password' | 'delivery';
export const QUERIES: Record<Query, { words: string[]; v: Vec; answer: string }> = {
  refund: { words: ['refund', 'my', 'order'], v: [0.85, 0, 0.1, 0.35], answer: 'd1' },
  cancel: { words: ['cancel', 'subscription'], v: [0.15, 0.05, 0.9, 0], answer: 'd2' },
  password: { words: ['forgot', 'password'], v: [0, 0.9, 0.05, 0], answer: 'd3' },
  delivery: { words: ['where', 'is', 'my', 'delivery'], v: [0.05, 0, 0, 0.9], answer: 'd4' },
};

export function cosine(a: number[], b: number[]) {
  const dot = a.reduce((s, x, i) => s + x * (b[i] ?? 0), 0);
  const n = (v: number[]) => Math.sqrt(v.reduce((s, x) => s + x * x, 0));
  return dot / (n(a) * n(b));
}

export function search(q: Query, keyword: boolean, mismatchedModel: boolean) {
  const query = QUERIES[q];
  const qv: Vec = mismatchedModel ? [query.v[3], query.v[0], query.v[1], query.v[2]] : query.v;
  const scored = DOCS.map((d) => ({ id: d.id, score: keyword ? d.words.filter((w) => query.words.includes(w)).length : Math.round(cosine(qv, d.v) * 100) / 100 }));
  scored.sort((a, b) => b.score - a.score);
  const top = scored[0];
  const key = !top || top.score === 0 ? 'noMatch' : top.id === query.answer ? 'found' : 'wrong';
  return { scored, key };
}

export const BREAK_IT: PanelModel = {
  testId: 'tok-break',
  controls: [
    { kind: 'choice', id: 'query', labelKey: 'break.query', options: (['refund', 'cancel', 'password', 'delivery'] as const).map((v) => ({ value: v, labelKey: `break.query.${v}` })), initial: 'refund' },
    { kind: 'toggle', id: 'keyword', labelKey: 'break.keyword', initial: false },
    { kind: 'toggle', id: 'mismatch', labelKey: 'break.mismatch', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const keyword = x.keyword as boolean;
    const r = search(x.query as Query, keyword, x.mismatch as boolean);
    const top = r.scored[0];
    return {
      status: r.key === 'found' ? 'ok' : r.key === 'noMatch' ? 'busy' : 'overloaded',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.method', value: keyword ? '@break.method.keyword' : '@break.method.vector' },
        { labelKey: 'break.m.top', value: top && top.score > 0 ? `@break.doc.${top.id}` : '@break.none' },
      ],
      table: {
        headKeys: ['break.col.doc', keyword ? 'break.col.shared' : 'break.col.similarity'],
        rows: r.scored.map((d, i) => ({ cells: [`@break.doc.${d.id}`, String(d.score)], ...(i === 0 && d.score > 0 ? { tone: r.key === 'found' ? ('ok' as const) : ('bad' as const) } : {}) })),
      },
    };
  },
};
