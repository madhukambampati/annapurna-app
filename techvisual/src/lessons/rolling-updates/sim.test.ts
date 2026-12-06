import { describe, expect, it } from 'vitest';
import { badRelease, rollout } from './sim';

describe('rolling update waves', () => {
  it('maxSurge 1 / maxUnavailable 0 never drops below full capacity', () => {
    const w = rollout(4, 1, 0)!;
    expect(Math.min(...w.map((r) => r.available))).toBe(4);
    expect(Math.max(...w.map((r) => r.total))).toBe(5);
    expect(w.at(-1)).toMatchObject({ oldPods: 0, newPods: 4 });
  });
  it('maxUnavailable equal to replicas replaces everything at once (an outage)', () => {
    const w = rollout(4, 0, 4)!;
    expect(Math.min(...w.map((r) => r.available))).toBe(0);
  });
  it('more surge means fewer waves', () => {
    expect(rollout(4, 4, 0)!.length).toBeLessThan(rollout(4, 1, 0)!.length);
  });
  it('both zero cannot progress', () => {
    expect(rollout(4, 0, 0)).toBeUndefined();
  });
});

describe('bad releases', () => {
  it('readiness stalls a crashing release while old pods keep serving', () => {
    expect(badRelease({ release: 'crash', readiness: true, undo: false })).toMatchObject({ key: 'stalled', errorPct: 0 });
  });
  it('a release that returns errors passes probes; only a rollback fixes it', () => {
    expect(badRelease({ release: 'errors', readiness: true, undo: false }).errorPct).toBe(100);
    expect(badRelease({ release: 'errors', readiness: true, undo: true }).key).toBe('rolledBack');
  });
});
