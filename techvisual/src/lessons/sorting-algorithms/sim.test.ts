import { expect, it } from 'vitest';
import { BREAK_IT, EXPERIMENT } from './sim';

it('compares only the priority digit, and traces the first swap and later passes', () => {
  const selection = EXPERIMENT.evaluate({ ordered: false, selection: true });
  expect(selection.table?.rows[1]?.cells[1]).toBe('1C  3B  3A  4D');
  expect(selection.metrics.map(m => m.value)).toEqual([6, 'B → A']);
  const insertion = EXPERIMENT.evaluate({ ordered: false, selection: false });
  expect(insertion.table?.rows.at(-1)?.cells[1]).toBe('1C  3A  3B  4D');
  expect(insertion.vars?.comparisons).toBe(4);
});

it('can preserve ties by chance on a sorted input while still comparing every suffix', () => {
  expect(EXPERIMENT.evaluate({ ordered: true, selection: true }).metrics.map(m => m.value)).toEqual([6, 'A → B']);
  expect(EXPERIMENT.evaluate({ ordered: true, selection: false }).vars?.comparisons).toBe(3);
});

it('shows that equal priority shifts reverse an otherwise sorted tie', () => {
  expect(BREAK_IT.evaluate({ shiftEquals: true }).status).toBe('overloaded');
  expect(BREAK_IT.evaluate({ shiftEquals: false }).status).toBe('ok');
});
