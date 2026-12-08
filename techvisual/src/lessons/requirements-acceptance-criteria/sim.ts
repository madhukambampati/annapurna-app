/** How clear acceptance criteria and examples reduce late defects, and why a question is cheaper the earlier it is asked. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** How many defects reach testing, given how well the story was written. */
export function storyClarity(criteria: string, examples: boolean) {
  const base = criteria === 'none' ? 8 : criteria === 'happy' ? 4 : 1;
  const lateDefects = examples ? Math.max(0, base - 1) : base;
  const reworkHours = lateDefects * 3;
  const key = lateDefects <= 1 ? 'clear' : lateDefects <= 4 ? 'gaps' : 'vague';
  return { lateDefects, reworkHours, key };
}

/** Relative cost of fixing a misunderstood requirement, by when it is found. */
export function costOfChange(stage: string) {
  const hours = stage === 'refinement' ? 1 : stage === 'development' ? 5 : stage === 'testing' ? 10 : 50;
  const key = hours <= 1 ? 'cheap' : hours <= 10 ? 'costly' : 'expensive';
  return { hours, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'req-exp',
  controls: [
    { kind: 'choice', id: 'criteria', labelKey: 'exp.criteria', options: [{ value: 'none', labelKey: 'exp.criteria.none' }, { value: 'happy', labelKey: 'exp.criteria.happy' }, { value: 'edge', labelKey: 'exp.criteria.edge' }], initial: 'none' },
    { kind: 'toggle', id: 'examples', labelKey: 'exp.examples', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = storyClarity(x.criteria as string, x.examples as boolean);
    const level = ({'clear': 'ok', 'gaps': 'busy', 'vague': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.defects', value: r.lateDefects, tone: TONE[level] },
        { labelKey: 'exp.m.rework', value: r.reworkHours },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'req-break',
  controls: [
    { kind: 'choice', id: 'stage', labelKey: 'break.stage', options: [{ value: 'refinement', labelKey: 'break.stage.refinement' }, { value: 'development', labelKey: 'break.stage.development' }, { value: 'testing', labelKey: 'break.stage.testing' }, { value: 'production', labelKey: 'break.stage.production' }], initial: 'refinement' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = costOfChange(x.stage as string);
    const level = ({'cheap': 'ok', 'costly': 'busy', 'expensive': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.hours', value: r.hours, tone: TONE[level] },
      ],
    };
  },
};
