import { describe, expect, it } from 'vitest';
import { addBoth, CAPACITY, createSq, factorialIterative, logCall, peekQueue, peekStack, removeBoth, runFactorial, STACK_LIMIT } from './sim';

describe('stack and queue', () => {
  it('the same items come out in opposite orders', () => {
    let s = createSq();
    for (let i = 0; i < 3; i++) s = addBoth(s);
    expect(peekStack(s)).toBe(3);
    expect(peekQueue(s)).toBe(1);
    s = removeBoth(removeBoth(s));
    expect(s.stackOut).toEqual([3, 2]);
    expect(s.queueOut).toEqual([1, 2]);
    expect(s.stack).toEqual([1]);
    expect(s.queue).toEqual([3]);
  });

  it('reports underflow and overflow instead of crashing', () => {
    let s = removeBoth(createSq());
    expect(s.events.at(-1)?.type).toBe('empty');
    for (let i = 0; i <= CAPACITY; i++) s = addBoth(s);
    expect(s.stack).toHaveLength(CAPACITY);
    expect(s.events.at(-1)?.type).toBe('full');
  });
});

describe('call stack', () => {
  it('a base case stops the recursion', () => {
    const r = runFactorial({ n: 5, baseCase: true, iterative: false });
    expect(r).toMatchObject({ outcome: 'returned', depth: 5, result: 120, frames: [5, 4, 3, 2, 1] });
  });

  it('without a base case the stack overflows', () => {
    const r = runFactorial({ n: 3, baseCase: false, iterative: false });
    expect(r.outcome).toBe('overflow');
    expect(r.frames).toHaveLength(STACK_LIMIT);
    expect(r.frames.slice(0, 5)).toEqual([3, 2, 1, 0, -1]);
  });

  it('correct but deep recursion overflows too; a loop uses one frame', () => {
    expect(runFactorial({ n: STACK_LIMIT, baseCase: true, iterative: false }).outcome).toBe('returned');
    expect(runFactorial({ n: STACK_LIMIT + 2, baseCase: true, iterative: false }).outcome).toBe('overflow');
    expect(runFactorial({ n: 12, baseCase: false, iterative: true })).toMatchObject({ outcome: 'returned', depth: 1, result: 479001600 });
    expect(factorialIterative(0)).toBe(1);
  });

  it('logs calls', () => {
    const e = logCall([], { n: 4, baseCase: true, iterative: false });
    expect(e[0]).toMatchObject({ n: 1, arg: 4, outcome: 'returned', result: 24 });
  });
});
