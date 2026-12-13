/** Each entry keeps an identity so two equal values can move independently. */
export type Entry = { id: number; value: number };
export type Slots = readonly (Entry | null)[];
export const capacity = 7;
export const entries = (values: number[]): Entry[] => values.map((value, id) => ({ id, value }));
export const validNumber = (s: string) => /^\d{1,2}$/.test(s.trim());
export type Operation = 'insert' | 'delete' | 'push' | 'pop';
export interface MemoryStep {
  slots: Slots;
  focus: number[];
  moves: number;
  line: number;
  note: string;
}
export type MemoryRun = { error: string } | { steps: MemoryStep[]; result: number[]; earned: boolean };

export const outlines: Record<Operation, string[]> = {
  insert: ['Locate the slot', 'Shift later values right', 'Write the new value'],
  delete: ['Locate the slot', 'Remove the value', 'Shift later values left', 'Release the last slot'],
  push: ['Find the first free slot', 'Write the new value', 'Swap with a larger parent', 'Stop when the order holds'],
  pop: ['Read the top value', 'Move the last value up', 'Swap with the smaller child', 'Stop when the order holds'],
};

/** Seven fixed-width cells. A null cell is a gap, never the integer zero. */
export function memoryTrace(values: number[], op: Operation, value: string, slot: string): MemoryRun {
  const add = op === 'insert' || op === 'push';
  const n = values.length;
  if (add && n >= capacity) return { error: 'All seven slots are full. Remove a value first.' };
  if (!add && n === 0) return { error: 'No value to remove. Add a number first.' };
  if (add && !validNumber(value)) return { error: 'Enter a whole number from 0 to 99.' };
  const pos = Number(slot);
  const limit = op === 'insert' ? n : n - 1;
  if ((op === 'insert' || op === 'delete') && (!validNumber(slot) || pos > limit)) {
    return { error: limit ? `Choose a slot from 0 to ${limit} for this operation.` : 'Choose slot 0 for this operation.' };
  }
  const cells: (Entry | null)[] = entries(values);
  const steps: MemoryStep[] = [];
  let moves = 0;
  const record = (line: number, note: string, ...focus: number[]) =>
    steps.push({ slots: cells.slice(), line, moves, note, focus });
  const inserted = { id: n, value: Number(value) };
  function shift(from: number, to: number) {
    const item = cells[from]!;
    cells[to] = item;
    cells[from] = null;
    moves++;
    record(op === 'insert' ? 1 : 2, `Move ${item.value} from slot ${from} to slot ${to}. Slot ${from} is now free.`, from, to);
  }
  function swap(from: number, to: number) {
    const a = cells[from]!;
    const b = cells[to]!;
    cells[to] = a;
    cells[from] = b;
    moves++;
    const [small, big] = op === 'push' ? [a, b] : [b, a];
    record(2, `Swap ${small.value} with ${big.value}. The smaller value moves up to slot ${Math.min(from, to)}.`, from, to);
  }
  let earned = false;
  if (op === 'insert') {
    record(0, `Insert ${inserted.value} at slot ${pos}. ${pos === n ? 'This slot is already free.' : 'Start at the right end to avoid overwriting a value.'}`, pos);
    for (let i = n - 1; i >= pos; i--) shift(i, i + 1);
    cells[pos] = inserted;
    earned = pos > 0 && moves > 0;
    record(2, `Wrote ${inserted.value} at slot ${pos}. ${moves ? 'The later values kept their order.' : 'Adding at the end needed no shifts.'}`, pos);
  } else if (op === 'delete') {
    record(0, `Slot ${pos} holds ${values[pos]}. Which slots will change?`, pos);
    cells[pos] = null;
    record(1, `Removed ${values[pos]} from slot ${pos}. ${pos < n - 1 ? 'The next value can fill this gap.' : 'This was the last value.'}`, pos);
    for (let i = pos + 1; i < n; i++) shift(i, i - 1);
    cells.pop();
    earned = moves > 0;
    record(3, `Removed ${values[pos]}. Slot ${n - 1} is free. ${moves ? 'The gap has closed.' : 'No other value moved.'}`, n - 1);
  } else if (op === 'push') {
    let i = n;
    record(0, `Slot ${n} is the next free position in the tree.`, n);
    cells.push(inserted);
    record(1, `Added ${inserted.value} at slot ${n}. ${n ? 'Compare it with its parent.' : 'It is the only value.'}`, n);
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (cells[parent]!.value <= inserted.value) break;
      swap(i, parent);
      i = parent;
    }
    earned = moves > 0 && i === 0;
    record(3, `${inserted.value} settles at slot ${i}. The smallest value is ${cells[0]!.value} at the top.`, i);
  } else {
    record(0, `The smallest value is ${values[0]}. Remove it from the top.`, 0);
    const last = cells.pop()!;
    if (cells.length > 0) {
      cells[0] = last;
      record(1, `Moved ${last.value} from slot ${n - 1} to the top. ${cells.length > 1 ? 'Check the child values.' : 'It is the only value left.'}`, n - 1, 0);
      let i = 0;
      while (2 * i + 1 < cells.length) {
        const left = 2 * i + 1;
        const right = left + 1;
        const smaller = right < cells.length && cells[right]!.value < cells[left]!.value ? right : left;
        if (cells[i]!.value <= cells[smaller]!.value) break;
        swap(i, smaller);
        i = smaller;
      }
    }
    earned = moves > 0;
    record(3, `Removed ${values[0]}. ${cells.length ? `The new minimum is ${cells[0]!.value}.` : 'The heap is empty.'}`, 0);
  }
  return { steps, result: cells.map(cell => cell!.value), earned };
}
