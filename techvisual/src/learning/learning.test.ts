import { beforeEach, describe, expect, it } from 'vitest';
import { loadProgress, markSection, saveProgress } from '../lib/progress';
import { exportLearning, importLearning, loadLearning, resetLearning, saveLearning } from './learningProgress';
import { evaluateCheckoutProject, isCheckoutCase } from './checkoutProject';
import { evaluateRelease, initialRelease } from './qaRelease';

describe('checkout release simulation', () => {
  it('shows the subtotal regression before intervention', () => {
    const report = evaluateRelease(initialRelease);
    expect(report.canRelease).toBe(false);
    expect(report.tests.find((result) => result.id === 'total')).toMatchObject({ passed: false, expected: '500', actual: '350' });
  });

  it('holds a release after a retry or removal of the failing check', () => {
    expect(evaluateRelease({ diagnosis: 'totalBug', repair: 'retry', verified: true }).canRelease).toBe(false);
    const skipped = evaluateRelease({ diagnosis: 'totalBug', repair: 'skipCheck', verified: true });
    expect(skipped.tests.every((result) => result.passed)).toBe(true);
    expect(skipped.canRelease).toBe(false);
  });

  it('requires the correct diagnosis, the repair and a verification run', () => {
    expect(evaluateRelease({ diagnosis: 'dbDown', repair: 'fix', verified: true }).canRelease).toBe(false);
    expect(evaluateRelease({ diagnosis: 'totalBug', repair: 'fix', verified: false }).canRelease).toBe(false);
    expect(evaluateRelease({ diagnosis: 'totalBug', repair: 'fix', verified: true }).canRelease).toBe(true);
  });
});

describe('local learning backup', () => {
  beforeEach(() => localStorage.clear());

  it('round-trips legacy lesson sections and new activity data', () => {
    saveProgress(markSection({}, 'api-testing', 'diagram'));
    saveLearning({ selected: true, incident: true, project: true, flake: true, portfolio: true, rollout: true, rolloutIncidents: ['crashloopbackoff'] });
    const backup = exportLearning();
    expect(resetLearning()).toBe(true);
    expect(loadProgress()).toEqual({});
    expect(importLearning(backup)).toBe('saved');
    expect(loadProgress()).toEqual({ 'api-testing': { sections: ['diagram'] } });
    expect(loadLearning()).toEqual({ selected: true, incident: true, project: true, flake: true, portfolio: true, rollout: true, rolloutIncidents: ['crashloopbackoff'] });
  });

  it('rejects corrupt, incompatible and unsafe backups before changing data', () => {
    saveLearning({ selected: true, incident: false });
    expect(importLearning('{')).toBe('invalid');
    expect(importLearning('{"version":2}')).toBe('invalid');
    expect(importLearning('{"version":1,"sections":{},"learning":{"selected":false,"incident":false,"rolloutIncidents":["toString"]}}')).toBe('invalid');
    expect(importLearning('{"version":1,"sections":{"__proto__":{"sections":[]}},"learning":{"selected":false,"incident":true}}')).toBe('invalid');
    expect(loadLearning()).toEqual({ selected: true, incident: false });
  });
});

describe('checkout contract project', () => {
  const control = { price: 150, quantity: 1, expected: 150 };
  const regression = { price: 150, quantity: 2, expected: 300 };

  it('requires the control and a test that passes fixed pricing and catches the seeded issue', () => {
    expect(evaluateCheckoutProject([control]).complete).toBe(false);
    expect(evaluateCheckoutProject([regression]).complete).toBe(false);
    const report = evaluateCheckoutProject([control, regression]);
    expect(report.complete).toBe(true);
    expect(report.results[1]).toMatchObject({ fixed: 300, broken: 150 });
    expect(evaluateCheckoutProject([control, { ...regression, expected: 200 }]).complete).toBe(false);
  });

  it('rejects fractional or out-of-range numbers', () => {
    expect(isCheckoutCase(control)).toBe(true);
    expect(isCheckoutCase({ ...control, price: 1.1 })).toBe(false);
    expect(isCheckoutCase({ ...control, quantity: 101 })).toBe(false);
    expect(isCheckoutCase({ ...control, expected: Infinity })).toBe(false);
  });
});

it('keeps candidate results distinct and scores only completed assessment responses', async () => {
  const { checkoutCases } = await import('./browserCheckout');
  const { gradeQa } = await import('./qaAssessment');
  expect(checkoutCases(['quantity', 'isolation'])).toEqual([
    { id: 'quantity', expected: 300, fixed: 300, seeded: 150 },
    { id: 'isolation', expected: 150, fixed: 150, seeded: 150 },
  ]);
  expect(gradeQa({ reproduction: 1 }).submitted).toBe(false);
  expect(gradeQa({ reproduction: 1, isolation: 2, release: 0 }).correct).toHaveLength(3);
});

it('distinguishes blocked releases, capacity failures, partial retrieval and missing tools', async () => {
  const { runTrack } = await import('./trackSim');
  expect(runTrack('devops', true, false)).toMatchObject({ outcome: 'allow', complete: false });
  expect(runTrack('devops', true, true)).toMatchObject({ outcome: 'hold', complete: true });
  expect(runTrack('cloud', true, false).values.dropped).toBe(40);
  expect(runTrack('cloud', true, true).values.dropped).toBe(0);
  expect(runTrack('ai', true, true)).toMatchObject({ outcome: 'abstain', complete: true });
  expect(runTrack('agentic', true, false)).toMatchObject({ outcome: 'stepLimit', complete: false });
  expect(runTrack('agentic', true, true)).toMatchObject({ outcome: 'missingTool', complete: true });
});
