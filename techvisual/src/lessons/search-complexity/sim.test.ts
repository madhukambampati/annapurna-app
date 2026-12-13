import { expect, it } from 'vitest';
import { BREAK_IT, EXPERIMENT } from './sim';

it('compares probes on the sorted list, including the final possible position', () => {
  for (let target = 1; target <= 14; target++) {
    const expected = target % 2 ? (target - 1) / 2 : -1;
    for (const binary of [true, false]) {
      const result = EXPERIMENT.evaluate({ target, binary });
      expect(result.vars?.index).toBe(expected);
      expect(result.table?.rows.length).toBeLessThanOrEqual(binary ? 3 : 7);
    }
  }
  expect(EXPERIMENT.evaluate({ target: 11, binary: true }).metrics.map(m => m.value)).toEqual([6, 2, 5]);
});

it('loses 11 on the wrong side of the midpoint and finds it after either repair', () => {
  expect(BREAK_IT.evaluate({ swap: true, linear: false }).statusKey).toBe('break.missed');
  expect(BREAK_IT.evaluate({ swap: false, linear: false }).vars?.index).toBe(5);
  expect(BREAK_IT.evaluate({ swap: true, linear: true }).vars?.index).toBe(1);
});
