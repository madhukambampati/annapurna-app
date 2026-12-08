/** How latency percentiles and errors change as virtual users grow, and why averages hide slow requests. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** An API with capacity for about 200 requests per second. */
export function underLoad(users: number, cache: boolean) {
  const capacity = cache ? 400 : 200;
  const util = users / capacity;
  const p50 = Math.round(80 + 40 * util);
  const p95 = Math.round(util < 0.7 ? 150 + 100 * util : 220 + 1400 * (util - 0.7));
  const errors = util > 1 ? Math.round((util - 1) * 40) : 0;
  const key = p95 <= 300 && errors === 0 ? 'healthy' : errors === 0 ? 'slow' : 'failing';
  return { p50, p95, errors, key };
}

/** What a report shows depending on the statistic used. */
export function reportStat(stat: string) {
  const shown = stat === 'average' ? 210 : stat === 'p50' ? 180 : stat === 'p95' ? 900 : 2400;
  const key = stat === 'average' || stat === 'p50' ? 'hidden' : 'visible';
  return { shown, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'perf-exp',
  controls: [
    { kind: 'slider', id: 'users', labelKey: 'exp.users', min: 20, max: 300, step: 20, initial: 60, unitKey: 'exp.users.unit' },
    { kind: 'toggle', id: 'cache', labelKey: 'exp.cache', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = underLoad(x.users as number, x.cache as boolean);
    const level = ({'healthy': 'ok', 'slow': 'busy', 'failing': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.p95', value: r.p95, tone: TONE[level] },
        { labelKey: 'exp.m.p50', value: r.p50 },
        { labelKey: 'exp.m.err', value: r.errors },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'perf-break',
  controls: [
    { kind: 'choice', id: 'stat', labelKey: 'break.stat', options: [{ value: 'average', labelKey: 'break.stat.average' }, { value: 'p50', labelKey: 'break.stat.p50' }, { value: 'p95', labelKey: 'break.stat.p95' }, { value: 'p99', labelKey: 'break.stat.p99' }], initial: 'average' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = reportStat(x.stat as string);
    const level = ({'visible': 'ok', 'hidden': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.shown', value: r.shown, tone: TONE[level] },
      ],
    };
  },
};
