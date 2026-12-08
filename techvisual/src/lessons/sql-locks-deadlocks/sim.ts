/** Row locks queue writers; opposite lock orders deadlock. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

/** N transactions update the same row at once; each holds the lock for `holdMs`. They run one after another. */
export function contention(holdMs: number, concurrent: number) {
  const maxWait = (concurrent - 1) * holdMs;
  const avgWait = Math.round(((concurrent - 1) / 2) * holdMs);
  const perSecond = Math.floor(1000 / holdMs);
  return { avgWait, maxWait, perSecond, key: maxWait < 200 ? 'fine' : maxWait < 2000 ? 'queueing' : 'pileUp' };
}

export const EXPERIMENT: PanelModel = {
  testId: 'lock-exp',
  controls: [
    { kind: 'slider', id: 'hold', labelKey: 'exp.hold', min: 5, max: 1000, step: 5, initial: 50, unitKey: 'exp.ms' },
    { kind: 'slider', id: 'n', labelKey: 'exp.n', min: 1, max: 50, step: 1, initial: 10 },
  ],
  evaluate(x: Inputs): Outcome {
    const r = contention(x.hold as number, x.n as number);
    return {
      status: r.key === 'fine' ? 'ok' : r.key === 'queueing' ? 'busy' : 'overloaded',
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.avg', value: r.avgWait },
        { labelKey: 'exp.m.max', value: r.maxWait, tone: r.key === 'fine' ? 'ok' : r.key === 'queueing' ? 'warn' : 'bad' },
        { labelKey: 'exp.m.rate', value: r.perSecond },
      ],
    };
  },
};

export type Order = 'same' | 'opposite';

/**
 * T1 transfers A→B (locks A, then B). T2 transfers B→A: with 'opposite' it locks B then A; with 'same' it also locks A first.
 * PostgreSQL checks for deadlocks after deadlock_timeout (1 s) and aborts one transaction with 40P01.
 */
export function transfers(order: Order, retry: boolean) {
  if (order === 'same') return { deadlock: false, completed: 2, failed: 0, waitedMs: 20, key: 'ordered' };
  return retry ? { deadlock: true, completed: 2, failed: 0, waitedMs: 1000, key: 'retried' } : { deadlock: true, completed: 1, failed: 1, waitedMs: 1000, key: 'deadlock' };
}

export const BREAK_IT: PanelModel = {
  testId: 'lock-break',
  controls: [
    { kind: 'choice', id: 'order', labelKey: 'break.order', options: [{ value: 'opposite', labelKey: 'break.order.opposite' }, { value: 'same', labelKey: 'break.order.same' }], initial: 'opposite' },
    { kind: 'toggle', id: 'retry', labelKey: 'break.retry', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = transfers(x.order as Order, x.retry as boolean);
    return {
      status: r.failed ? 'overloaded' : r.deadlock ? 'busy' : 'ok',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.deadlock', value: r.deadlock ? '@break.yes' : '@break.no', tone: r.deadlock ? 'warn' : 'ok' },
        { labelKey: 'break.m.completed', value: `${r.completed} / 2`, tone: r.failed ? 'bad' : 'ok' },
        { labelKey: 'break.m.wait', value: r.waitedMs },
      ],
    };
  },
};
