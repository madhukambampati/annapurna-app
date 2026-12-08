import { describe, expect, it } from 'vitest';
import { plan, sargable } from './sim';

describe('toy query planner', () => {
  it('reads every row without an index', () => {
    expect(plan(1_000_000, 'none', 'eq')).toMatchObject({ plan: 'seq', read: 1_000_000, ms: 100 });
  });
  it('reads only the matching rows with an index', () => {
    expect(plan(1_000_000, 'customer', 'eq')).toMatchObject({ plan: 'idx', read: 20 });
  });
  it('a composite index returns rows already in order, so LIMIT stops early', () => {
    expect(plan(1_000_000, 'customer', 'top').plan).toBe('idxSort');
    expect(plan(1_000_000, 'customerDate', 'top')).toMatchObject({ plan: 'idxOrdered', read: 10 });
  });
  it('skips the index when the query needs most of the table', () => {
    expect(plan(1_000_000, 'customer', 'big').plan).toBe('seq');
  });
  it('a tiny table is scanned even with an index', () => {
    expect(plan(1_000, 'customer', 'eq').plan).toBe('seq');
  });
  it('only the plain column comparison can use the index', () => {
    expect(sargable('plain')).toBe(true);
    expect(sargable('cast')).toBe(false);
    expect(sargable('func')).toBe(false);
  });
});
