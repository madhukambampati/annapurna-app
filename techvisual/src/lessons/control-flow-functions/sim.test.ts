import { describe, expect, it } from 'vitest';
import { loopCost, whileLoop } from './sim';

describe('loop cost', () => {
  it('a single loop grows with n; a nested loop with n squared', () => {
    expect(loopCost(1000, false)).toMatchObject({ iterations: 1000, key: 'quick' });
    expect(loopCost(1000, true)).toMatchObject({ iterations: 1_000_000, ms: 1000, key: 'slow' });
    expect(loopCost(5000, true).key).toBe('tooSlow');
  });
});

describe('while loop conditions', () => {
  it('i < 10 always ends', () => {
    expect(whileLoop(3, 'lessThan', false)).toEqual({ turns: 4, finalI: 12, key: 'ends' });
  });
  it('i != 10 ends only when the step lands exactly on 10', () => {
    expect(whileLoop(2, 'notEqual', false)).toEqual({ turns: 5, finalI: 10, key: 'ends' });
    expect(whileLoop(3, 'notEqual', false)).toEqual({ turns: null, finalI: null, key: 'hangs' });
    expect(whileLoop(3, 'notEqual', true)).toMatchObject({ turns: 1000, key: 'guarded' });
  });
});
