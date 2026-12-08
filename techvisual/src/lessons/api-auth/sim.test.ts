import { describe, expect, it } from 'vitest';
import { lifetime, validate } from './sim';

describe('JWT validation', () => {
  it('full validation accepts only the valid token', () => {
    expect(validate('valid', 'full')).toMatchObject({ code: 200, safe: true });
    for (const t of ['expired', 'tampered', 'wrongAudience', 'algNone'] as const) expect(validate(t, 'full').code).toBe(401);
  });
  it('decoding without verifying accepts forged tokens', () => {
    expect(validate('tampered', 'decodeOnly')).toEqual({ code: 200, key: 'acceptedBad', safe: false });
    expect(validate('algNone', 'decodeOnly').safe).toBe(false);
  });
});

describe('token lifetime', () => {
  it('long-lived tokens give attackers a long window', () => {
    expect(lifetime(1440, 10000)).toEqual({ window: 1440, refreshPerHour: 417, key: 'long' });
  });
  it('short-lived tokens cost more refresh calls', () => {
    expect(lifetime(5, 10000)).toEqual({ window: 5, refreshPerHour: 120000, key: 'short' });
    expect(lifetime(60, 10000).key).toBe('medium');
  });
});
