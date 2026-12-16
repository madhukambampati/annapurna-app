/**
 * Stack and queue models for the stack-and-queue lesson, plus a recursive
 * call stack with a deliberately tiny limit so an overflow is visible.
 */

export const CAPACITY = 6;
export const MAX_REMOVED = 128;
export const MAX_SQ_EVENTS = 8;

export type SqEventType = 'added' | 'removed' | 'empty' | 'full';

export interface SqEvent {
  n: number;
  type: SqEventType;
  value?: number;
  fromStack?: number;
  fromQueue?: number;
}

export interface SqState {
  /** Bottom first; the top is the last element. */
  stack: number[];
  /** Front first; new items join at the end. */
  queue: number[];
  next: number;
  stackOut: number[];
  queueOut: number[];
  events: SqEvent[];
}

export const createSq = (): SqState => ({ stack: [], queue: [], next: 1, stackOut: [], queueOut: [], events: [] });

const log = (s: SqState, e: Omit<SqEvent, 'n'>) => [...s.events, { n: (s.events.at(-1)?.n ?? 0) + 1, ...e }].slice(-MAX_SQ_EVENTS);

/** push onto the stack and enqueue onto the queue: the same item goes into both. */
export function addBoth(s: SqState): SqState {
  if (s.stack.length >= CAPACITY) return { ...s, events: log(s, { type: 'full' }) };
  const value = s.next;
  return { ...s, stack: [...s.stack, value], queue: [...s.queue, value], next: value + 1, events: log(s, { type: 'added', value }) };
}

/** pop from the stack and dequeue from the queue. */
export function removeBoth(s: SqState): SqState {
  if (s.stack.length === 0) return { ...s, events: log(s, { type: 'empty' }) };
  const fromStack = s.stack.at(-1)!;
  const fromQueue = s.queue[0]!;
  return {
    ...s,
    stack: s.stack.slice(0, -1),
    queue: s.queue.slice(1),
    stackOut: [...s.stackOut, fromStack].slice(-MAX_REMOVED),
    queueOut: [...s.queueOut, fromQueue].slice(-MAX_REMOVED),
    events: log(s, { type: 'removed', fromStack, fromQueue }),
  };
}

export const peekStack = (s: SqState) => s.stack.at(-1);
export const peekQueue = (s: SqState) => s.queue[0];

// ---------------------------------------------------------------------------
// Break it: recursion and the call stack.

/** Frames this demo's stack can hold. Real threads hold thousands; the idea is the same. */
export const STACK_LIMIT = 10;
export const MAX_N = 15;

export interface CallOptions {
  n: number;
  baseCase: boolean;
  iterative: boolean;
}

export interface CallResult {
  outcome: 'returned' | 'overflow';
  /** Arguments of the frames on the stack at the deepest point, bottom first. */
  frames: number[];
  depth: number;
  result?: number;
}

export function factorialIterative(n: number): number {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

/** Simulate factorial(n): each call pushes a frame; a frame pops only when its call returns. */
export function runFactorial({ n, baseCase, iterative }: CallOptions): CallResult {
  if (iterative) return { outcome: 'returned', frames: [n], depth: 1, result: factorialIterative(n) };
  const frames: number[] = [];
  let k = n;
  for (;;) {
    if (frames.length === STACK_LIMIT) return { outcome: 'overflow', frames, depth: STACK_LIMIT + 1 };
    frames.push(k);
    if (baseCase && k <= 1) break;
    k -= 1;
  }
  return { outcome: 'returned', frames, depth: frames.length, result: factorialIterative(n) };
}

export const MAX_CALL_EVENTS = 6;

export interface CallEvent extends CallResult {
  n: number;
  arg: number;
}

export function logCall(events: CallEvent[], opts: CallOptions): CallEvent[] {
  const r = runFactorial(opts);
  return [...events, { ...r, n: (events.at(-1)?.n ?? 0) + 1, arg: opts.n }].slice(-MAX_CALL_EVENTS);
}
