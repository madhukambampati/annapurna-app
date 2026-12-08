import { describe, expect, it } from 'vitest';
import { lastItem, transfer } from './sim';

describe('transfer', () => {
  it('without a transaction a crash between the updates loses money', () => {
    const r = transfer('afterDebit', false, false);
    expect(r.a + r.b).toBe(900);
  });
  it('a transaction is rolled back after a crash', () => {
    expect(transfer('afterDebit', true, false)).toMatchObject({ a: 500, b: 500, key: 'recovered' });
  });
  it('a failed check rolls back the whole transaction, but autocommit creates money', () => {
    expect(transfer('none', true, true)).toMatchObject({ a: 50, b: 500 });
    const r = transfer('none', false, true);
    expect(r.a + r.b).toBe(650);
  });
});

describe('last item', () => {
  it('read-then-write under read committed sells the item twice', () => {
    expect(lastItem('rc', 'readWrite').sold).toBe(2);
  });
  it('higher isolation turns the lost update into a retryable error', () => {
    expect(lastItem('rr', 'readWrite')).toMatchObject({ sold: 1, retry: true });
  });
  it('an atomic update is correct at any level', () => {
    for (const l of ['rc', 'rr', 'ser'] as const) expect(lastItem(l, 'atomic').sold).toBe(1);
  });
});
