import { describe, expect, it } from 'vitest';
import { breakOutcome, plan, summary } from './sim';

const base = { count: 2, type: 't3.small', image: 'v1', rename: false, moved: false };

describe('terraform plan model', () => {
  it('no change means no actions', () => {
    expect(summary(plan(base))).toEqual({ add: 0, change: 0, destroy: 0 });
  });
  it('scaling up creates, scaling down destroys the highest index', () => {
    expect(summary(plan({ ...base, count: 4 }))).toEqual({ add: 2, change: 0, destroy: 0 });
    expect(plan({ ...base, count: 1 }).find((r) => r.action === 'destroy')?.address).toBe('aws_instance.web[1]');
  });
  it('instance type is an in-place update, a new image forces replacement', () => {
    expect(summary(plan({ ...base, type: 't3.medium' }))).toEqual({ add: 0, change: 2, destroy: 0 });
    expect(summary(plan({ ...base, image: 'v2' }))).toEqual({ add: 2, change: 0, destroy: 2 });
  });
  it('renaming without a moved block destroys and recreates; with moved it is a no-op', () => {
    expect(summary(plan({ ...base, rename: true }))).toEqual({ add: 2, change: 0, destroy: 2 });
    expect(summary(plan({ ...base, rename: true, moved: true }))).toEqual({ add: 0, change: 0, destroy: 0 });
  });
});

describe('terraform break it', () => {
  const ok = { drift: false, lostState: false, concurrent: false, locking: true, remote: true };
  it('remote state survives a lost laptop', () => {
    expect(breakOutcome({ ...ok, lostState: true }).statusKey).toBe('break.status.ok');
    expect(breakOutcome({ ...ok, lostState: true, remote: false }).statusKey).toBe('break.status.lost');
  });
  it('locking prevents concurrent applies only with a backend that supports it', () => {
    expect(breakOutcome({ ...ok, concurrent: true }).status).toBe('ok');
    expect(breakOutcome({ ...ok, concurrent: true, locking: false }).statusKey).toBe('break.status.race');
  });
  it('drift is reported and reverted by the next apply', () => {
    expect(breakOutcome({ ...ok, drift: true }).statusKey).toBe('break.status.drift');
  });
});
