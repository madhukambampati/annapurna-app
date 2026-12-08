import { describe, expect, it } from 'vitest';
import { counter, pool } from './sim';

describe('shared counter', () => {
  it('one thread never loses updates', () => {
    expect(counter(1, 1000, false)).toMatchObject({ lost: 0, actual: 1000, key: 'single' });
  });
  it('several threads without a lock lose updates', () => {
    const r = counter(4, 100000, false);
    expect(r.lost).toBeGreaterThan(0);
    expect(r.actual).toBeLessThan(400000);
  });
  it('a lock makes the result correct but slower', () => {
    expect(counter(4, 100000, true)).toMatchObject({ lost: 0, actual: 400000, ms: 16, key: 'locked' });
  });
});

describe('threads vs processes', () => {
  it('threads overlap I/O waits', () => {
    expect(pool('io', 'threads', 8)).toMatchObject({ speedup: 8, seconds: 1 });
  });
  it('the GIL stops threads speeding up CPU work', () => {
    expect(pool('cpu', 'threads', 8)).toMatchObject({ speedup: 1, seconds: 8, key: 'gil' });
  });
  it('processes use cores, up to the number of cores', () => {
    expect(pool('cpu', 'processes', 4)).toMatchObject({ speedup: 4, key: 'parallel' });
    expect(pool('cpu', 'processes', 8)).toMatchObject({ speedup: 4, key: 'coreLimit' });
  });
});
