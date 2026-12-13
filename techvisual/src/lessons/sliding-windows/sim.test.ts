import { expect, it } from 'vitest';
import { BREAK_IT, EXPERIMENT } from './sim';

it('the running totals match independent sums for every possible width', () => {
  const input = [4, 1, 3, 2, 5];
  for (let width = 1; width <= 5; width++) {
    const expected = Array.from({ length: 6 - width }, (_, i) => input.slice(i, i + width).reduce((a, b) => a + b));
    const result = EXPERIMENT.evaluate({ width, goal: 10 });
    expect(result.table?.rows.map(row => row.cells[3])).toEqual(expected);
    expect(result.vars?.best).toBe(Math.max(...expected));
  }
  expect(EXPERIMENT.evaluate({ width: 3, goal: 10 }).status).toBe('ok');
  expect(EXPERIMENT.evaluate({ width: 3, goal: 11 }).status).toBe('busy');
});

it('falls back to bounded defaults on a malformed width', () => {
  expect(EXPERIMENT.evaluate({ width: -Infinity, goal: 10 }).vars?.first).toBe(3);
});

it('keeps the large end when the total is too small', () => {
  expect(BREAK_IT.evaluate({ reverse: true }).statusKey).toBe('break.lost');
  expect(BREAK_IT.evaluate({ reverse: false }).table?.rows.map(r => r.cells[2])).toEqual([6, 7, 8]);
});
