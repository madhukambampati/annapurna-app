import { describe, expect, it } from 'vitest';
import { checkQuote, evaluatePlan, PROFILE_IDS, runIncident } from './releaseReliability';

describe('checkout readiness evidence', () => {
  it('separates early reads from wrong values for the same controlled request', () => {
    expect(checkQuote('fixed', 'checkpoint', 300, 2).outcome).toBe('pass');
    expect(checkQuote('fixed', 'checkpoint', 301, 2)).toMatchObject({ outcome: 'pending', observed: null });
    expect(checkQuote('seeded', 'ready', 620, 2)).toMatchObject({ outcome: 'incorrect', expected: 300, observed: 150 });
  });

  it('enforces the product readiness budget for either candidate', () => {
    expect(checkQuote('fixed', 'ready', 900, 2).outcome).toBe('pass');
    expect(checkQuote('seeded', 'ready', 901, 2).outcome).toBe('timeout');
  });

  it('replays a flaky checkpoint and validates the repaired test against both candidates', () => {
    expect(new Set(runIncident('fixed', 'checkpoint').map((row) => row.outcome))).toEqual(new Set(['pass', 'pending']));
    expect(runIncident('fixed', 'ready').every(({ outcome }) => outcome === 'pass')).toBe(true);
    expect(runIncident('seeded', 'ready').every(({ outcome }) => outcome === 'incorrect')).toBe(true);
  });

  it('requires coverage, correct-candidate results and regression detection for a release', () => {
    const plan = { assertion: 'ready', profiles: PROFILE_IDS, quantityCoverage: true, overloaded: false } as const;
    expect(evaluatePlan(plan)).toMatchObject({ covered: true, healthy: true, detectsRegression: true, canPromoteFixed: true });
    expect(evaluatePlan({ ...plan, profiles: ['desktop'] })).toMatchObject({ healthy: true, covered: false, canPromoteFixed: false });
    expect(evaluatePlan({ ...plan, quantityCoverage: false })).toMatchObject({ detectsRegression: false, canPromoteFixed: false });
    expect(evaluatePlan({ ...plan, overloaded: true })).toMatchObject({ healthy: false, canPromoteFixed: false });
    expect(evaluatePlan({ ...plan, assertion: 'checkpoint' }).canPromoteFixed).toBe(false);
  });
});
