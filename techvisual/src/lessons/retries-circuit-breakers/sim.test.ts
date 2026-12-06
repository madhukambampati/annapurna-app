import { describe, expect, it } from 'vitest';
import { cascade, retryOutcome } from './sim';

describe('retries and idempotency', () => {
  it('retries hide transient failures', () => {
    expect(retryOutcome({ failure: 'blip', retries: 0, backoff: true, idempotencyKey: false }).succeeded).toBe(900);
    expect(retryOutcome({ failure: 'blip', retries: 3, backoff: true, idempotencyKey: false }).succeeded).toBe(1000);
  });
  it('retrying a lost response without an idempotency key charges twice', () => {
    expect(retryOutcome({ failure: 'lostResponse', retries: 1, backoff: true, idempotencyKey: false }).duplicates).toBe(100);
    expect(retryOutcome({ failure: 'lostResponse', retries: 1, backoff: true, idempotencyKey: true }).duplicates).toBe(0);
  });
  it('retries during an outage multiply the load', () => {
    const r = retryOutcome({ failure: 'outage', retries: 3, backoff: false, idempotencyKey: true });
    expect(r.loadX).toBe(4);
    expect(r.storm).toBe(true);
  });
});

describe('timeouts and circuit breakers', () => {
  const base = { dependency: 'slow' as const, timeoutS: 30, breaker: false, fallback: false };
  it('a slow dependency with a long timeout exhausts every thread', () => {
    expect(cascade(base).key).toBe('cascade');
  });
  it('a short timeout limits the damage', () => {
    expect(cascade({ ...base, timeoutS: 1 }).key).toBe('slowFailures');
  });
  it('a breaker with a fallback keeps the shop working', () => {
    expect(cascade({ ...base, breaker: true, fallback: true }).key).toBe('degraded');
  });
});
