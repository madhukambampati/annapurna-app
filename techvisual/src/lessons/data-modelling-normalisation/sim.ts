/** How duplicated data causes update anomalies, and how the shape of a model affects analytic queries. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** A customer changes their email; how many rows must change, and can they disagree? */
export function updateAnomaly(design: string) {
  const rowsToUpdate = design === 'flat' ? 120 : 1;
  const inconsistent = design === 'flat' ? 7 : 0;
  const key = inconsistent > 0 ? 'anomaly' : 'clean';
  return { rowsToUpdate, inconsistent, key };
}

/** Monthly revenue by product category over 50 million order lines. */
export function analyticsQuery(model: string) {
  const joins = model === 'oltp' ? 6 : model === 'star' ? 2 : 0;
  const seconds = model === 'oltp' ? 95 : model === 'star' ? 4 : 3;
  const key = seconds <= 10 ? 'fast' : 'slow';
  return { joins, seconds, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'model-exp',
  controls: [
    { kind: 'choice', id: 'design', labelKey: 'exp.design', options: [{ value: 'flat', labelKey: 'exp.design.flat' }, { value: 'normal', labelKey: 'exp.design.normal' }], initial: 'flat' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = updateAnomaly(x.design as string);
    const level = ({'clean': 'ok', 'anomaly': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.rows', value: r.rowsToUpdate, tone: TONE[level] },
        { labelKey: 'exp.m.bad', value: r.inconsistent },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'model-break',
  controls: [
    { kind: 'choice', id: 'model', labelKey: 'break.model', options: [{ value: 'oltp', labelKey: 'break.model.oltp' }, { value: 'star', labelKey: 'break.model.star' }, { value: 'wide', labelKey: 'break.model.wide' }], initial: 'oltp' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = analyticsQuery(x.model as string);
    const level = ({'fast': 'ok', 'slow': 'busy'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.joins', value: r.joins },
        { labelKey: 'break.m.secs', value: r.seconds, tone: TONE[level] },
      ],
    };
  },
};
