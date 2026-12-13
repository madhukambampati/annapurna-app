import { expect, it } from 'vitest';
import { BREAK_IT, EXPERIMENT } from './sim';

it('compares first routes on an undirected cycle, choosing neighbours alphabetically', () => {
  const broad = EXPERIMENT.evaluate({ depth: false, closed: false });
  const deep = EXPERIMENT.evaluate({ depth: true, closed: false });
  expect(broad.table?.rows.map(r => r.cells[1])).toEqual(['A', 'B', 'C', 'D', 'E']);
  expect(deep.table?.rows.map(r => r.cells[1])).toEqual(['A', 'B', 'D', 'E', 'C']);
  expect(broad.vars?.route).toBe('A → C → E');
  expect(deep.vars?.route).toBe('A → B → D → E');
});

it('uses the longer available route after closing the short link', () => {
  for (const depth of [false, true]) {
    const walk = EXPERIMENT.evaluate({ depth, closed: true });
    expect(walk.vars?.hops).toBe(3);
    expect(walk.metrics.map(m => m.value)).toEqual([5, 5, 3]);
  }
});

it('bounds the broken traversal and stops naturally when duplicates are blocked', () => {
  const faulty = BREAK_IT.evaluate({ forget: true });
  expect(faulty.status).toBe('overloaded');
  expect(faulty.table?.rows.length).toBe(10);
  expect(faulty.table?.rows.some(r => r.tone === 'bad')).toBe(true);
  expect(BREAK_IT.evaluate({ forget: false }).table?.rows.length).toBe(5);
});
