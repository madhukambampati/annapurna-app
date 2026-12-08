/** How model complexity and data leakage change training, validation and real-world accuracy. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** A model predicting which customers will cancel, by complexity (tree depth). */
export function fit(depth: number, rows: number) {
  const train = Math.min(99, Math.round(66 + depth * 3));
  const ideal = rows >= 5000 ? 8 : 4;
  const gap = Math.abs(depth - ideal);
  const validation = Math.max(55, Math.round(84 - gap * (depth > ideal ? 3 : 4)));
  const key = depth < ideal - 2 ? 'underfit' : train - validation > 10 ? 'overfit' : 'good';
  return { train, validation, key };
}

/** Accuracy reported in the notebook versus seen in production. */
export function leakage(feature: string) {
  const reported = feature === 'leaky' ? 99 : 84;
  const live = feature === 'leaky' ? 61 : 83;
  const key = reported - live > 10 ? 'leak' : 'honest';
  return { reported, live, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'ml-exp',
  controls: [
    { kind: 'slider', id: 'depth', labelKey: 'exp.depth', min: 1, max: 20, step: 1, initial: 8, unitKey: 'exp.depth.unit' },
    { kind: 'choice', id: 'rows', labelKey: 'exp.rows', options: [{ value: '2000', labelKey: 'exp.rows.2000' }, { value: '20000', labelKey: 'exp.rows.20000' }], initial: '20000' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = fit(x.depth as number, Number(x.rows));
    const level = ({'good': 'ok', 'underfit': 'busy', 'overfit': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.train', value: r.train },
        { labelKey: 'exp.m.val', value: r.validation, tone: TONE[level] },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'ml-break',
  controls: [
    { kind: 'choice', id: 'feature', labelKey: 'break.feature', options: [{ value: 'honest', labelKey: 'break.feature.honest' }, { value: 'leaky', labelKey: 'break.feature.leaky' }], initial: 'honest' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = leakage(x.feature as string);
    const level = ({'honest': 'ok', 'leak': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.rep', value: r.reported },
        { labelKey: 'break.m.live', value: r.live, tone: TONE[level] },
      ],
    };
  },
};
