/** Availability from redundant zones, and recovery time, data loss and cost for each disaster recovery strategy. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** Each zone is up 99.5% of the time; the service is up if at least one zone is up (independent failures). */
export function availability(zones: number) {
  const down = Math.pow(0.005, zones);
  const pct = Math.round((1 - down) * 1e6) / 1e4;
  const minutesDownPerYear = Math.round(down * 525600);
  const key = pct >= 99.99 ? 'meetsSlo' : pct >= 99.9 ? 'close' : 'missesSlo';
  return { pct, minutesDownPerYear, key };
}

const DR: Record<string, { rtoMin: number; rpoMin: number; cost: number }> = {
  backup: { rtoMin: 720, rpoMin: 1440, cost: 5 },
  pilot: { rtoMin: 60, rpoMin: 5, cost: 20 },
  warm: { rtoMin: 15, rpoMin: 1, cost: 50 },
  active: { rtoMin: 1, rpoMin: 0, cost: 100 },
};

/** Whole-region outage. Does the strategy meet the business targets? Cost is extra spend as a % of the primary region. */
export function drStrategy(strategy: string, rtoTargetMin: number) {
  const s = DR[strategy] ?? { rtoMin: 720, rpoMin: 1440, cost: 5 };
  const key = s.rtoMin <= rtoTargetMin && s.rpoMin <= 15 ? 'meets' : s.rtoMin <= rtoTargetMin * 4 ? 'misses' : 'farOff';
  return { ...s, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'ha-exp',
  controls: [
    { kind: 'slider', id: 'zones', labelKey: 'exp.zones', min: 1, max: 3, step: 1, initial: 1 },
  ],
  evaluate(x: Inputs): Outcome {
    const r = availability(x.zones as number);
    const level = ({'meetsSlo': 'ok', 'close': 'busy', 'missesSlo': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.pct', value: r.pct, tone: TONE[level] },
        { labelKey: 'exp.m.down', value: r.minutesDownPerYear },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'dr-break',
  controls: [
    { kind: 'choice', id: 'strategy', labelKey: 'break.strategy', options: [{ value: 'backup', labelKey: 'break.strategy.backup' }, { value: 'pilot', labelKey: 'break.strategy.pilot' }, { value: 'warm', labelKey: 'break.strategy.warm' }, { value: 'active', labelKey: 'break.strategy.active' }], initial: 'backup' },
    { kind: 'slider', id: 'rto', labelKey: 'break.rto', min: 5, max: 240, step: 5, initial: 60, unitKey: 'break.rto.unit' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = drStrategy(x.strategy as string, x.rto as number);
    const level = ({'meets': 'ok', 'misses': 'busy', 'farOff': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.rto', value: r.rtoMin, tone: TONE[level] },
        { labelKey: 'break.m.rpo', value: r.rpoMin },
        { labelKey: 'break.m.cost', value: r.cost },
      ],
    };
  },
};
