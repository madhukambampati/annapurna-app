/** Lag growth when producers outpace consumers, and how a single hot partition hides behind a healthy average. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** Producers write `inRate` events/s for 30 minutes; consumers process `outRate`. */
export function lag(inRate: number, outRate: number) {
  const growth = Math.max(0, inRate - outRate);
  const offsets = growth * 1800;
  const delaySec = outRate > 0 ? Math.round(offsets / outRate) : 0;
  const key = growth === 0 ? 'caughtUp' : delaySec < 300 ? 'growing' : 'critical';
  return { offsets, delaySec, key };
}

/** 6 partitions; one is hot and gets `hotPct` percent of traffic. Lag on that partition versus the group average. */
export function hotPartition(hotPct: number, perPartitionAlerts: boolean) {
  const totalIn = 6000;
  const perConsumer = 1500;
  const hotIn = (totalIn * hotPct) / 100;
  const hotLag = Math.max(0, hotIn - perConsumer) * 600;
  const avgLag = Math.round(hotLag / 6);
  const visible = perPartitionAlerts ? hotLag : avgLag;
  const key = hotLag === 0 ? 'even' : perPartitionAlerts ? 'detected' : 'hidden';
  return { hotLag, avgLag, visible, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'klag-exp',
  controls: [
    { kind: 'slider', id: 'in', labelKey: 'exp.in', min: 1000, max: 20000, step: 1000, initial: 9000, unitKey: 'exp.in.unit' },
    { kind: 'slider', id: 'out', labelKey: 'exp.out', min: 1000, max: 20000, step: 1000, initial: 6000, unitKey: 'exp.out.unit' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = lag(x.in as number, x.out as number);
    const level = ({'caughtUp': 'ok', 'growing': 'busy', 'critical': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.lag', value: r.offsets },
        { labelKey: 'exp.m.delay', value: r.delaySec, tone: TONE[level] },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'khot-break',
  controls: [
    { kind: 'slider', id: 'hot', labelKey: 'break.hot', min: 17, max: 60, step: 1, initial: 45, unitKey: 'break.hot.unit' },
    { kind: 'toggle', id: 'perpart', labelKey: 'break.perpart', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = hotPartition(x.hot as number, x.perpart as boolean);
    const level = ({'even': 'ok', 'hidden': 'overloaded', 'detected': 'busy'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.hotlag', value: r.hotLag },
        { labelKey: 'break.m.seen', value: r.visible, tone: TONE[level] },
      ],
    };
  },
};
