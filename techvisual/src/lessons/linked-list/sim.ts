/**
 * Linked list models: an operation-cost comparison with an array, and a
 * small singly linked list where pointer bugs lose nodes or create cycles.
 */

export type Operation = 'access' | 'insertFront' | 'insertEnd' | 'insertMiddle' | 'deleteFront' | 'search';
export const OPERATIONS: Operation[] = ['access', 'insertFront', 'insertEnd', 'insertMiddle', 'deleteFront', 'search'];

export interface Cost {
  op: Operation;
  /** Elements shifted or visited by an array (dynamic array with spare capacity). */
  array: number;
  /** Nodes visited or pointers changed by a singly linked list. */
  list: number;
}

/** Rough step counts for one operation on n items (the middle is index n / 2). */
export function costs(n: number, tail: boolean): Cost[] {
  const mid = Math.floor(n / 2);
  const c: Record<Operation, [number, number]> = {
    access: [1, mid + 1],
    insertFront: [n, 1],
    insertEnd: [1, tail ? 1 : n],
    insertMiddle: [n - mid, mid + 1],
    deleteFront: [Math.max(0, n - 1), 1],
    search: [n, n],
  };
  return OPERATIONS.map((op) => ({ op, array: c[op][0], list: c[op][1] }));
}

export type Winner = 'array' | 'list' | 'tie';
export const winner = (c: Cost): Winner => (c.array < c.list ? 'array' : c.list < c.array ? 'list' : 'tie');

// ---------------------------------------------------------------------------
// Break it: pointer bugs.

export interface ListNode {
  value: number;
  next: number | null;
}

export interface LinkedList {
  head: number | null;
  /** Every node ever allocated, keyed by value (values are unique here). */
  nodes: Record<number, ListNode>;
}

export const START_VALUES = [10, 20, 30, 40];
export const NEW_VALUE = 25;
export const AFTER_VALUE = 20;
export const TRAVERSE_CAP = 12;

export function createList(values = START_VALUES): LinkedList {
  const nodes: Record<number, ListNode> = {};
  values.forEach((v, i) => (nodes[v] = { value: v, next: values[i + 1] ?? null }));
  return { head: values[0] ?? null, nodes };
}

const setNext = (l: LinkedList, v: number, next: number | null): LinkedList => ({
  ...l,
  nodes: { ...l.nodes, [v]: { ...l.nodes[v]!, next } },
});

/** Insert NEW_VALUE after AFTER_VALUE. The correct order links the new node first. */
export function insertAfter(l: LinkedList, correctOrder: boolean): LinkedList {
  if (l.nodes[NEW_VALUE] || !l.nodes[AFTER_VALUE]) return l;
  let r: LinkedList = { ...l, nodes: { ...l.nodes, [NEW_VALUE]: { value: NEW_VALUE, next: null } } };
  if (correctOrder) {
    r = setNext(r, NEW_VALUE, r.nodes[AFTER_VALUE]!.next); // new.next = prev.next
    r = setNext(r, AFTER_VALUE, NEW_VALUE); //               prev.next = new
  } else {
    r = setNext(r, AFTER_VALUE, NEW_VALUE); //               prev.next = new   (the rest is now unreachable)
    r = setNext(r, NEW_VALUE, r.nodes[AFTER_VALUE]!.next); // new.next = prev.next, which is new itself
  }
  return r;
}

/** The classic bug: the last node points back into the list instead of to null. */
export function makeCycle(l: LinkedList): LinkedList {
  const order = reachable(l).order;
  const last = order.at(-1);
  if (last === undefined || order.length < 2 || l.nodes[last]!.next !== null) return l;
  return setNext(l, last, order[1]!);
}

/** Follow next pointers from head until null or a node repeats. */
export function reachable(l: LinkedList): { order: number[]; cycle: boolean } {
  const seen = new Set<number>();
  const order: number[] = [];
  let cur = l.head;
  while (cur !== null) {
    if (seen.has(cur)) return { order, cycle: true };
    seen.add(cur);
    order.push(cur);
    cur = l.nodes[cur]!.next;
  }
  return { order, cycle: false };
}

/** Nodes that were allocated but can no longer be reached from head. */
export const lostNodes = (l: LinkedList) => {
  const r = new Set(reachable(l).order);
  return Object.values(l.nodes).map((n) => n.value).filter((v) => !r.has(v)).sort((a, b) => a - b);
};

/** Floyd's tortoise and hare: O(1) memory. Returns the value where the cycle starts, or null. */
export function floydCycleStart(l: LinkedList): number | null {
  const next = (v: number | null) => (v === null ? null : l.nodes[v]!.next);
  let slow = l.head;
  let fast = l.head;
  while (fast !== null && next(fast) !== null) {
    slow = next(slow);
    fast = next(next(fast));
    if (slow === fast) {
      slow = l.head;
      while (slow !== fast) {
        slow = next(slow);
        fast = next(fast);
      }
      return slow;
    }
  }
  return null;
}

export type TraverseOutcome = 'done' | 'stuck' | 'detected';

export interface Traversal {
  outcome: TraverseOutcome;
  printed: number[];
  cycleStart?: number;
}

/** Print every value. Without detection a cycle never ends; we stop at TRAVERSE_CAP to show it. */
export function traverse(l: LinkedList, detect: boolean): Traversal {
  if (detect) {
    const start = floydCycleStart(l);
    if (start !== null) return { outcome: 'detected', printed: reachable(l).order, cycleStart: start };
  }
  const printed: number[] = [];
  let cur = l.head;
  while (cur !== null) {
    if (printed.length === TRAVERSE_CAP) return { outcome: 'stuck', printed };
    printed.push(cur);
    cur = l.nodes[cur]!.next;
  }
  return { outcome: 'done', printed };
}
