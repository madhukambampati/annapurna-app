import { describe, expect, it } from 'vitest';
import { probeOutcome, schedule } from './sim';

describe('requests and limits', () => {
  it('a request larger than the free capacity stays Pending', () => {
    expect(schedule({ request: 512, limit: 512, use: 300 }).phase).toBe('pending');
  });
  it('using more than the limit is OOMKilled', () => {
    expect(schedule({ request: 256, limit: 384, use: 400 }).phase).toBe('oomkilled');
  });
  it('using far above the request on a full node risks eviction', () => {
    expect(schedule({ request: 256, limit: 1024, use: 600 }).phase).toBe('pressure');
  });
  it('request equal to limit is Guaranteed QoS', () => {
    expect(schedule({ request: 384, limit: 384, use: 300 })).toEqual({ phase: 'running', qos: 'Guaranteed' });
  });
});

describe('probes', () => {
  const base = { app: 'healthy' as const, liveness: true, readiness: true, grace: 10, livenessChecksDb: false };
  it('a slow start is killed by an impatient liveness probe', () => {
    expect(probeOutcome({ ...base, app: 'slowStart' }).key).toBe('startLoop');
    expect(probeOutcome({ ...base, app: 'slowStart', grace: 40 }).key).toBe('ok');
  });
  it('liveness restarts a deadlocked app; readiness alone leaves it stuck', () => {
    expect(probeOutcome({ ...base, app: 'deadlock' }).key).toBe('recovered');
    expect(probeOutcome({ ...base, app: 'deadlock', liveness: false }).key).toBe('stuck');
  });
  it('a liveness probe that checks the database restarts every pod when the database is down', () => {
    expect(probeOutcome({ ...base, app: 'dbDown', livenessChecksDb: true }).key).toBe('cascade');
    expect(probeOutcome({ ...base, app: 'dbDown' }).key).toBe('degraded');
  });
});
