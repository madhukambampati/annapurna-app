import { expect, it } from 'vitest';
import { BREAK_IT, enqueue, takeFirst } from './sim';

function checkHeap(heap: number[]) {
  heap.forEach((v, i) => {
    if (i > 0) expect(heap[Math.floor((i - 1) / 2)]).toBeLessThanOrEqual(v);
  });
}

it('records the whole path of an early arrival and honours ties', () => {
  expect(enqueue(2)).toEqual([[4, 7, 5, 12, 9, 8, 2], [4, 7, 2, 12, 9, 8, 5], [2, 7, 4, 12, 9, 8, 5]]);
  expect(enqueue(5)).toHaveLength(1);
  expect(() => enqueue(-2)).toThrow(RangeError);
  for (let n = 1; n <= 13; n++) {
    const heap = enqueue(n).at(-1)!;
    checkHeap(heap);
    expect(heap).toHaveLength(7);
    expect(heap[0]).toBe(Math.min(n, 4));
  }
});

it('can pick the wrong next job by ignoring the smaller right child', () => {
  for (let last = 6; last <= 12; last++) {
    const heap = takeFirst(last, false).at(-1)!;
    checkHeap(heap);
    expect([...heap].sort((a, b) => a - b)).toEqual([last, 5, 7, 9, 12].sort((a, b) => a - b));
    expect(BREAK_IT.evaluate({ last, leftOnly: true }).statusKey).toBe('broken');
    expect(BREAK_IT.evaluate({ last, leftOnly: false }).statusKey).toBe('repaired');
  }
  expect(() => takeFirst(3, false)).toThrow(RangeError);
});

it('draws the final heap by level and identifies the overlooked deadline', () => {
  for (const leftOnly of [false, true]) {
    const { visual } = BREAK_IT.evaluate({ last: 8, leftOnly });
    if (visual?.kind !== 'map') throw new Error('A heap needs a tree');
    expect(visual.points.map(p => Number(p.label))).toEqual(takeFirst(8, leftOnly).at(-1));
    expect(visual.points.filter(p => p.state === 'invalid').map(p => p.label)).toEqual(leftOnly ? ['5'] : []);
  }
});
