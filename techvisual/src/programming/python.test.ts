import { describe, expect, it } from 'vitest';
import python from './python';

const [stock, delivery, packing, rental, analysis] = python.steps;

describe('Python workplace examples', () => {
  for (const step of python.steps) {
    it(step.title + ' has a correct prediction, a new practice input and a single repair', () => {
      const { input, prediction, practice, bug } = step;
      const original = step.run(input.initial, false);
      const damaged = step.run(input.initial, true);
      expect(prediction.choices[prediction.correct]).toBe(original.frames.at(-1)?.output);
      expect(new Set(prediction.choices).size).toBe(3);
      expect(new Set(bug.fixes.map(fix => fix.line)).size).toBe(3);
      const changes = original.lines.filter((line, i) => line !== damaged.lines[i]);
      expect(changes.map(line => line.trim())).toEqual([bug.fixes[bug.correct].line]);
      expect(damaged.frames.at(-1)?.output).not.toEqual(original.frames.at(-1)?.output);
      expect(practice.value).not.toBe(input.initial);
      expect(practice.value).toBeGreaterThanOrEqual(input.min);
      expect(practice.value).toBeLessThanOrEqual(input.max);
      expect(step.run(practice.value, false).frames.at(-1)?.output).not.toEqual(original.frames.at(-1)?.output);
    });

    it(step.title + ' traces every allowed value with valid lines and cumulative output', () => {
      for (let n = step.input.min; n <= step.input.max; n++) {
        for (const broken of [false, true]) {
          const { lines, frames } = step.run(n, broken);
          expect(frames.length).toBeGreaterThan(0);
          let previous = '';
          for (const frame of frames) {
            expect(lines[frame.line - 1]?.trim()).toBeTruthy();
            expect(frame.note.trim()).toBeTruthy();
            expect((frame.output ?? '').startsWith(previous)).toBe(true);
            previous = frame.output ?? '';
          }
          if (!broken) expect(frames.some(f => f.error)).toBe(false);
        }
      }
      for (const bad of [Infinity, NaN, step.input.max + 1, step.input.min - 1, 2.5]) {
        expect(step.run(bad, false)).toEqual(step.run(step.input.initial, false));
      }
    });
  }

  it('leaves earlier stock values intact, including after the last unit leaves', () => {
    expect(stock.run(3, false).frames.map(f => f.vars.stock)).toEqual([3, 3, 0, 0]);
    expect(stock.run(8, true).frames.at(-1)?.output).toBe('11');
  });

  it('takes exactly one fee branch at and around the cutoff', () => {
    for (const [amount, line, fee] of [[499, 5, '40'], [500, 3, '0'], [501, 3, '0']] as const) {
      const { frames } = delivery.run(amount, false);
      expect(frames.map(f => f.line)).toEqual([1, 2, line, 6]);
      expect(frames.at(-1)?.output).toBe(fee);
    }
    expect(delivery.run(500, true).frames.at(-1)?.output).toBe('40');
  });

  it('keeps each printed total when the loop advances or runs out of parcels', () => {
    const { frames } = packing.run(4, false);
    expect(frames.filter(f => f.line === 5).map(f => f.output)).toEqual(['2', '2\n4', '2\n4\n6', '2\n4\n6\n8']);
    expect(frames.at(-1)?.vars).toEqual({ parcels: 4, labels: 8, parcel: 4 });
    expect(packing.run(4, true).frames.at(-1)?.output).toBe('2\n4\n6');
  });

  it('distinguishes a function return from printing a price and returning None', () => {
    const { frames } = rental.run(5, false);
    expect(frames.map(f => f.line)).toEqual([1, 4, 2, 3, 5, 6]);
    expect(frames[2]?.vars).toMatchObject({ hours: 5, charge: 2000 });
    expect(frames[4]?.vars).toEqual({ estimate: 'function', booked: 5, invoice: 2000 });
    expect(frames.at(-1)?.output).toBe('2000');
    expect(rental.run(5, true).frames.at(-1)).toMatchObject({ vars: { invoice: 'None' }, output: '2000\nNone' });
  });

  it('adds repeated team entries and stops on a missing dictionary key before writing', () => {
    const { frames } = analysis.run(8, false);
    expect(frames.filter(f => f.line === 5).map(f => f.vars.totals)).toEqual([
      '{"Web": 8, "Ops": 0}', '{"Web": 8, "Ops": 8}', '{"Web": 16, "Ops": 8}',
    ]);
    expect(frames.at(-1)?.output).toBe('16');
    const failed = analysis.run(8, true);
    expect(failed.frames.at(-1)).toMatchObject({
      line: 5, vars: { team: 'Web', totals: '{"Web": 0, "Ops": 0}' }, error: "KeyError: 'team'",
    });
    expect(failed.frames.at(-1)?.output).toBeUndefined();
  });
});
