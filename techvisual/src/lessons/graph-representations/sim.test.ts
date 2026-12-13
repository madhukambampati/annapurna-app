import { expect, it } from 'vitest';
import { BREAK_IT, EXPERIMENT, mapRoutes, shortestTrip } from './sim';

it('finds an alternate trip after a closure and distinguishes no route from zero legs', () => {
  expect(shortestTrip(mapRoutes(false, false), 'A', 'D')).toEqual(['A', 'B', 'D']);
  expect(shortestTrip(mapRoutes(true, false), 'A', 'D')).toEqual(['A', 'C', 'D']);
  expect(shortestTrip(mapRoutes(true, true), 'A', 'D')).toEqual([]);
  expect(shortestTrip(mapRoutes(true, true), 'A', 'A')).toEqual(['A']);
});

it('encodes exactly the same connections in both views for each combination of closures', () => {
  for (const closeB of [false, true]) for (const closeC of [false, true]) {
    const list = EXPERIMENT.evaluate({ closeB, closeC, matrix: false });
    const matrix = EXPERIMENT.evaluate({ closeB, closeC, matrix: true });
    expect(matrix.metrics[0]).toEqual(list.metrics[0]);
    expect(matrix.metrics[2]?.value).toBe(16);
    for (const [i, row] of matrix.table!.rows.entries()) {
      const linked = ['A', 'B', 'C', 'D'].filter((_, j) => row.cells[j + 1] === 1);
      expect(list.table!.rows[i]!.cells[1]).toBe(linked.join(', ') || '@none');
    }
  }
});

it('requires an explicit return edge and terminates on a cycle', () => {
  const links = mapRoutes(false, false);
  links.B.push('A');
  expect(shortestTrip(links, 'B', 'D')).toEqual(['B', 'D']);
  expect(shortestTrip(links, 'D', 'B')).toEqual([]);
  links.D.push('B');
  expect(shortestTrip(links, 'D', 'A')).toEqual(['D', 'B', 'A']);
  expect(BREAK_IT.evaluate({ missing: true, matrix: false }).statusKey).toBe('noReturn');
  expect(BREAK_IT.evaluate({ missing: false, matrix: false }).statusKey).toBe('back');
});

it('shows only the direction of travel as active even when reverse services exist', () => {
  for (const missing of [false, true]) {
    const { visual } = BREAK_IT.evaluate({ missing, matrix: true });
    if (visual?.kind !== 'map') throw new Error('A route needs a map');
    expect(visual.directed).toBe(true);
    const journey = visual.links.filter(link => link.active).map(link =>
      visual.points[link.from]!.label + visual.points[link.to]!.label);
    expect(journey.sort()).toEqual(missing ? [] : ['BA', 'DB']);
  }
});
