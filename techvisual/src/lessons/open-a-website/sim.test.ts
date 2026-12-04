import { describe, expect, it } from 'vitest';
import { loadPage, NO_FAULTS, pageTiming, type Faults } from './sim';

describe('pageTiming', () => {
  it('adds up round trips per phase', () => {
    const r = pageTiming({ rttMs: 50, dns: 'none', tls: 'tls13', serverMs: 100 });
    expect(r.phases.map((p) => [p.id, p.ms])).toEqual([['dns', 100], ['tcp', 50], ['tls', 50], ['http', 150]]);
    expect(r.totalMs).toBe(350);
    expect(r.roundTrips).toBe(5);
  });

  it('cached DNS and plain HTTP need fewer round trips', () => {
    const r = pageTiming({ rttMs: 50, dns: 'browser', tls: 'none', serverMs: 0 });
    expect(r.roundTrips).toBe(2);
    expect(r.totalMs).toBe(100);
  });

  it('TLS 1.2 costs one round trip more than TLS 1.3', () => {
    const base = { rttMs: 80, dns: 'resolver' as const, serverMs: 20 };
    expect(pageTiming({ ...base, tls: 'tls12' }).totalMs - pageTiming({ ...base, tls: 'tls13' }).totalMs).toBe(80);
  });

  it('total grows linearly with latency', () => {
    const at = (rttMs: number) => pageTiming({ rttMs, dns: 'none', tls: 'tls13', serverMs: 0 }).totalMs;
    expect(at(200)).toBe(2 * at(100));
  });

  it('never returns negative times', () => {
    expect(pageTiming({ rttMs: -5, dns: 'none', tls: 'tls12', serverMs: -1 }).totalMs).toBe(0);
  });
});

const load = (f: Partial<Faults>) => loadPage({ ...NO_FAULTS, ...f });
const statuses = (f: Partial<Faults>) => load(f).stages.map((s) => s.status);

describe('loadPage', () => {
  it('loads normally with no faults', () => {
    expect(load({})).toEqual({
      stages: [{ id: 'dns', status: 'ok' }, { id: 'tcp', status: 'ok' }, { id: 'tls', status: 'ok' }, { id: 'http', status: 'ok' }],
      outcome: 'loaded',
    });
  });

  it('recovers from a dead resolver using the backup', () => {
    const r = load({ primaryResolverDown: true });
    expect(r.stages[0]).toEqual({ id: 'dns', status: 'recovered', reason: 'backupResolver' });
    expect(r.outcome).toBe('loadedSlowly');
  });

  it('fails at DNS without a backup resolver and skips later stages', () => {
    expect(load({ primaryResolverDown: true, backupResolver: false }).outcome).toBe('dnsError');
    expect(statuses({ primaryResolverDown: true, backupResolver: false })).toEqual(['failed', 'skipped', 'skipped', 'skipped']);
  });

  it('a cached address survives DNS problems', () => {
    expect(load({ primaryResolverDown: true, backupResolver: false, cachedAddress: true }).outcome).toBe('loaded');
    expect(load({ dnsRecordMissing: true, cachedAddress: true }).outcome).toBe('loaded');
  });

  it('a missing DNS record is a DNS error even with a backup resolver', () => {
    expect(load({ dnsRecordMissing: true }).stages[0]!.reason).toBe('noRecord');
  });

  it('server down fails at the connection; expired certificate fails at TLS', () => {
    expect(load({ serverDown: true }).outcome).toBe('connectionError');
    expect(statuses({ serverDown: true })).toEqual(['ok', 'failed', 'skipped', 'skipped']);
    expect(load({ certificateExpired: true }).outcome).toBe('certificateError');
    expect(load({ serverDown: true, certificateExpired: true }).outcome).toBe('connectionError');
  });

  it('a cached address does not help when the server itself is down', () => {
    expect(load({ cachedAddress: true, serverDown: true }).outcome).toBe('connectionError');
  });
});
