/** A token bucket protecting an API, and the burst a fixed window allows at its boundary. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** Token bucket: `rate` tokens per second, capacity `burst`. A client sends `demand` requests per second for 10 s, after a quiet period that filled the bucket. */
export function bucket(rate: number, burst: number, demand: number) {
  const seconds = 10;
  const allowed = Math.min(demand * seconds, burst + rate * seconds);
  const rejected = demand * seconds - allowed;
  const backendPeak = Math.min(demand, burst + rate);
  const key = rejected === 0 ? 'allowed' : backendPeak > 300 ? 'backendOverloaded' : 'throttled';
  return { allowed, rejected, backendPeak, key };
}

/** A limit of `limit` per minute. A fixed window allows `limit` at the end of one minute and `limit` at the start of the next. */
export function windowBurst(algorithm: string, limit: number) {
  const burst = algorithm === 'fixed' ? limit * 2 : limit;
  const key = burst > 150 ? 'doubleBurst' : burst > 100 ? 'edgeBurst' : 'smooth';
  return { burst, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'ratelimit-exp',
  controls: [
    { kind: 'slider', id: 'rate', labelKey: 'exp.rate', min: 10, max: 200, step: 10, initial: 50, unitKey: 'exp.rate.unit' },
    { kind: 'slider', id: 'burst', labelKey: 'exp.burst', min: 0, max: 500, step: 50, initial: 100 },
    { kind: 'slider', id: 'demand', labelKey: 'exp.demand', min: 10, max: 400, step: 10, initial: 80, unitKey: 'exp.demand.unit' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = bucket(x.rate as number, x.burst as number, x.demand as number);
    const level = ({'allowed': 'ok', 'throttled': 'busy', 'backendOverloaded': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.allowed', value: r.allowed },
        { labelKey: 'exp.m.rejected', value: r.rejected, tone: TONE[level] },
        { labelKey: 'exp.m.peak', value: r.backendPeak },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'window-break',
  controls: [
    { kind: 'choice', id: 'algo', labelKey: 'break.algo', options: [{ value: 'fixed', labelKey: 'break.algo.fixed' }, { value: 'sliding', labelKey: 'break.algo.sliding' }, { value: 'bucket', labelKey: 'break.algo.bucket' }], initial: 'fixed' },
    { kind: 'slider', id: 'limit', labelKey: 'break.limit', min: 20, max: 200, step: 10, initial: 100, unitKey: 'break.limit.unit' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = windowBurst(x.algo as string, x.limit as number);
    const level = ({'smooth': 'ok', 'edgeBurst': 'busy', 'doubleBurst': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.burst', value: r.burst, tone: TONE[level] },
      ],
    };
  },
};
