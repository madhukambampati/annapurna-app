import { expect, it } from 'vitest';
import { BREAK_IT, search } from './sim';

it('visits a different path for the same keys when the insertion order changes', () => {
  expect(search(5, 'balanced').path).toEqual([4, 6, 5]);
  expect(search(5, 'ordered').path).toEqual([1, 2, 3, 4, 5]);
  for (let key = 1; key <= 7; key++) {
    expect(search(key, 'balanced').found).toBe(true);
    expect(search(key, 'ordered').found).toBe(true);
    expect(search(key, 'balanced').path.length).toBeLessThanOrEqual(3);
  }
});

it('stops on an empty branch and never counts it as a key comparison', () => {
  expect(search(8, 'balanced')).toEqual({ path: [4, 6, 7], invalid: [], found: false });
  expect(search(8, 'ordered').path).toHaveLength(7);
  expect(() => search(NaN, 'balanced')).toThrow(RangeError);
});

it('detects violations of a grandparent bound and restores both searches', () => {
  expect(search(5, 'swapped')).toEqual({ path: [4, 6, 3], invalid: [5, 3], found: false });
  for (const target of ['3', '5']) {
    expect(BREAK_IT.evaluate({ swapped: true, target }).statusKey).toBe('misplaced');
    expect(BREAK_IT.evaluate({ swapped: false, target }).statusKey).toBe('found');
  }
});

it('marks both misplaced nodes and highlights only the route actually searched', () => {
  for (const swapped of [true, false]) {
    const { visual, table } = BREAK_IT.evaluate({ target: '5', swapped });
    if (visual?.kind !== 'map') throw new Error('A search needs a tree');
    const route = visual.links.filter(link => link.active).map(link => visual.points[link.to]!.label);
    expect(route).toEqual(table!.rows.slice(1).map(row => String(row.cells[1])));
    expect(visual.points.filter(p => p.state === 'invalid')).toHaveLength(swapped ? 2 : 0);
    expect(visual.points.find(p => p.state === 'match')?.label).toBe(swapped ? undefined : '5');
  }
});
