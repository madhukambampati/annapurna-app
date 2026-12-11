import { describe, expect, it } from 'vitest';
import { calls, EXPERIMENT, handlers } from './sim';

describe('sequential vs concurrent awaits', () => {
  it('sequential waits add up', () => {
    expect(calls(10, 200, 'sequential', 10)).toMatchObject({ totalMs: 2000, inFlight: 1, speedup: 1 });
  });
  it('concurrent waits overlap, limited by the concurrency limit', () => {
    expect(calls(10, 200, 'concurrent', 10)).toMatchObject({ totalMs: 200, speedup: 10, key: 'fast' });
    expect(calls(50, 200, 'concurrent', 5)).toMatchObject({ totalMs: 2000, inFlight: 5 });
  });

  it('explains overlapping waits only when multiple calls are in flight', () => {
    const waits = (n: number, mode: string, limit: number) => EXPERIMENT.evaluate({ n, mode, limit, latency: 200 }).metrics.find((metric) => metric.labelKey === 'exp.m.waits')?.value;
    expect(waits(1, 'sequential', 10)).toBe('@exp.waits.serial');
    expect(waits(10, 'concurrent', 1)).toBe('@exp.waits.serial');
    expect(waits(10, 'concurrent', 10)).toBe('@exp.waits.overlap');
  });
});

describe('blocking the event loop', () => {
  it('await lets every handler wait at the same time', () => {
    expect(handlers(10, 'await')).toMatchObject({ lastDoneMs: 500, worstExtraWaitMs: 0 });
  });
  it('a blocking call makes requests run one after another', () => {
    expect(handlers(10, 'blocking')).toMatchObject({ lastDoneMs: 5000, worstExtraWaitMs: 4500, key: 'blocked' });
  });
  it('a missing await means the work never runs', () => {
    expect(handlers(5, 'missingAwait')).toMatchObject({ done: 0, key: 'neverRan' });
  });
});
