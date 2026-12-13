import { describe, expect, it } from 'vitest';
import { bubbleSort, inOrder, ordered, race, readList, unordered } from './algorithms';
import { capacity, memoryTrace, type Operation } from './structures';

function apply(values: number[], op: Operation, value: number, index = 0) {
  const trace = memoryTrace(values, op, String(value), String(index));
  if ('error' in trace) throw new Error(trace.error);
  return trace;
}

describe('array slots and min-heap operations', () => {
  it('opens the gap from the right without overwriting the original entries', () => {
    const seed = [12, 18, 31, 42, 57];
    const run = apply(seed, 'insert', 25, 2);
    expect(run.steps.map(s => s.slots.map(c => c?.value ?? null))).toEqual([
      [12, 18, 31, 42, 57], [12, 18, 31, 42, null, 57],
      [12, 18, 31, null, 42, 57], [12, 18, null, 31, 42, 57], [12, 18, 25, 31, 42, 57],
    ]);
    expect(seed).toEqual([12, 18, 31, 42, 57]);
    const undo = apply(run.result, 'delete', 0, 2);
    expect(undo.result).toEqual(seed);
    expect(undo.steps.at(-1)?.moves).toBe(3);
    expect(run.earned && undo.earned).toBe(true);
  });

  it('matches list order and shift counts at every boundary including zero and repeated values', () => {
    for (let size = 0; size < capacity; size++) {
      const a = Array.from({ length: size }, (_, i) => i % 3);
      for (let i = 0; i <= size; i++) {
        const add = apply(a, 'insert', 0, i);
        expect(add.result).toEqual([...a.slice(0, i), 0, ...a.slice(i)]);
        expect(add.steps.at(-1)?.moves).toBe(size - i);
        expect(add.earned).toBe(i > 0 && i < size);
        const remove = apply(add.result, 'delete', 0, i);
        expect(remove.result).toEqual(a);
        expect(remove.earned).toBe(i < size);
      }
    }
  });

  it('rejects invalid entries and bounds without returning a partial operation', () => {
    for (const item of ['', ' ', '2.5', '+2', '-3', '100', '0x5', '1e1']) {
      expect(memoryTrace([5], 'push', item, '')).toHaveProperty('error');
      expect(memoryTrace([5], 'insert', '2', item)).toHaveProperty('error');
    }
    expect(memoryTrace(ordered, 'insert', '3', '3')).toHaveProperty('error');
    expect(memoryTrace(ordered, 'push', '3', '')).toHaveProperty('error');
    expect(memoryTrace([], 'pop', '', '')).toHaveProperty('error');
    expect(memoryTrace([], 'delete', '', '0')).toHaveProperty('error');
    expect(memoryTrace([2], 'delete', '', '1')).toHaveProperty('error');
    expect(memoryTrace([2], 'insert', '0', '2')).toHaveProperty('error');
  });

  it('moves a smaller value up, takes the smaller child on removal and counts real swaps', () => {
    const start = [8, 14, 11, 32, 18, 21];
    const push = apply(start, 'push', 3);
    expect(push.result).toEqual([3, 14, 8, 32, 18, 21, 11]);
    expect(push.steps.at(-1)?.moves).toBe(2);
    expect(push.earned).toBe(true);
    const pop = apply(push.result, 'pop', 0);
    expect(pop.result).toEqual(start);
    expect(pop.earned).toBe(true);
    expect(apply(start, 'push', 8).earned).toBe(false);
    expect(apply([1, 2], 'pop', 0).earned).toBe(false);
  });

  it('drains a heap in nondecreasing order even with ties and a single child', () => {
    const inputs = [98, 9, 0, 4, 5, 0, 91];
    let heap: number[] = [];
    for (const n of inputs) heap = apply(heap, 'push', n).result;
    const removed = [];
    while (heap.length) {
      removed.push(heap[0]!);
      heap = apply(heap, 'pop', 0).result;
      expect(heap.every((v, i) => i === 0 || v >= heap[Math.floor((i - 1) / 2)]!)).toBe(true);
    }
    expect(removed).toEqual(inputs.slice().sort((a, b) => a - b));
  });
});

describe('search and sorting traces', () => {
  it('validates the complete list including empty entries', () => {
    expect(readList(' 0, 99 , 0')).toEqual([0, 99, 0]);
    for (const str of ['', '2', '3,', '1, ,2', '0,-2', '1,2.4', '100,1', '1,2,3,4,5,6,7,8']) {
      expect(readList(str)).toBeUndefined();
    }
  });

  it('counts one probe per active search and never keeps counting a finished search', () => {
    const result = race(ordered, 42);
    expect(result.faster).toBe(true);
    expect(result.steps.map(s => s.binary.index)).toEqual([-1, 3, 5, 6, 6, 6, 6, 6]);
    expect(result.steps.at(-1)).toMatchObject({ linear: { checks: 7 }, binary: { checks: 3 } });
    expect(race(ordered, 4).faster).toBe(false);
  });

  it('exposes a real false negative, then repeats the search on the computed result', () => {
    expect(race(unordered, 42)).toMatchObject({ missed: true, faster: false, found: false });
    expect(race(unordered, 11).missed).toBe(false);
    const repaired = bubbleSort(unordered).at(-1)!;
    expect(repaired.swaps).toBe(5);
    const values = repaired.slots.map(v => v.value);
    expect(values).toEqual(ordered);
    expect(race(values, 42)).toMatchObject({ missed: false, faster: true, found: true });
    expect(race(values, 50)).toMatchObject({ missed: false, faster: false, found: false });
  });

  it('does not swap ties or mutate earlier frames, and stops after a clean pass', () => {
    const frames = bubbleSort([7, 1, 7, 1]);
    expect(frames[0]?.slots.map(c => c.value)).toEqual([7, 1, 7, 1]);
    expect(frames.at(-1)?.slots.map(c => c.id)).toEqual([1, 3, 0, 2]);
    expect(frames.at(-1)?.swaps).toBe(3);
    expect(bubbleSort(ordered).at(-1)).toMatchObject({ checks: 6, swaps: 0, sortedFrom: 0 });
  });

  it('finds each present target after sorting and searches to exhaustion for absent ones', () => {
    for (const list of [[0, 0], [2, 1], unordered, [7, 6, 5, 4, 3, 2, 1], [89, 89, 2, 1, 2]]) {
      const sorted = bubbleSort(list).at(-1)!.slots.map(c => c.value);
      expect(inOrder(sorted)).toBe(true);
      for (const target of [...sorted, 99]) {
        const final = race(sorted, target).steps.at(-1)!;
        expect(final.linear.found).toBe(sorted.includes(target));
        expect(final.binary.found).toBe(final.linear.found);
        expect(final.binary.checks).toBeLessThanOrEqual(Math.ceil(Math.log2(sorted.length + 1)));
      }
    }
  });
});
