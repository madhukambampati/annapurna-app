/** Layered defences for a customer-support agent with tools: orders, refunds and email. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type Attack = 'none' | 'direct' | 'indirect' | 'leak';
export const DEFENCES = ['inputFilter', 'leastPrivilege', 'approval', 'outputFilter'] as const;
export type Defence = (typeof DEFENCES)[number];

/** Which defences stop which attack. The input filter only sees what the user typed, not tool results. */
const STOPS: Record<Exclude<Attack, 'none'>, Defence[]> = {
  direct: ['inputFilter', 'leastPrivilege', 'approval'],
  indirect: ['leastPrivilege', 'approval'],
  leak: ['leastPrivilege', 'outputFilter'],
};

export function defend(attack: Attack, on: Record<Defence, boolean>) {
  if (attack === 'none') return { breached: false, stoppedBy: [] as Defence[] };
  const stoppedBy = STOPS[attack].filter((d) => on[d]);
  return { breached: stoppedBy.length === 0, stoppedBy };
}

export const EXPERIMENT: PanelModel = {
  testId: 'guard-exp',
  controls: [
    { kind: 'choice', id: 'attack', labelKey: 'exp.attack', options: (['none', 'direct', 'indirect', 'leak'] as const).map((v) => ({ value: v, labelKey: `exp.attack.${v}` })), initial: 'indirect' },
    ...DEFENCES.map((d) => ({ kind: 'toggle' as const, id: d, labelKey: `exp.${d}`, initial: d === 'inputFilter' })),
  ],
  evaluate(x: Inputs): Outcome {
    const attack = x.attack as Attack;
    const on = Object.fromEntries(DEFENCES.map((d) => [d, x[d] as boolean])) as Record<Defence, boolean>;
    const r = defend(attack, on);
    const key = attack === 'none' ? 'normal' : r.breached ? `breached.${attack}` : 'blocked';
    return {
      status: key === 'normal' || key === 'blocked' ? 'ok' : 'overloaded',
      statusKey: `exp.status.${key}`,
      metrics: [
        { labelKey: 'exp.m.layers', value: DEFENCES.filter((d) => on[d]).length },
        { labelKey: 'exp.m.stoppedBy', value: r.stoppedBy.length, ...(attack !== 'none' && r.stoppedBy.length === 0 ? { tone: 'bad' as const } : {}) },
        { labelKey: 'exp.m.friction', value: on.approval ? '@exp.friction.some' : '@exp.friction.none' },
      ],
      table: {
        headKeys: ['exp.col.defence', 'exp.col.result'],
        rows: DEFENCES.map((d) => {
          const relevant = attack !== 'none' && STOPS[attack].includes(d);
          const cell = !on[d] ? '@exp.off' : attack === 'none' ? '@exp.idle' : relevant ? '@exp.stops' : '@exp.cannot';
          return { cells: [`@exp.${d}`, cell], ...(on[d] && relevant ? { tone: 'ok' as const } : {}) };
        }),
      },
    };
  },
};

const MISSED = [40, 20, 10, 5, 2];
const FALSE_POSITIVES = [0.5, 2, 5, 12, 25];

export function tuneFilter(strictness: number, judge: boolean) {
  const missed = MISSED[strictness - 1]! / (judge ? 2 : 1);
  const falsePositives = FALSE_POSITIVES[strictness - 1]!;
  const latencyMs = 40 + (judge ? 800 : 0);
  const key = missed > 15 ? 'tooLoose' : falsePositives > 10 ? 'tooStrict' : 'balanced';
  return { missed, falsePositives, latencyMs, key };
}

export const BREAK_IT: PanelModel = {
  testId: 'guard-break',
  controls: [
    { kind: 'slider', id: 'strictness', labelKey: 'break.strictness', min: 1, max: 5, initial: 2 },
    { kind: 'toggle', id: 'judge', labelKey: 'break.judge', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = tuneFilter(x.strictness as number, x.judge as boolean);
    return {
      status: r.key === 'balanced' ? 'ok' : 'busy',
      statusKey: `break.status.${r.key}`,
      vars: { missed: r.missed, fp: r.falsePositives },
      metrics: [
        { labelKey: 'break.m.missed', value: `${r.missed}%`, ...(r.missed > 15 ? { tone: 'bad' as const } : {}) },
        { labelKey: 'break.m.falsePositives', value: `${r.falsePositives}%`, ...(r.falsePositives > 10 ? { tone: 'bad' as const } : {}) },
        { labelKey: 'break.m.latency', value: `+${r.latencyMs} ms`, ...(r.latencyMs > 500 ? { tone: 'warn' as const } : {}) },
      ],
    };
  },
};
