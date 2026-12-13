import { capacity, entries, validNumber, type Entry } from './structures';

export const ordered = [4, 7, 11, 18, 23, 31, 42];
export const unordered = [4, 42, 7, 11, 18, 23, 31];

export function readList(input: string): number[] | undefined {
  const parts = input.split(',');
  if (parts.length < 2 || parts.length > capacity || !parts.every(validNumber)) return;
  return parts.map(Number);
}

export const inOrder = (values: number[]) => values.every((n, i) => i === 0 || n >= values[i - 1]!);

export interface Probe {
  index: number;
  low: number;
  high: number;
  found: boolean;
  checks: number;
  note: string;
  line: number;
}

export interface RaceStep {
  kind: 'race';
  linear: Probe;
  binary: Probe;
}
export interface SortStep {
  kind: 'sort';
  slots: Entry[];
  pair: number[];
  sortedFrom: number;
  checks: number;
  swaps: number;
  line: number;
  note: string;
}

export const linearPlan = ['Start at slot 0', 'Check the next slot', 'Return the matching slot', 'Stop at the end'];
export const binaryPlan = ['Start with the full range', 'Keep the lower half', 'Keep the upper half', 'Return the matching slot', 'Stop if the range is empty'];
export const sortPlan = ['Start from the left', 'Compare neighbours', 'Swap if left > right', 'Shorten the next pass', 'Finish when sorted'];

function probes(values: number[], target: number, binary: boolean): Probe[] {
  const trace: Probe[] = [];
  let low = 0;
  let high = values.length - 1;
  trace.push({ low, high, found: false, index: -1, checks: 0, line: 0,
    note: binary ? 'Start in the middle. Each miss rules out part of the range.' : 'Start on the left. Move one slot at a time.' });
  while (low <= high) {
    const index = binary ? Math.floor((low + high) / 2) : low;
    const current = values[index]!;
    const found = current === target;
    let line = binary ? 3 : 2;
    let note = `Found ${target} at slot ${index}.`;
    if (!found) {
      if (binary && current > target) high = index - 1;
      else low = index + 1;
      if (low > high) {
        line = binary ? 4 : 3;
        note = `Checked ${current}. No slots left to try.`;
      } else if (binary) {
        line = current > target ? 1 : 2;
        const remaining = low === high ? `slot ${low}` : `slots ${low} to ${high}`;
        note = `${current} is ${current > target ? 'above' : 'below'} ${target}. Keep ${remaining}.`;
      } else {
        line = 1;
        note = `${current} differs from ${target}. Try slot ${low} next.`;
      }
    }
    trace.push({ low, high, index, found, checks: trace.length, note, line });
    if (found) break;
  }
  return trace;
}

/** Each tick compares one entry per active search. Freeze a finished search. */
export function race(values: number[], target: number) {
  const left = probes(values, target, false);
  const right = probes(values, target, true);
  const linear = left.at(-1)!;
  const binary = right.at(-1)!;
  const steps = Array.from({ length: Math.max(left.length, right.length) }, (_, i): RaceStep => ({
    kind: 'race', linear: left[i] ?? linear, binary: right[i] ?? binary,
  }));
  const sorted = inOrder(values);
  const missed = linear.found && !binary.found;
  const faster = sorted && binary.found && binary.checks < linear.checks;
  const discarded = missed ? right.find(p => linear.index < p.low || linear.index > p.high) : undefined;
  let summary: string;
  if (missed) {
    summary = `Binary search missed ${target}. Checking ${values[discarded!.index]} ruled out slot ${linear.index} on an unsorted list. Use Bubble sort, then race again.`;
  } else if (!sorted) {
    summary = 'The searches agree this time. Binary search can still miss a number here because the list is out of order. Try the unsorted example.';
  } else if (!linear.found) {
    summary = `${target} is absent. Both searches ran out of slots. Choose a value from the list to compare a successful search.`;
  } else {
    const diff = Math.abs(linear.checks - binary.checks);
    const lead = !diff ? 'Both used the same number of checks.' :
      `${faster ? 'Binary' : 'Linear'} search used ${diff} fewer ${diff === 1 ? 'check' : 'checks'}.`;
    summary = `Both found ${target}. ${lead}`;
  }
  return { steps, missed, faster, found: sorted && binary.found && linear.found, summary };
}

/** One comparison per check. A swap is a separate, reversible frame. */
export function bubbleSort(values: number[]): SortStep[] {
  const slots = entries(values);
  const steps: SortStep[] = [];
  let checks = 0;
  let swaps = 0;
  let sortedFrom = values.length;
  const record = (line: number, note: string, ...pair: number[]) =>
    steps.push({ kind: 'sort', slots: slots.slice(), pair, sortedFrom, checks, swaps, line, note });
  record(0, 'Start on the left. Each pass moves a largest remaining number to the right.');
  for (let end = slots.length - 1; end > 0; end--) {
    let changed = false;
    for (let j = 0; j < end; j++) {
      const a = slots[j]!;
      const b = slots[j + 1]!;
      const swap = a.value > b.value;
      checks++;
      record(1, `Compare ${a.value} and ${b.value}. ${swap ? 'The larger value belongs on the right.' : 'Keep this pair in place.'}`, j, j + 1);
      if (swap) {
        slots[j] = b;
        slots[j + 1] = a;
        swaps++;
        changed = true;
        record(2, `Swapped slots ${j} and ${j + 1}. Now ${b.value} comes before ${a.value}.`, j, j + 1);
      }
    }
    if (!changed) break;
    sortedFrom = end;
    if (end > 1) record(3, `${slots[end]!.value} is in its final slot. Start again on the left and skip the sorted end.`, end);
  }
  sortedFrom = 0;
  record(4, swaps ? 'The list is sorted. Race the searches again with the same target.' : 'Already sorted. One pass confirmed the order without any swaps.');
  return steps;
}
