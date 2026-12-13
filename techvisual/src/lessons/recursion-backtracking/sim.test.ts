import { expect, it } from 'vitest';
import { BREAK_IT, EXPERIMENT } from './sim';

it('matches a complete list of the possible nonempty subsets', () => {
  const sums = [2, 3, 5, 7, 8, 10];
  for (let target = 1; target <= 10; target++) {
    const result = EXPERIMENT.evaluate({ target });
    expect(result.status === 'ok').toBe(sums.includes(target));
    expect(Number(result.metrics[1]?.value)).toBeLessThanOrEqual(15);
    if (result.status === 'ok') {
      const chosen = String(result.vars?.answer).split(' + ').map(Number);
      expect(chosen.reduce((a, b) => a + b)).toBe(target);
      expect(new Set(chosen).size).toBe(chosen.length);
    }
  }
});

it('restores both the running total and the earlier choices when undoing a branch', () => {
  const broken = BREAK_IT.evaluate({ lock: true });
  expect(broken.table?.rows.at(-1)?.cells).toEqual([3, '2 + 3', 3, '—', '@exp.dead']);
  expect(broken.status).toBe('overloaded');
  const fixed = BREAK_IT.evaluate({ lock: false });
  expect(fixed.table?.rows.find(r => r.cells[4] === '@exp.undo')?.cells).toEqual([1, '2', 6, 3, '@exp.undo']);
  expect(fixed.vars?.answer).toBe('3 + 5');
});
