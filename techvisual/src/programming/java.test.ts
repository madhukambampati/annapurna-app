import { expect, it } from 'vitest';
import java from './java';

const [tickets, review, cases, batches, runs] = java.steps;

it('keeps every Java trace on executable source and every repair on its changed line', () => {
  for (const step of java.steps) {
    const { min, max, initial } = step.input;
    const fixed = step.run(initial, false);
    const broken = step.run(initial, true);
    expect(new Set(step.prediction.choices).size).toBe(3);
    expect(new Set(step.bug.fixes.map(fix => fix.line)).size).toBe(3);
    expect(step.prediction.choices[step.prediction.correct]).toBe(fixed.frames.at(-1)?.output);
    const changed = fixed.lines.filter((line, i) => line !== broken.lines[i]);
    expect(changed.map(line => line.trim())).toEqual([step.bug.fixes[step.bug.correct].line]);
    expect(broken.frames.at(-1)?.output).not.toEqual(fixed.frames.at(-1)?.output);
    expect(step.practice.value).not.toBe(initial);
    for (let value = min; value <= max; value++) {
      for (const fault of [false, true]) {
        const { lines, frames } = step.run(value, fault);
        let lastOutput = '';
        for (const frame of frames) {
          expect(lines[frame.line - 1]?.trim()).toBeTruthy();
          const output = frame.output ?? '';
          expect(output.startsWith(lastOutput)).toBe(true);
          if (output !== lastOutput) expect(lines[frame.line - 1]).toContain('System.out.println(');
          lastOutput = output;
        }
        expect(lastOutput.length).toBeGreaterThan(0);
      }
    }
  }
});

it('keeps assignments separate from printing and rejects invalid inputs', () => {
  const trace = tickets.run(6, false);
  expect(trace.frames.map(frame => frame.vars.open)).toEqual([undefined, 6, 7, 7]);
  expect(trace.frames.map(frame => frame.output)).toEqual([undefined, undefined, undefined, '7']);
  expect(tickets.run(6, true).frames.at(-1)?.output).toBe('1');
  for (const step of java.steps) {
    for (const value of [NaN, Infinity, 1.5, step.input.min - 1, step.input.max + 1]) {
      expect(() => step.run(value, false)).toThrow(RangeError);
    }
  }
});

it('executes exactly one review branch, including the boundary of four passes', () => {
  expect([3, 4, 5].map(n => review.run(n, false).frames.at(-1)?.output)).toEqual(['Hold', 'Review', 'Review']);
  expect([3, 4, 5].map(n => review.run(n, true).frames.at(-1)?.output)).toEqual(['Hold', 'Hold', 'Review']);
  expect(review.run(4, false).frames.map(frame => frame.line)).toEqual([2, 3, 4, 5, 6]);
  expect(review.run(3, false).frames.map(frame => frame.line)).toEqual([2, 3, 4, 5, 8]);
});

it('prints cases in order and records the final false condition', () => {
  const trace = cases.run(3, false);
  expect(trace.frames.filter(f => f.line === 5).map(f => f.vars.number)).toEqual([1, 2, 3, 4]);
  expect(trace.frames.filter(f => f.line === 6).map(f => f.output)).toEqual([
    'Case 1', 'Case 1\nCase 2', 'Case 1\nCase 2\nCase 3',
  ]);
  expect(cases.run(3, true).frames.at(-1)?.output).toBe('Case 1\nCase 3');
  expect(cases.run(5, false).frames.at(-1)?.vars.number).toBe(6);
});

it('returns the number of batches to the caller and removes the local parameter', () => {
  const trace = batches.run(7, false);
  expect(trace.frames.map(f => f.line)).toEqual([2, 3, 8, 9, 4, 5]);
  expect(trace.frames[3]?.vars).toEqual({ tests: 7, count: 7 });
  expect(trace.frames[4]?.vars).toEqual({ tests: 7, batches: 3 });
  expect([1, 6, 7, 12].map(n => batches.run(n, false).frames.at(-1)?.output)).toEqual(['1', '2', '3', '4']);
  expect(batches.run(7, true).frames.at(-1)?.output).toBe('2');
});

it('increments only the object receiving the call', () => {
  const trace = runs.run(3, false);
  expect(trace.frames.find(f => f.line === 16)?.vars).toEqual({ 'checkout.failed': 3, 'search.failed': 1 });
  expect(trace.frames.at(-1)?.output).toBe('Checkout 3\nSearch 1');
  expect(runs.run(3, true).frames.at(-1)?.output).toBe('Checkout 4\nSearch 0');
  expect(runs.run(0, false).frames.at(-1)?.output).toBe('Checkout 0\nSearch 1');
});
