/** How where state lives decides how many components re-render, and what happens when two copies of data drift apart. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** A shop page with 50 product cards and a basket counter in the header. */
export function rerenders(stateAt: string, memo: boolean) {
  const count = stateAt === 'app' ? 52 : stateAt === 'header' ? 2 : 1;
  const rendered = memo && stateAt === 'app' ? 3 : count;
  const ms = Math.round(rendered * 0.8);
  const key = rendered <= 3 ? 'targeted' : 'wide';
  return { rendered, ms, key };
}

/** The basket count is kept in one place, or copied into two components. */
export function sourceOfTruth(copies: string) {
  const mismatch = copies === 'two';
  const key = mismatch ? 'drift' : 'consistent';
  return { header: mismatch ? 2 : 3, basket: 3, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'comp-exp',
  controls: [
    { kind: 'choice', id: 'stateAt', labelKey: 'exp.stateAt', options: [{ value: 'app', labelKey: 'exp.stateAt.app' }, { value: 'header', labelKey: 'exp.stateAt.header' }, { value: 'counter', labelKey: 'exp.stateAt.counter' }], initial: 'app' },
    { kind: 'toggle', id: 'memo', labelKey: 'exp.memo', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = rerenders(x.stateAt as string, x.memo as boolean);
    const level = ({'targeted': 'ok', 'wide': 'busy'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.rendered', value: r.rendered, tone: TONE[level] },
        { labelKey: 'exp.m.ms', value: r.ms },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'comp-break',
  controls: [
    { kind: 'choice', id: 'copies', labelKey: 'break.copies', options: [{ value: 'one', labelKey: 'break.copies.one' }, { value: 'two', labelKey: 'break.copies.two' }], initial: 'one' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = sourceOfTruth(x.copies as string);
    const level = ({'consistent': 'ok', 'drift': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.header', value: r.header },
        { labelKey: 'break.m.basket', value: r.basket },
      ],
    };
  },
};
