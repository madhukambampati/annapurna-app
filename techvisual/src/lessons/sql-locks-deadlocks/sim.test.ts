import { describe, expect, it } from 'vitest';
import { contention, transfers } from './sim';

describe('lock contention', () => {
  it('waits grow with hold time and the number of writers', () => {
    expect(contention(50, 10)).toMatchObject({ maxWait: 450, avgWait: 225, perSecond: 20 });
    expect(contention(500, 50).key).toBe('pileUp');
    expect(contention(5, 2).key).toBe('fine');
  });
});

describe('deadlocks', () => {
  it('opposite lock order deadlocks and one transaction is aborted', () => {
    expect(transfers('opposite', false)).toMatchObject({ deadlock: true, failed: 1 });
  });
  it('a retry completes both; a consistent order avoids the deadlock', () => {
    expect(transfers('opposite', true)).toMatchObject({ completed: 2, failed: 0 });
    expect(transfers('same', false).deadlock).toBe(false);
  });
});
