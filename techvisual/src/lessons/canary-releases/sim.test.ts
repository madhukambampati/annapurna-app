import { describe, expect, it } from 'vitest';
import { canaryAnalysis, failedRequests, releasePhases } from './sim';

describe('release strategies', () => {
  const failed = (s: 'bigBang' | 'blueGreen' | 'canary', w = 5, a = true) => failedRequests(releasePhases(s, w, a).phases);
  it('a canary with automated analysis limits the damage most', () => {
    expect(failed('canary')).toBeLessThan(failed('blueGreen'));
    expect(failed('blueGreen')).toBeLessThan(failed('bigBang'));
  });
  it('a canary without analysis is eventually promoted to everyone', () => {
    expect(failed('canary', 5, false)).toBeGreaterThan(failed('blueGreen'));
  });
  it('blue-green doubles capacity during the release', () => {
    expect(releasePhases('blueGreen', 5, true).extraCapacityPct).toBe(100);
  });
});

describe('canary analysis failures', () => {
  it('too little canary traffic is inconclusive', () => {
    expect(canaryAnalysis({ metric: 'errors', weight: 2, migration: false }).key).toBe('inconclusive');
    expect(canaryAnalysis({ metric: 'errors', weight: 10, migration: false }).key).toBe('caught');
  });
  it('analysing the wrong metric promotes the bug', () => {
    expect(canaryAnalysis({ metric: 'cpu', weight: 10, migration: false }).key).toBe('promotedBad');
  });
  it('a breaking migration makes rollback unsafe', () => {
    expect(canaryAnalysis({ metric: 'errors', weight: 10, migration: true }).key).toBe('rollbackBroken');
  });
});
