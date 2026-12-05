import { describe, expect, it } from 'vitest';
import {
  answer, ask, cosine, createRagState, embed, HANDBOOK, QUESTIONS, rank, reindex, removeFromIndex, retrieve, setRag, setStrict, terms,
  updatePolicy,
} from './sim';

const q = (id: string) => QUESTIONS.find((x) => x.id === id)!;

describe('embedding and similarity', () => {
  it('drops filler words and folds simple plurals', () => {
    expect(terms('How many days of leave do new employees get?')).toEqual(['day', 'leave', 'new', 'employee']);
  });

  it('cosine is 1 for identical text, 0 with nothing in common', () => {
    expect(cosine(embed('paid leave days'), embed('paid leave days'))).toBeCloseTo(1, 10);
    expect(cosine(embed('paid leave'), embed('canteen lunch'))).toBe(0);
  });

  it('ranks the chunk with the answer first for single-chunk questions', () => {
    expect(rank(q('leave').text)[0]!.chunk.id).toBe('leave');
    expect(rank(q('leave').text)[0]!.score).toBeCloseTo(0.75, 2);
    expect(rank(q('laptop').text)[0]!.chunk.id).toBe('laptop');
    expect(rank(q('trip').text).slice(0, 2).map((r) => r.chunk.id)).toEqual(['travel', 'expenses']);
  });
});

describe('retrieval', () => {
  it('a question that needs two chunks is only partly answered with k = 1', () => {
    expect(retrieve(q('trip'), 1).status).toBe('partial');
    expect(retrieve(q('trip'), 2)).toMatchObject({ status: 'grounded', irrelevant: 0 });
  });

  it('a larger k keeps the answer but adds irrelevant chunks', () => {
    expect(retrieve(q('leave'), 1)).toMatchObject({ status: 'grounded', irrelevant: 0 });
    expect(retrieve(q('leave'), 5)).toMatchObject({ status: 'grounded', irrelevant: 4 });
    expect(retrieve(q('leave'), 5).ranked).toHaveLength(HANDBOOK.length);
  });
});

describe('break it', () => {
  it('answers correctly from a fresh index, with a citation', () => {
    expect(answer(createRagState())).toEqual({ outcome: 'correct', days: 18, source: 'Leave policy' });
  });

  it('without retrieval the model makes a number up, unless told to answer only from sources', () => {
    const off = setRag(createRagState(), false);
    expect(answer(off)).toMatchObject({ outcome: 'hallucinated', days: 20, source: null });
    expect(answer(setStrict(off, true))).toMatchObject({ outcome: 'refused', days: null });
  });

  it('a policy change without re-indexing gives a stale, cited answer until re-indexed', () => {
    const changed = updatePolicy(createRagState());
    expect(answer(changed)).toMatchObject({ outcome: 'stale', days: 18 });
    expect(answer(reindex(changed))).toMatchObject({ outcome: 'correct', days: 24 });
  });

  it('a document missing from the index behaves like no retrieval', () => {
    const missing = removeFromIndex(createRagState());
    expect(answer(missing).outcome).toBe('hallucinated');
    expect(answer(setStrict(missing, true)).outcome).toBe('refused');
    expect(answer(reindex(missing)).outcome).toBe('correct');
  });

  it('records each answer with what was said', () => {
    const s = ask(updatePolicy(createRagState()));
    expect(s.events.map((e) => e.type)).toEqual(['updated', 'stale']);
    expect(s.events.at(-1)).toMatchObject({ days: 18, source: 'Leave policy' });
  });
});
