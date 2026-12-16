import { describe, expect, it } from 'vitest';
import javascript from './javascript';

const [cart, shipping, loyalty, pricing, packing] = javascript.steps;

describe('JavaScript shop examples', () => {
  it.each(javascript.steps)('$title links the repair to the changed line and demonstrates the bug', exercise => {
    const { initial } = exercise.input;
    const working = exercise.run(initial, false);
    const broken = exercise.run(initial, true);
    const changed = working.lines.filter((line, i) => line !== broken.lines[i]);
    expect(changed.map(line => line.trim())).toEqual([exercise.bug.fixes[exercise.bug.correct].line]);
    expect(working.frames.at(-1)?.output).not.toEqual(broken.frames.at(-1)?.output);
    const last = working.frames.at(-1)?.output?.split('\n').at(-1);
    expect(last).toBe(exercise.prediction.choices[exercise.prediction.correct]);
    expect(exercise.practice.value).not.toBe(initial);
    const practice = exercise.run(exercise.practice.value, false);
    expect(practice.frames.at(-1)?.output).not.toEqual(working.frames.at(-1)?.output);
  });

  it.each(javascript.steps)('$title uses bounded line numbers and cumulative output', exercise => {
    const { min, max, initial } = exercise.input;
    for (const broken of [false, true]) {
      for (let n = min; n <= max; n++) {
        const { lines, frames } = exercise.run(n, broken);
        let output = '';
        for (const frame of frames) {
          expect(lines[frame.line - 1]?.trim()).toBeTruthy();
          expect(frame.note).toBeTruthy();
          expect((frame.output ?? '').startsWith(output)).toBe(true);
          output = frame.output ?? '';
        }
        expect(output).toBeTruthy();
      }
      for (const n of [NaN, Infinity, min - 1, max + 1, min + 0.5]) {
        expect(exercise.run(n, broken)).toEqual(exercise.run(initial, broken));
      }
    }
  });

  it('keeps the old count and distinguishes a numeric sum from joined strings', () => {
    expect(cart.run(2, false).frames[1]?.vars).toEqual({ items: 2, next: 3 });
    expect(cart.run(2, true).frames[1]?.vars).toEqual({ items: 2, next: '21' });
    expect(cart.run(0, true).frames.at(-1)?.output).toBe('01');
  });

  it('only visits the free shipping assignment on qualifying orders', () => {
    expect(shipping.run(49, false).frames.map(f => f.line)).toEqual([1, 2, 3, 6]);
    expect(shipping.run(50, false).frames.map(f => f.line)).toEqual([1, 2, 3, 4, 6]);
    expect([49, 50, 51].map(n => shipping.run(n, false).frames.at(-1)?.output)).toEqual(['5', '0', '0']);
    expect(shipping.run(50, true).frames.at(-1)?.output).toBe('5');
  });

  it('records independent snapshots, appends each new balance and stops on a final check', () => {
    const { frames } = loyalty.run(3, false);
    const checks = frames.filter(f => f.line === 4);
    expect(checks.map(f => [f.vars.processed, f.vars.points])).toEqual([[0, 0], [1, 2], [2, 4], [3, 6]]);
    expect(frames.filter(f => f.line === 7).map(f => f.output)).toEqual(['2', '2\n4', '2\n4\n6']);
    expect(frames.at(-1)?.line).toBe(4);
    expect(loyalty.run(3, true).frames.at(-1)?.output).toBe('2\n2\n2');
  });

  it('returns to the correct caller and removes the function’s local bindings', () => {
    const { frames } = pricing.run(5, false);
    expect(frames.map(f => f.line)).toEqual([5, 1, 2, 3, 6, 7]);
    expect(frames[2]?.vars).toEqual({ quantity: 5, units: 5, amount: 20 });
    expect(frames[4]?.vars).toEqual({ quantity: 5, subtotal: 20 });
    expect(frames[4]?.output).toBeUndefined();
    expect(frames[5]?.output).toBe('20');
  });

  it('visits all three objects once and compares a fixed array position with the current row', () => {
    const byRow = (broken: boolean) => packing.run(5, broken).frames.filter(f => f.line === 8).map(f => f.vars.total);
    expect(byRow(false)).toEqual([2, 7, 10]);
    expect(byRow(true)).toEqual([5, 10, 15]);
    expect(packing.run(5, false).frames.at(-1)?.vars).not.toHaveProperty('item');
  });
});
