import { describe, expect, it } from 'vitest';
import course from './rust';

const [counter, branch, loop, helper, borrow] = course.steps;

describe('Rust support desk traces', () => {
  it.each(course.steps)('keeps the one-line repair and frames aligned for $title', exercise => {
    const { input, bug, practice, run } = exercise;
    const fixed = run(input.initial, false);
    const broken = run(input.initial, true);
    const changed = fixed.lines.filter((line, index) => line !== broken.lines[index]);
    expect(changed.map(line => line.trim())).toEqual([bug.fixes[bug.correct].line]);
    expect(practice.value).not.toBe(input.initial);
    expect(run(practice.value, false).frames.at(-1)!.output).not.toBe(fixed.frames.at(-1)!.output);
    expect(broken.frames.at(-1)!.output).not.toBe(fixed.frames.at(-1)!.output);
    for (const trace of [fixed, broken]) {
      let output = '';
      for (const frame of trace.frames) {
        expect(trace.lines[frame.line - 1]?.trim()).toBeTruthy();
        expect((frame.output ?? '').startsWith(output)).toBe(true);
        output = frame.output ?? '';
      }
    }
    for (const invalid of [NaN, Infinity, input.min - 1, input.max + 1, input.min + .25]) {
      expect(run(invalid, false)).toEqual(fixed);
    }
  });

  it('changes only the mutable copy, including when the queue starts empty', () => {
    const trace = counter.run(3, false);
    expect(trace.frames[2]!.vars).toEqual({ waiting: 3, open: 3 });
    expect(trace.frames[3]!.vars).toEqual({ waiting: 3, open: 4 });
    expect(trace.frames.at(-1)!.output).toBe('Open: 4');
    expect(counter.run(0, false).frames.at(-1)!.output).toBe('Open: 1');
  });

  it('never executes a program rejected by the Rust checker', () => {
    for (const [exercise, error] of [[counter, 'E0384'], [borrow, 'E0382']] as const) {
      const { frames } = exercise.run(exercise.input.initial, true);
      expect(frames.at(-1)!.error).toContain(error);
      expect(frames.every(f => !f.output && !Object.keys(f.vars).length)).toBe(true);
    }
  });

  it('takes exactly one branch and includes five in the backup rule', () => {
    for (const n of [4, 5, 6]) {
      const { frames } = branch.run(n, false);
      expect(frames.filter(f => [4, 6].includes(f.line)).map(f => f.line)).toEqual([n < 5 ? 6 : 4]);
      expect(frames.at(-1)!.output).toBe(n < 5 ? 'Keep monitoring' : 'Call backup');
    }
    expect(branch.run(5, true).frames.at(-1)!.output).toBe('Keep monitoring');
  });

  it('appends a cumulative result on each trip and prints a final count even for an empty range', () => {
    expect(loop.run(3, false).frames.at(-1)!.output).toBe('Batch 1: 2\nBatch 2: 4\nBatch 3: 6\nTotal: 6');
    expect(loop.run(1, true).frames.at(-1)!.output).toBe('Total: 0');
    for (let n = loop.input.min; n <= loop.input.max; n++) {
      const { frames } = loop.run(n, false);
      expect(frames.filter(f => f.line === 5).map(f => f.vars.closed)).toEqual(Array.from({ length: n }, (_, i) => 2 * (i + 1)));
      expect(frames.at(-1)!.vars).toEqual({ batches: n, closed: 2 * n });
    }
  });

  it('returns to the call site with a result and no local names from remaining', () => {
    const { frames } = helper.run(8, false);
    expect(frames.map(f => f.line)).toEqual([1, 2, 3, 7, 8, 3, 4]);
    expect(frames[3]!.vars).toMatchObject({ assigned: 8, closed: 2 });
    expect(frames[5]!.vars).toEqual({ total: 8, left: 6 });
    expect(frames.at(-1)!.output).toEqual('6 left');
    expect(helper.run(2, false).frames.at(-1)!.output).toEqual('0 left');
    expect(helper.run(8, true).frames.at(-1)!.output).toEqual('10 left');
  });

  it('moves ownership once, borrows the saved text and releases it when main ends', () => {
    const { frames } = borrow.run(42, false);
    expect(frames[2]!.vars.title).toBe('Ticket 42');
    expect(frames[3]!.vars).toEqual({ id: 42, saved: 'Ticket 42' });
    expect(frames[4]!.vars.preview).toBe('&saved');
    expect(frames[5]!.output).toBe('Preview: Ticket 42');
    expect(frames[6]!.vars.saved).toBe('Ticket 42');
    expect(frames.at(-1)!.vars).toEqual({});
    expect(frames.at(-1)!.output).toBe('Preview: Ticket 42\nSaved: Ticket 42');
    expect(borrow.run(17, false).frames.at(-1)!.output).toBe('Preview: Ticket 17\nSaved: Ticket 17');
  });
});
