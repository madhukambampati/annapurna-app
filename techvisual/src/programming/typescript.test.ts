import { describe, expect, it } from 'vitest';
import course from './typescript';

const [inference, refund, room, deliveries, estimate] = course.steps;

describe('TypeScript examples', () => {
  it.each(course.steps)('$title keeps the code, prediction and final output aligned', step => {
    const { input, practice, prediction, bug, run } = step;
    const expected = prediction.choices[prediction.correct];
    expect(run(input.initial, false).frames.at(-1)?.output?.split('\n').at(-1)).toBe(expected);
    expect(practice.value).not.toBe(input.initial);
    expect(practice.value).toBeGreaterThanOrEqual(input.min);
    expect(practice.value).toBeLessThanOrEqual(input.max);
    for (let value = input.min; value <= input.max; value++) {
      const good = run(value, false);
      const bad = run(value, true);
      expect(good.lines.map(s => s.trim())).toContain(bug.fixes[bug.correct].line);
      const changed = good.lines.filter((line, i) => line !== bad.lines[i]);
      expect(changed.map(s => s.trim())).toEqual([bug.fixes[bug.correct].line]);
      for (const trace of [good, bad]) {
        for (const frame of trace.frames) {
          expect(trace.lines[frame.line - 1]?.trim()).toBeTruthy();
        }
      }
      expect(good.frames.some(frame => frame.error)).toBe(false);
      expect(good.frames.at(-1)?.output).toBeTruthy();
    }
  });

  it.each(course.steps)('$title prevents damaged inputs from reaching the source', step => {
    const start = step.run(step.input.initial, false);
    for (const value of [Number.NaN, Infinity, step.input.max + 1, step.input.min - 1, 1.5]) {
      expect(step.run(value, false)).toEqual(start);
    }
  });

  it('stops at the checked line without running when the compiler would report an error', () => {
    for (const [step, line, code] of [[inference, 2, 'TS2322'], [room, 3, 'TS2339'], [estimate, 8, 'TS2339']] as const) {
      const { frames } = step.run(step.input.initial, true);
      expect(frames).toHaveLength(1);
      expect(frames[0]!.line).toBe(line);
      expect(frames[0]!.error).toContain(code);
      expect(frames[0]!.output).toBeUndefined();
      expect(frames[0]!.vars).toEqual({});
    }
  });

  it('keeps the inferred counter numeric and checks the object boundary', () => {
    expect(inference.run(9, false).frames.map(f => f.vars.waiting)).toEqual([9, 10, 10]);
    expect(room.run(5, false).frames.at(-1)?.output).toBe('false');
    expect(room.run(6, false).frames.at(-1)?.output).toBe('true');
  });

  it('returns from the function to the caller and shows a calculation bug that passes the type check', () => {
    const { frames } = refund.run(50, false);
    expect(frames[0]?.vars).toEqual({ paid: 50, refund: 50 });
    expect(frames.at(-1)?.vars).toEqual({ balance: 0 });
    expect(refund.run(10, true).frames.at(-1)?.output).toBe('60');
  });

  it('uses the same singular and plural delivery counts in predictions, sliders and both traces', () => {
    expect(deliveries.prediction.question).toContain('1 box.');
    for (const value of [0, 1, 4]) {
      for (const broken of [false, true]) {
        const visits = deliveries.run(value, broken).frames.filter(frame => frame.line === 3);
        expect(visits[1]?.note).toContain(value === 1 ? '1 box.' : value + ' boxes.');
        expect(visits[2]?.note).toContain('1 box.');
      }
    }
  });

  it('visits even a zero delivery, preserves earlier output, then removes the loop variable', () => {
    const { frames } = deliveries.run(0, false);
    expect(frames.filter(f => f.line === 3).map(f => f.vars.boxes)).toEqual([2, 0, 1]);
    expect(frames.filter(f => f.line === 5).map(f => f.output)).toEqual(['2', '2\n2', '2\n2\n3']);
    expect(frames.at(-1)?.vars).toEqual({ deliveries: '[2, 0, 1]', total: 3 });
    expect(deliveries.run(4, true).frames.at(-1)?.output).toBe('2\n4\n1');
  });

  it('chooses the correct branch of the union without mutating the stored message', () => {
    const numeric = estimate.run(3, false).frames;
    expect(numeric.map(f => f.line)).toEqual([1, 2, 5, 6]);
    expect(numeric.at(-1)?.output).toBe('4');
    const pending = estimate.run(0, false).frames;
    expect(pending.map(f => f.line)).toEqual([1, 2, 3, 5, 8]);
    expect(pending.at(-1)?.vars).toEqual({ days: 'pending' });
    expect(pending.at(-1)?.output).toBe('PENDING');
  });
});
