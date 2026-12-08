import { describe, expect, it } from 'vitest';
import { replication, sharding } from './sim';

describe('replication', () => {
  it('async lag above the read delay gives stale reads from a replica', () => {
    expect(replication('async', 500, 'replica')).toMatchObject({ stale: true, lostOnFailover: 25 });
    expect(replication('async', 100, 'replica').stale).toBe(false);
  });
  it('reading from the primary avoids stale reads but loads the primary', () => {
    expect(replication('async', 500, 'primary')).toMatchObject({ stale: false, primaryReadShare: 100, key: 'atRisk' });
  });
  it('sync replication loses nothing on failover and writes are slower', () => {
    expect(replication('sync', 2000, 'replica')).toMatchObject({ stale: false, lostOnFailover: 0, writeMs: 8, key: 'consistent' });
  });
});

describe('sharding', () => {
  it('hashing customer_id spreads writes and keeps customer queries on one shard', () => {
    expect(sharding('customer', 'byCustomer')).toEqual({ busiest: 25, touched: 1, key: 'even' });
  });
  it('a date key sends all new writes to one shard', () => {
    expect(sharding('date', 'byCustomer')).toMatchObject({ busiest: 100, touched: 4, key: 'hotDate' });
  });
  it('a report across all data always visits every shard', () => {
    expect(sharding('customer', 'reportAll')).toMatchObject({ touched: 4, key: 'report' });
    expect(sharding('country', 'byCustomer').key).toBe('hotCountry');
  });
});
