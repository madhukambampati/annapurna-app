import { describe, expect, it } from 'vitest';
import { catches, flakiness } from './sim';

describe('non-deterministic tests', () => {
  it('one run at high temperature fails often even for a correct app', () => {
    expect(flakiness(0.7, 1)).toMatchObject({ singlePass: 77, perSuite: 45, key: 'flaky' });
  });
  it('majority voting over several runs makes the suite stable', () => {
    expect(flakiness(0, 1).key).toBe('flaky');
    expect(flakiness(0, 3)).toMatchObject({ perSuite: 1.5, key: 'noisy' });
    expect(flakiness(0, 5).key).toBe('stable');
    expect(flakiness(0.7, 9).calls).toBe(1800);
  });
});

describe('which check catches which regression', () => {
  it('each layer catches its own kind of bug', () => {
    expect(catches('staleIndex', 'recall').caught).toBe(true);
    expect(catches('brokenJson', 'schema').caught).toBe(true);
    expect(catches('hallucination', 'judge').caught).toBe(true);
    expect(catches('injection', 'injectionSuite').caught).toBe(true);
  });
  it('a faithfulness judge misses a stale index; exact match is just noisy', () => {
    expect(catches('staleIndex', 'judge').key).toBe('missed');
    expect(catches('hallucination', 'exactMatch').key).toBe('noisy');
  });
});
