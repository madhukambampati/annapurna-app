import { describe, expect, it } from 'vitest';
import {
  costs, createList, floydCycleStart, insertAfter, lostNodes, makeCycle, NEW_VALUE, reachable, traverse, TRAVERSE_CAP, winner,
} from './sim';

describe('operation costs', () => {
  it('arrays win at indexing, lists at the front', () => {
    const c = Object.fromEntries(costs(100, false).map((x) => [x.op, x]));
    expect(winner(c.access!)).toBe('array');
    expect(winner(c.insertFront!)).toBe('list');
    expect(winner(c.deleteFront!)).toBe('list');
    expect(winner(c.search!)).toBe('tie');
    expect(c.insertEnd!.list).toBe(100);
  });

  it('a tail pointer makes appending constant time', () => {
    const end = costs(100, true).find((x) => x.op === 'insertEnd')!;
    expect(end.list).toBe(1);
    expect(winner(end)).toBe('tie');
  });
});

describe('pointer bugs', () => {
  it('the correct order inserts without losing anything', () => {
    const l = insertAfter(createList(), true);
    expect(reachable(l)).toEqual({ order: [10, 20, 25, 30, 40], cycle: false });
    expect(lostNodes(l)).toEqual([]);
    expect(insertAfter(l, true)).toBe(l);
  });

  it('the wrong order loses the rest of the list and makes a self-loop', () => {
    const l = insertAfter(createList(), false);
    expect(l.nodes[NEW_VALUE]!.next).toBe(NEW_VALUE);
    expect(reachable(l)).toEqual({ order: [10, 20, 25], cycle: true });
    expect(lostNodes(l)).toEqual([30, 40]);
  });

  it('a cycle makes traversal run forever unless it is detected', () => {
    const l = makeCycle(createList());
    expect(l.nodes[40]!.next).toBe(20);
    const stuck = traverse(l, false);
    expect(stuck.outcome).toBe('stuck');
    expect(stuck.printed).toHaveLength(TRAVERSE_CAP);
    expect(traverse(l, true)).toEqual({ outcome: 'detected', printed: [10, 20, 30, 40], cycleStart: 20 });
    expect(floydCycleStart(createList())).toBeNull();
    expect(traverse(createList(), true)).toEqual({ outcome: 'done', printed: [10, 20, 30, 40] });
    expect(makeCycle(l)).toBe(l);
  });
});
