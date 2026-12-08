/** Loops, conditions and how loop count grows. Numbers are illustrative (1 µs per loop body). */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

/** A loop over n items; with `nested`, a second loop over all n items runs inside it. */
export function loopCost(n: number, nested: boolean) {
  const iterations = nested ? n * n : n;
  const ms = Math.round(iterations / 1000);
  return { iterations, ms, key: iterations <= 10_000 ? 'quick' : iterations <= 1_000_000 ? 'slow' : 'tooSlow' };
}

export const EXPERIMENT: PanelModel = {
  testId: 'flow-exp',
  controls: [
    { kind: 'slider', id: 'n', labelKey: 'exp.n', min: 0, max: 5000, step: 100, initial: 1000 },
    { kind: 'toggle', id: 'nested', labelKey: 'exp.nested', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = loopCost(x.n as number, x.nested as boolean);
    return {
      status: r.key === 'quick' ? 'ok' : r.key === 'slow' ? 'busy' : 'overloaded',
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.iterations', value: r.iterations },
        { labelKey: 'exp.m.time', value: r.ms, tone: r.key === 'quick' ? 'ok' : r.key === 'slow' ? 'warn' : 'bad' },
      ],
    };
  },
};

export type Condition = 'lessThan' | 'notEqual';
export const GUARD = 1000;

/** i = 0; while (i < 10 | i != 10) { i += step }. A guard stops runaway loops after 1000 turns. */
export function whileLoop(step: number, condition: Condition, guard: boolean) {
  let i = 0;
  let turns = 0;
  const keepGoing = () => (condition === 'lessThan' ? i < 10 : i !== 10);
  while (keepGoing()) {
    i += step;
    turns += 1;
    if (turns >= GUARD) break;
  }
  const runaway = turns >= GUARD;
  const key = !runaway ? 'ends' : guard ? 'guarded' : 'hangs';
  return { turns: runaway && !guard ? null : turns, finalI: runaway && !guard ? null : i, key };
}

export const BREAK_IT: PanelModel = {
  testId: 'flow-break',
  controls: [
    { kind: 'choice', id: 'step', labelKey: 'break.step', options: [{ value: '1', labelKey: 'break.step.1' }, { value: '2', labelKey: 'break.step.2' }, { value: '3', labelKey: 'break.step.3' }], initial: '3' },
    { kind: 'choice', id: 'cond', labelKey: 'break.cond', options: [{ value: 'notEqual', labelKey: 'break.cond.notEqual' }, { value: 'lessThan', labelKey: 'break.cond.lessThan' }], initial: 'notEqual' },
    { kind: 'toggle', id: 'guard', labelKey: 'break.guard', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = whileLoop(Number(x.step), x.cond as Condition, x.guard as boolean);
    return {
      status: r.key === 'ends' ? 'ok' : r.key === 'guarded' ? 'busy' : 'overloaded',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.turns', value: r.turns ?? '@break.forever', tone: r.key === 'ends' ? 'ok' : 'bad' },
        { labelKey: 'break.m.final', value: r.finalI ?? '@break.never' },
      ],
    };
  },
};
