import { describe, expect, it } from 'vitest';
import { defend, tuneFilter } from './sim';

const none = { inputFilter: false, leastPrivilege: false, approval: false, outputFilter: false };

describe('layered defences', () => {
  it('an input filter does not see indirect injection from tool results', () => {
    expect(defend('indirect', { ...none, inputFilter: true }).breached).toBe(true);
  });
  it('least privilege stops every attack in this model', () => {
    for (const a of ['direct', 'indirect', 'leak'] as const) expect(defend(a, { ...none, leastPrivilege: true }).breached).toBe(false);
  });
  it('output filtering stops data leaks but not unauthorised actions', () => {
    expect(defend('leak', { ...none, outputFilter: true }).breached).toBe(false);
    expect(defend('direct', { ...none, outputFilter: true }).breached).toBe(true);
  });
});

describe('filter tuning', () => {
  it('loose filters miss attacks, strict ones block real users', () => {
    expect(tuneFilter(1, false).key).toBe('tooLoose');
    expect(tuneFilter(5, false).key).toBe('tooStrict');
    expect(tuneFilter(3, false).key).toBe('balanced');
  });
  it('an LLM judge halves misses at a latency cost', () => {
    expect(tuneFilter(2, true)).toMatchObject({ missed: 10, latencyMs: 840 });
  });
});
