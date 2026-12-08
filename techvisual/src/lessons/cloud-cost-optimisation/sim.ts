/** Monthly compute cost for a fleet with different sizing, scaling and pricing choices, and the cost of forgotten resources. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** A web fleet needs 20 vCPUs at peak (8 hours a day) and 6 otherwise. Prices are illustrative: $30 per vCPU-month on demand. */
export function computeCost(utilisation: number, autoscale: boolean, pricing: string) {
  const peak = 20 / (utilisation / 100);
  const offPeak = 6 / (utilisation / 100);
  const avgVcpu = autoscale ? (peak * 8 + offPeak * 16) / 24 : peak;
  const discount = pricing === 'commit' ? 0.6 : pricing === 'mix' ? 0.5 : 1;
  const monthly = Math.round(avgVcpu * 30 * discount);
  const key = monthly > 1500 ? 'wasteful' : monthly > 400 ? 'improving' : 'efficient';
  return { vcpus: Math.round(avgVcpu), monthly, key };
}

/** Forgotten resources from old test environments, at illustrative monthly prices. */
export function idle(months: number, cleanup: boolean) {
  const perMonth = cleanup ? 0 : 3 * 70 + 10 * 8 + 2 * 35;
  const total = perMonth * months;
  const key = total === 0 ? 'clean' : total < 2000 ? 'leaking' : 'bleeding';
  return { perMonth, total, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'cost-exp',
  controls: [
    { kind: 'slider', id: 'util', labelKey: 'exp.util', min: 10, max: 80, step: 5, initial: 20, unitKey: 'exp.util.unit' },
    { kind: 'toggle', id: 'auto', labelKey: 'exp.auto', initial: false },
    { kind: 'choice', id: 'pricing', labelKey: 'exp.pricing', options: [{ value: 'ondemand', labelKey: 'exp.pricing.ondemand' }, { value: 'commit', labelKey: 'exp.pricing.commit' }, { value: 'mix', labelKey: 'exp.pricing.mix' }], initial: 'ondemand' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = computeCost(x.util as number, x.auto as boolean, x.pricing as string);
    const level = ({'efficient': 'ok', 'improving': 'busy', 'wasteful': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.vcpu', value: r.vcpus },
        { labelKey: 'exp.m.cost', value: r.monthly, tone: TONE[level] },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'idle-break',
  controls: [
    { kind: 'slider', id: 'months', labelKey: 'break.months', min: 0, max: 24, step: 1, initial: 12, unitKey: 'break.months.unit' },
    { kind: 'toggle', id: 'cleanup', labelKey: 'break.cleanup', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = idle(x.months as number, x.cleanup as boolean);
    const level = ({'clean': 'ok', 'leaking': 'busy', 'bleeding': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.month', value: r.perMonth },
        { labelKey: 'break.m.total', value: r.total, tone: TONE[level] },
      ],
    };
  },
};
