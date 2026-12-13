import { expect, it } from 'vitest';
import { BREAK_IT, EXPERIMENT } from './sim';

it('uses fewer coins at 6 and ties the largest-first approach at 7', () => {
  const six = EXPERIMENT.evaluate({ amount: 6 });
  expect(six.vars).toEqual({ target: 6, greedy: '4 + 1 + 1', optimum: '3 + 3' });
  expect(six.metrics.map(m => m.value)).toEqual([3, 2, 1]);
  expect(EXPERIMENT.evaluate({ amount: 7 }).statusKey).toBe('exp.tied');
});

it('matches exhaustive coin counts and reconstructs exact totals for every setting', () => {
  for (let amount = 1; amount <= 12; amount++) {
    let count = Infinity;
    for (let fours = 0; fours * 4 <= amount; fours++) {
      for (let threes = 0; threes * 3 + fours * 4 <= amount; threes++) {
        count = Math.min(count, fours + threes + amount - 4 * fours - 3 * threes);
      }
    }
    const result = EXPERIMENT.evaluate({ amount });
    expect(result.metrics[1]?.value).toBe(count);
    expect(String(result.vars?.optimum).split(' + ').map(Number).reduce((a, b) => a + b)).toBe(amount);
  }
});

it('prevents a false solution by separating unreachable amounts from zero', () => {
  expect(BREAK_IT.evaluate({ zero: true }).metrics.map(m => m.value)).toEqual([1, 4]);
  const fixed = BREAK_IT.evaluate({ zero: false });
  expect(fixed.statusKey).toBe('break.impossible');
  expect(fixed.table?.rows.map(r => r.cells[2])).toEqual([0, '@exp.missing', '@exp.missing', 1, 1, '@exp.missing']);
});
