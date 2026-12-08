import { describe, expect, it } from 'vitest';
import { diagnose, migration } from './sim';

describe('choosing a diagnostic tool', () => {
  it('ping can mislead when ICMP is blocked but the service works', () => {
    expect(diagnose('pingBlocked', 'ping')).toEqual({ output: 'loss', verdict: 'misleading' });
    expect(diagnose('pingBlocked', 'curl').verdict).toBe('clears');
  });
  it('nc separates a firewall drop from a stopped service', () => {
    expect(diagnose('firewall', 'nc').output).toBe('timeout');
    expect(diagnose('serviceDown', 'nc').output).toBe('refused');
  });
  it('only curl reaches the TLS layer; dig finds DNS faults', () => {
    expect(diagnose('tls', 'nc').verdict).toBe('passes');
    expect(diagnose('tls', 'curl').output).toBe('certExpired');
    expect(diagnose('dns', 'dig').output).toBe('nxdomain');
  });
});

describe('DNS TTL during a migration', () => {
  it('old answers linger for up to the TTL', () => {
    expect(migration(3600, 15)).toEqual({ stale: 75, minutesLeft: 45, key: 'mostlyOld' });
    expect(migration(3600, 60).key).toBe('done');
  });
  it('a short TTL switches clients quickly', () => {
    expect(migration(60, 1)).toMatchObject({ stale: 0, key: 'done' });
    expect(migration(300, 3)).toMatchObject({ stale: 40, key: 'mostly' });
  });
});
