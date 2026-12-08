/** What actually runs in production when you rebuild per environment or deploy mutable tags. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** Builds per environment pull dependencies at different times; a fraction of rebuilds differ from what was tested. */
export function promotion(strategy: string, releases: number) {
  const mismatches = strategy === 'rebuild' ? Math.round(releases * 0.08) : 0;
  const key = mismatches === 0 ? 'identical' : mismatches < 3 ? 'occasional' : 'untested';
  return { mismatches, key };
}

/** Deploying by tag. A mutable tag such as :latest can point to a new image between staging and production. */
export function tagRef(ref: string) {
  const reproducible = ref !== 'latest';
  const rollbackable = ref !== 'latest';
  const key = ref === 'latest' ? 'moving' : ref === 'semver' ? 'versioned' : 'pinned';
  return { reproducible, rollbackable, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'artifact-exp',
  controls: [
    { kind: 'choice', id: 'strategy', labelKey: 'exp.strategy', options: [{ value: 'rebuild', labelKey: 'exp.strategy.rebuild' }, { value: 'promote', labelKey: 'exp.strategy.promote' }], initial: 'rebuild' },
    { kind: 'slider', id: 'releases', labelKey: 'exp.releases', min: 5, max: 100, step: 5, initial: 50 },
  ],
  evaluate(x: Inputs): Outcome {
    const r = promotion(x.strategy as string, x.releases as number);
    const level = ({'identical': 'ok', 'occasional': 'busy', 'untested': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.mismatch', value: r.mismatches, tone: TONE[level] },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'tag-break',
  controls: [
    { kind: 'choice', id: 'ref', labelKey: 'break.ref', options: [{ value: 'latest', labelKey: 'break.ref.latest' }, { value: 'semver', labelKey: 'break.ref.semver' }, { value: 'digest', labelKey: 'break.ref.digest' }], initial: 'latest' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = tagRef(x.ref as string);
    const level = ({'moving': 'overloaded', 'versioned': 'ok', 'pinned': 'ok'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.repro', value: r.reproducible ? '@break.yes' : '@break.no', tone: TONE[level] },
        { labelKey: 'break.m.rollback', value: r.rollbackable ? '@break.yes' : '@break.no' },
      ],
    };
  },
};
