/** Race conditions on a shared counter, and when threads or processes speed work up. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

/** Each thread runs counter += 1 `perThread` times. Without a lock a fixed share of updates is lost (real losses vary run to run). */
export function counter(threads: number, perThread: number, lock: boolean) {
  const expected = threads * perThread;
  const lost = lock || threads === 1 ? 0 : Math.floor(expected * 0.3 * ((threads - 1) / threads));
  const ms = Math.round((expected / 100_000) * (lock && threads > 1 ? 4 : 1));
  return { expected, actual: expected - lost, lost, ms, key: lost > 0 ? 'race' : lock && threads > 1 ? 'locked' : 'single' };
}

export const EXPERIMENT: PanelModel = {
  testId: 'thread-exp',
  controls: [
    { kind: 'slider', id: 'threads', labelKey: 'exp.threads', min: 1, max: 8, step: 1, initial: 4 },
    { kind: 'slider', id: 'per', labelKey: 'exp.per', min: 1000, max: 100000, step: 1000, initial: 100000 },
    { kind: 'toggle', id: 'lock', labelKey: 'exp.lock', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = counter(x.threads as number, x.per as number, x.lock as boolean);
    return {
      status: r.lost > 0 ? 'overloaded' : 'ok',
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.expected', value: r.expected },
        { labelKey: 'exp.m.actual', value: r.actual, tone: r.lost > 0 ? 'bad' : 'ok' },
        { labelKey: 'exp.m.lost', value: r.lost, tone: r.lost > 0 ? 'bad' : 'ok' },
        { labelKey: 'exp.m.time', value: r.ms },
      ],
    };
  },
};

export type Work = 'io' | 'cpu';
export type Executor = 'threads' | 'processes';
export const TASKS = 8;
export const CORES = 4;

/** 8 tasks of 1 s each in CPython: threads overlap I/O waits, but the GIL lets only one thread run Python code at a time. */
export function pool(work: Work, executor: Executor, workers: number) {
  const speedup = work === 'io' ? Math.min(workers, TASKS) : executor === 'threads' ? 1 : Math.min(workers, CORES);
  const seconds = Math.round((TASKS / speedup) * 10) / 10;
  let key: string;
  if (workers === 1) key = 'single';
  else if (work === 'io') key = 'ioOverlap';
  else if (executor === 'threads') key = 'gil';
  else key = workers > CORES ? 'coreLimit' : 'parallel';
  return { speedup, seconds, key };
}

export const BREAK_IT: PanelModel = {
  testId: 'thread-break',
  controls: [
    { kind: 'choice', id: 'work', labelKey: 'break.work', options: [{ value: 'cpu', labelKey: 'break.work.cpu' }, { value: 'io', labelKey: 'break.work.io' }], initial: 'cpu' },
    { kind: 'choice', id: 'executor', labelKey: 'break.executor', options: [{ value: 'threads', labelKey: 'break.executor.threads' }, { value: 'processes', labelKey: 'break.executor.processes' }], initial: 'threads' },
    { kind: 'slider', id: 'workers', labelKey: 'break.workers', min: 1, max: 8, step: 1, initial: 4 },
  ],
  evaluate(x: Inputs): Outcome {
    const r = pool(x.work as Work, x.executor as Executor, x.workers as number);
    return {
      status: r.key === 'gil' ? 'overloaded' : r.key === 'coreLimit' ? 'busy' : 'ok',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.seconds', value: r.seconds, tone: r.key === 'gil' ? 'bad' : 'ok' },
        { labelKey: 'break.m.speedup', value: `${r.speedup}×` },
      ],
    };
  },
};
