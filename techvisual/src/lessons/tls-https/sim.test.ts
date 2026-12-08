import { describe, expect, it } from 'vitest';
import { handshake, verify } from './sim';

describe('handshake round trips', () => {
  it('TLS 1.2 needs two round trips, TLS 1.3 one', () => {
    expect(handshake(100, '1.2', false)).toMatchObject({ tls: 2, trips: 4, ms: 400 });
    expect(handshake(100, '1.3', false)).toMatchObject({ tls: 1, trips: 3, ms: 300 });
  });
  it('resumption saves a round trip', () => {
    expect(handshake(100, '1.3', true)).toMatchObject({ tls: 0, ms: 200, key: 'fast' });
    expect(handshake(300, '1.2', false).key).toBe('verySlow');
  });
});

describe('certificate verification', () => {
  it('a valid certificate with verification is secure', () => {
    expect(verify('valid', true)).toEqual({ connects: true, protectedFromMitm: true, key: 'secure' });
  });
  it('problems block the connection when verification is on', () => {
    expect(verify('expired', true)).toMatchObject({ connects: false, key: 'expired' });
    expect(verify('attacker', true)).toMatchObject({ connects: false, key: 'attacker' });
  });
  it('turning verification off lets an attacker in', () => {
    expect(verify('attacker', false)).toMatchObject({ connects: true, protectedFromMitm: false, key: 'intercepted' });
    expect(verify('valid', false).key).toBe('luckyInsecure');
  });
});
