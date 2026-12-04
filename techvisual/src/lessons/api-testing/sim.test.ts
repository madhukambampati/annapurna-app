import { describe, expect, it } from 'vitest';
import { ASSERTIONS, assertionMatrix, EXPECTED_TOTAL, NO_FAULTS, respond, runSuite, TIME_LIMITS } from './sim';

describe('assertion matrix', () => {
  it('the correct API passes every assertion at the default time limit', () => {
    const m = assertionMatrix(ASSERTIONS, TIME_LIMITS.initial);
    expect(m.falseAlarm).toBe(false);
    expect(m.caught).toEqual(['missingEmail', 'serverError', 'slow', 'idAsString']);
    expect(m.missed).toEqual([]);
  });

  it('checking only the status code misses most bugs', () => {
    const m = assertionMatrix(['status'], TIME_LIMITS.initial);
    expect(m.caught).toEqual(['serverError']);
    expect(m.missed).toEqual(['missingEmail', 'slow', 'idAsString']);
  });

  it('no assertions catch nothing', () => {
    const m = assertionMatrix([], TIME_LIMITS.initial);
    expect(m.caught).toEqual([]);
    expect(m.rows.every((r) => r.passes)).toBe(true);
  });

  it('a time limit above the slow response misses it; one below the normal response is a false alarm', () => {
    expect(assertionMatrix(['time'], 3000).missed).toContain('slow');
    const strict = assertionMatrix(['time'], 100);
    expect(strict.falseAlarm).toBe(true);
  });

  it('the id type check catches the string id but the name check does not', () => {
    expect(assertionMatrix(['idType'], 1000).caught).toEqual(['serverError', 'idAsString']);
    expect(assertionMatrix(['name'], 1000).caught).toEqual(['serverError']);
  });

  it('is deterministic', () => {
    expect(respond('slow')).toEqual(respond('slow'));
  });
});

describe('orders suite', () => {
  it('passes with no faults and allows deploy', () => {
    const r = runSuite(NO_FAULTS);
    expect(r.passed).toBe(5);
    expect(r.deployAllowed).toBe(true);
  });

  it('the total bug fails only the total test, with expected and actual values', () => {
    const r = runSuite({ ...NO_FAULTS, totalBug: true });
    expect(r.passed).toBe(4);
    expect(r.deployAllowed).toBe(false);
    const t = r.results.find((x) => x.id === 'total')!;
    expect(t).toMatchObject({ passed: false, reason: 'wrongTotal', expected: String(EXPECTED_TOTAL), actual: '350' });
  });

  it('slow responses fail only the speed test', () => {
    const r = runSuite({ ...NO_FAULTS, slow: true });
    expect(r.results.filter((x) => !x.passed).map((x) => x.id)).toEqual(['speed']);
  });

  it('database down fails everything with 503 or no order', () => {
    const r = runSuite({ ...NO_FAULTS, dbDown: true });
    expect(r.passed).toBe(0);
    expect(r.results.map((x) => x.reason)).toEqual(['unavailable', 'unavailable', 'noOrder', 'noOrder', 'unavailable']);
  });

  it('an expired token is a test setup problem: health passes, everything else gets 401', () => {
    const r = runSuite({ ...NO_FAULTS, tokenExpired: true });
    expect(r.results[0]!.passed).toBe(true);
    expect(r.results.slice(1).every((x) => !x.passed)).toBe(true);
    expect(r.results[1]!.reason).toBe('unauthorized');
  });

  it('fixing all faults recovers', () => {
    expect(runSuite({ dbDown: true, totalBug: true, slow: true, tokenExpired: true }).deployAllowed).toBe(false);
    expect(runSuite(NO_FAULTS).deployAllowed).toBe(true);
  });
});
