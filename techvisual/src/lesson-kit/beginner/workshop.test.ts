import { describe, expect, it } from 'vitest';
import { LESSONS } from '../../lessons/registry';
import { ACTIVITIES, CODE_GUIDES } from './activities';
import { PILOT_LESSONS } from './pilots';
import { tracePython } from './pythonTrace';
import type { WorkshopState } from './types';

describe('the ten authored workshops', () => {
  it('are attached to published lessons and each has independent predictions and checks', () => {
    expect(PILOT_LESSONS).toHaveLength(10);
    expect([...Object.keys(ACTIVITIES), ...Object.keys(CODE_GUIDES)].sort()).toEqual([...PILOT_LESSONS].sort());
    for (const id of PILOT_LESSONS) {
      expect(LESSONS.some((lesson) => lesson.id === id), id).toBe(true);
      const guide = (ACTIVITIES[id] ?? CODE_GUIDES[id])!;
      expect(guide.predict.question, id).not.toBe(guide.validate.question);
      for (const q of [guide.predict, guide.validate]) {
        expect(q.options[q.correct], id).toBeTruthy();
        const hints = q.options.flatMap((_, i) => i === q.correct ? [] : [q.hints?.[i]]);
        expect(hints.every(Boolean), id).toBe(true);
        expect(new Set(hints).size, id).toBe(hints.length);
      }
    }
  });

  it('tries receipt 104 again only after applying the number rule and retrying', () => {
    const sql = ACTIVITIES['sql-tables-joins']!;
    const broken = sql.frame({ input: 1, position: 1, fixed: false, fault: true });
    const clean = sql.frame({ input: 1, position: 0, fixed: true, fault: false });
    const retried = sql.frame({ input: 1, position: 1, fixed: true, fault: false });
    expect(broken.parts.find(p => p.id === 'orders')?.tokens).toContain('#104 · customer 9');
    expect(clean.result).toBe('Customer number rule on');
    expect(clean.caption).toContain(sql.retryLabel);
    expect(retried.result).toBe('Receipt #104 rejected');
    expect(retried.parts.find(p => p.id === 'orders')?.tokens).toEqual(clean.parts.find(p => p.id === 'orders')?.tokens);
    expect(retried.parts.find(p => p.id === 'join')?.tokens).toContain('Chen · no receipt');
  });

  it.each(Object.entries(ACTIVITIES))('%s renders different experiment, failure, and recovery evidence', (id, activity) => {
    const end: WorkshopState = { input: 0, position: activity.positions - 1, fault: false, fixed: false };
    const normal = activity.frame(end);
    const changed = activity.frame({ ...end, input: 1 });
    const fault = activity.frame({ ...end, fault: true });
    const repair = activity.frame({ ...end, fixed: true });
    expect(changed, id).not.toEqual(normal);
    expect(fault.result, id).not.toBe(repair.result);
    expect(activity.frame(end), id).toEqual(normal);
    for (let i = 0; i < activity.positions; i++) {
      const frame = activity.frame({ ...end, position: i });
      expect(frame.caption, id).toBeTruthy();
      if (frame.packet) expect(frame.parts[frame.packet.at], id).toBeDefined();
    }
  });
});

describe('bounded Python workspace', () => {
  it('uses actual assignment, addition, looping and output values', () => {
    const code = CODE_GUIDES['control-flow-functions']!;
    const trace = tracePython(code.starter);
    expect(trace.error).toBeUndefined();
    expect(trace.frames.map((frame) => frame.line)).toEqual([1, 2, 3, 2, 3, 2, 3, 4]);
    expect(trace.frames.at(-1)?.memory).toEqual([['total', 6], ['trip', 2]]);
    expect(trace.output).toEqual(['6']);
    expect(tracePython(code.starter.replace('range(3)', 'range(4)')).output).toEqual(['8']);
    expect(tracePython(code.broken).error?.line).toBe(2);
  });

  it('shows type errors and rejects unsupported code without executing it', () => {
    const code = CODE_GUIDES['variables-types-memory']!;
    expect(tracePython(code.broken).error?.message).toContain('cannot add text and a number');
    expect(tracePython(code.starter).output).toEqual(['3']);
    for (const source of ['print(missing)', 'import os', 'print(fetch("x"))', 'for i in range(1000):\n    print(i)', 'x = 999999 + 2']) {
      expect(tracePython(source).error, source).toBeDefined();
    }
    expect(tracePython('for i in range(0):\n    print(i)\nprint("done")').output).toEqual(['done']);
    expect(tracePython('text = "a" + "b"\nprint(text)').output).toEqual(['ab']);
  });
});
