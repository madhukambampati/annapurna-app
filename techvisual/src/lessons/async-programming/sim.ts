/** Sequential vs concurrent waits on an event loop, and what blocking or a missing await does. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type Mode = 'sequential' | 'concurrent';

/** n HTTP calls of `latencyMs` each, awaited one by one or gathered with at most `limit` in flight. */
export function calls(n: number, latencyMs: number, mode: Mode, limit: number) {
  const inFlight = mode === 'sequential' ? Math.min(1, n) : Math.min(n, limit);
  const rounds = inFlight === 0 ? 0 : Math.ceil(n / inFlight);
  const totalMs = rounds * latencyMs;
  const speedup = totalMs === 0 ? 1 : Math.round(((n * latencyMs) / totalMs) * 10) / 10;
  return { totalMs, inFlight, speedup, key: totalMs < 1000 ? 'fast' : totalMs < 5000 ? 'slow' : 'tooSlow' };
}

export const EXPERIMENT: PanelModel = {
  testId: 'async-exp',
  controls: [
    { kind: 'slider', id: 'n', labelKey: 'exp.n', min: 1, max: 50, step: 1, initial: 10 },
    { kind: 'slider', id: 'latency', labelKey: 'exp.latency', min: 50, max: 1000, step: 50, initial: 200, unitKey: 'exp.ms' },
    { kind: 'choice', id: 'mode', labelKey: 'exp.mode', options: [{ value: 'sequential', labelKey: 'exp.mode.sequential' }, { value: 'concurrent', labelKey: 'exp.mode.concurrent' }], initial: 'sequential' },
    { kind: 'slider', id: 'limit', labelKey: 'exp.limit', min: 1, max: 50, step: 1, initial: 10 },
  ],
  evaluate(x: Inputs): Outcome {
    const r = calls(x.n as number, x.latency as number, x.mode as Mode, x.limit as number);
    return {
      status: r.key === 'fast' ? 'ok' : r.key === 'slow' ? 'busy' : 'overloaded',
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.total', value: r.totalMs, tone: r.key === 'fast' ? 'ok' : r.key === 'slow' ? 'warn' : 'bad' },
        { labelKey: 'exp.m.inFlight', value: r.inFlight },
        { labelKey: 'exp.m.waits', value: r.inFlight > 1 ? '@exp.waits.overlap' : '@exp.waits.serial' },
        { labelKey: 'exp.m.speedup', value: `${r.speedup}×` },
      ],
    };
  },
};

export type Wait = 'await' | 'blocking' | 'missingAwait';
export const WAIT_MS = 500;

/** `requests` arrive at once; each handler waits 500 ms for a database. */
export function handlers(requests: number, wait: Wait) {
  if (wait === 'missingAwait') return { lastDoneMs: 0, worstExtraWaitMs: 0, done: 0, key: 'neverRan' };
  if (wait === 'await') return { lastDoneMs: WAIT_MS, worstExtraWaitMs: 0, done: requests, key: 'overlap' };
  const last = requests * WAIT_MS;
  return { lastDoneMs: last, worstExtraWaitMs: last - WAIT_MS, done: requests, key: requests === 1 ? 'blockedAlone' : 'blocked' };
}

export const BREAK_IT: PanelModel = {
  testId: 'async-break',
  controls: [
    { kind: 'slider', id: 'requests', labelKey: 'break.requests', min: 1, max: 20, step: 1, initial: 10 },
    {
      kind: 'choice', id: 'wait', labelKey: 'break.wait',
      options: [{ value: 'await', labelKey: 'break.wait.await' }, { value: 'blocking', labelKey: 'break.wait.blocking' }, { value: 'missingAwait', labelKey: 'break.wait.missing' }],
      initial: 'blocking',
    },
  ],
  evaluate(x: Inputs): Outcome {
    const n = x.requests as number;
    const r = handlers(n, x.wait as Wait);
    return {
      status: r.key === 'overlap' || r.key === 'blockedAlone' ? 'ok' : 'overloaded',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.last', value: r.lastDoneMs },
        { labelKey: 'break.m.extra', value: r.worstExtraWaitMs, tone: r.worstExtraWaitMs > 0 ? 'bad' : 'ok' },
        { labelKey: 'break.m.done', value: `${r.done} / ${n}`, tone: r.done === n ? 'ok' : 'bad' },
      ],
    };
  },
};
