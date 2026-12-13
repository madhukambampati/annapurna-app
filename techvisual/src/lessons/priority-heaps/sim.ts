import type { Outcome, PanelModel } from '../../lesson-kit/model';

const initial = [4, 7, 5, 12, 9, 8];
const parent = (i: number) => Math.floor((i - 1) / 2);

function recordSwap(heap: number[], from: number, to: number, trace: number[][]) {
  [heap[from], heap[to]] = [heap[to]!, heap[from]!];
  trace.push([...heap]);
}

export function enqueue(deadline: number) {
  if (!Number.isInteger(deadline) || deadline < 1) throw new RangeError('A deadline must be a positive integer');
  const heap = [...initial, deadline];
  const trace = [[...heap]];
  let i = heap.length - 1;
  while (i > 0 && heap[i]! < heap[parent(i)]!) {
    recordSwap(heap, i, parent(i), trace);
    i = parent(i);
  }
  return trace;
}

export function takeFirst(last: number, leftOnly: boolean) {
  if (!Number.isInteger(last) || last < 5) throw new RangeError('The last child must be at least 5');
  // The chosen last element was under 5. The root (4) has just been served.
  const heap = [last, ...initial.slice(1, -1)];
  const trace = [[...heap]];
  let i = 0;
  while (2 * i + 1 < heap.length) {
    const left = 2 * i + 1;
    const right = left + 1;
    const child = !leftOnly && right < heap.length && heap[right]! < heap[left]! ? right : left;
    if (heap[i]! <= heap[child]!) break;
    recordSwap(heap, i, child, trace);
    i = child;
  }
  return trace;
}

function show(trace: number[][], operation: 'insert' | 'remove'): Outcome {
  const heap = trace[trace.length - 1]!;
  const violations = heap.filter((v, i) => i > 0 && heap[parent(i)]! > v).length;
  const swaps = trace.length - 1;
  return {
    visual: {
      kind: 'map', height: 134,
      points: heap.map((value, i) => {
        const row = Math.floor(Math.log2(i + 1));
        const column = i + 1 - 2 ** row;
        return { x: 300 * (column + .5) / 2 ** row, y: 22 + row * 45, label: String(value),
          state: i === 0 ? 'match' : heap[parent(i)]! > value ? 'invalid' : undefined };
      }),
      links: heap.slice(1).map((_, i) => ({ from: parent(i + 1), to: i + 1, active: heap[parent(i + 1)]! <= heap[i + 1]! })),
    },
    status: violations ? 'overloaded' : 'ok',
    statusKey: violations ? 'broken' : operation === 'remove' ? 'repaired' : swaps ? 'climbed' : 'stayed',
    vars: { first: heap[0]!, swaps },
    metrics: [
      { labelKey: 'first', value: heap[0]! },
      { labelKey: 'swaps', value: swaps },
      { labelKey: 'violations', value: violations, tone: violations ? 'bad' : 'ok' },
    ],
    table: {
      headKeys: ['stage', 'layout'],
      rows: trace.map((values, i) => ({
        cells: [i === 0 ? '@' + operation : i, values.join(' · ')],
        tone: i === swaps ? (violations ? 'bad' : 'ok') : undefined,
      })),
    },
  };
}

export const EXPERIMENT: PanelModel = {
  testId: 'priority-heaps-exp',
  controls: [{ kind: 'slider', id: 'deadline', labelKey: 'deadline', min: 1, max: 13, initial: 2 }],
  evaluate: x => show(enqueue(Number(x.deadline)), 'insert'),
};

export const BREAK_IT: PanelModel = {
  testId: 'priority-heaps-break',
  controls: [
    { kind: 'toggle', id: 'leftOnly', labelKey: 'leftOnly', initial: false },
    { kind: 'slider', id: 'last', labelKey: 'last', min: 6, max: 12, initial: 8 },
  ],
  evaluate: x => show(takeFirst(Number(x.last), Boolean(x.leftOnly)), 'remove'),
};
