/** Copy-pasted environments versus one module, and what an unpinned module source does to a plan. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** Three environments with 120 lines of networking each. A fix must be applied everywhere. */
export function reuse(style: string, envs: number) {
  const lines = style === 'copy' ? envs * 120 : 120 + envs * 12;
  const placesToFix = style === 'copy' ? envs : 1;
  const driftRisk = style === 'copy' && envs > 2;
  const key = style === 'copy' ? (envs > 2 ? 'duplicated' : 'manageable') : 'reusable';
  return { lines, placesToFix, driftRisk, key };
}

/** A shared module publishes v2.0.0 with a breaking change. Unpinned sources pick it up on the next init. */
export function pinning(source: string) {
  const unexpected = source === 'branch' ? 14 : 0;
  const key = source === 'branch' ? 'surprise' : source === 'range' ? 'controlled' : 'locked';
  return { unexpected, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'tfmod-exp',
  controls: [
    { kind: 'choice', id: 'style', labelKey: 'exp.style', options: [{ value: 'copy', labelKey: 'exp.style.copy' }, { value: 'module', labelKey: 'exp.style.module' }], initial: 'copy' },
    { kind: 'slider', id: 'envs', labelKey: 'exp.envs', min: 1, max: 8, step: 1, initial: 3 },
  ],
  evaluate(x: Inputs): Outcome {
    const r = reuse(x.style as string, x.envs as number);
    const level = ({'reusable': 'ok', 'manageable': 'busy', 'duplicated': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.lines', value: r.lines },
        { labelKey: 'exp.m.fix', value: r.placesToFix, tone: TONE[level] },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'tfpin-break',
  controls: [
    { kind: 'choice', id: 'source', labelKey: 'break.source', options: [{ value: 'branch', labelKey: 'break.source.branch' }, { value: 'range', labelKey: 'break.source.range' }, { value: 'exact', labelKey: 'break.source.exact' }], initial: 'branch' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = pinning(x.source as string);
    const level = ({'surprise': 'overloaded', 'controlled': 'ok', 'locked': 'ok'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.changes', value: r.unexpected, tone: TONE[level] },
      ],
    };
  },
};
