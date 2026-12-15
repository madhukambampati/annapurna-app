import type { Trace } from './pythonTrace';
import type { CodeGuide } from './types';

/** Check the run, so names, spacing and the order of addition can vary. */
export function meetsCodeGoal(guide: CodeGuide, stage: 'Practise' | 'Fix', trace: Trace): boolean {
  const loop = guide.task === 'deliveries';
  const goal = stage === 'Practise' ? Number(guide.target) : loop ? 6 : 3;
  if (trace.error || trace.output.length !== 1 || trace.output[0] !== String(goal)) return false;

  const print = trace.frames.at(-1);
  const counter = print?.operands?.[0];
  if (!counter || print.changed || print.operands?.length !== 1) return false;

  const updates = trace.frames.filter(f => f.changed === counter);
  const iterations = trace.frames.filter(f => f.iteration !== undefined);
  const count = loop ? goal / 2 : 1;
  if (updates.length !== count + 1 || iterations.length !== (loop ? count : 0)) return false;

  return updates.every((frame, i) => {
    const value = frame.memory.find(([name]) => name === counter)?.[1];
    if (value !== (loop ? i * 2 : goal - 1 + i)) return false;
    if (i === 0) return true;
    if (frame.operands?.length !== 2 || !frame.operands.includes(counter)) return false;
    if (!loop) return true;
    const trip = iterations[i - 1]!;
    return trip.iteration === i - 1 && trip.line === iterations[0]!.line &&
      frame.line === updates[1]!.line && frame.line > trip.line && frame.line < print.line;
  });
}
