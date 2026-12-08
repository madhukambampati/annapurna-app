import { describe, expect, it } from 'vitest';
import { advanceRollout, initialRollout, observeWindow, openWindow, rollbackRollout } from './sim';

describe('canary stage gates', () => {
  it('shows how aggregate metrics mask a regression at low traffic', () => {
    expect(observeWindow('regressed', 5)).toMatchObject({
      canaryRequests: 500, canaryErrors: 25, stableErrors: 19, aggregateRate: 0.44, canaryRate: 5, passes: false,
    });
    expect(observeWindow('healthy', 0)).toMatchObject({ canaryRate: null, passes: false });
  });

  it('requires fresh evidence and prevents promotion when candidate evidence fails', () => {
    const window = advanceRollout(initialRollout('regressed'));
    expect(advanceRollout(window)).toBe(window);
    const measured = openWindow(window);
    expect(advanceRollout(measured)).toBe(measured);
    expect(rollbackRollout(measured)).toMatchObject({ weight: 0, observation: null, history: measured.history });
  });

  it('promotes through each verified healthy stage and measures the final exposure', () => {
    const low = openWindow(advanceRollout(initialRollout('healthy')));
    const higher = openWindow(advanceRollout(low));
    const full = openWindow(advanceRollout(higher));
    expect(full.history.map((sample) => sample.weight)).toEqual([5, 25, 100]);
    expect(full).toMatchObject({ weight: 100, observation: { passes: true, canaryRate: 0.2 } });
    expect(advanceRollout(full)).toBe(full);
    expect(openWindow(full)).toBe(full);
  });
});
