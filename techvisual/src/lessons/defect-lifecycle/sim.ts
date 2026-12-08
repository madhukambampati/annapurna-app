/** How bug report quality affects reproduction, and how severity and priority differ. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

/** Chance a developer reproduces the bug first time, and minutes spent before they can start fixing. */
export function report(steps: boolean, expected: boolean, env: boolean, evidence: boolean) {
  const chance = Math.min(100, 20 + (steps ? 25 : 0) + (expected ? 15 : 0) + (env ? 20 : 0) + (evidence ? 20 : 0));
  const minutes = 15 + (steps ? 0 : 60) + (expected ? 0 : 15) + (env ? 0 : 30) + (evidence ? 0 : 20);
  return { chance, minutes, key: chance >= 80 ? 'clear' : chance >= 50 ? 'questions' : 'bounced' };
}

export const EXPERIMENT: PanelModel = {
  testId: 'bug-exp',
  controls: [
    { kind: 'toggle', id: 'steps', labelKey: 'exp.steps', initial: true },
    { kind: 'toggle', id: 'expected', labelKey: 'exp.expected', initial: false },
    { kind: 'toggle', id: 'env', labelKey: 'exp.env', initial: false },
    { kind: 'toggle', id: 'evidence', labelKey: 'exp.evidence', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = report(x.steps as boolean, x.expected as boolean, x.env as boolean, x.evidence as boolean);
    return {
      status: r.key === 'clear' ? 'ok' : r.key === 'questions' ? 'busy' : 'overloaded',
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.chance', value: `${r.chance}%`, tone: r.key === 'clear' ? 'ok' : r.key === 'questions' ? 'warn' : 'bad' },
        { labelKey: 'exp.m.minutes', value: r.minutes },
      ],
    };
  },
};

export type Severity = 'blocker' | 'major' | 'minor' | 'trivial';
export type Reach = 'all' | 'some' | 'few';

const SEV: Record<Severity, number> = { blocker: 4, major: 3, minor: 2, trivial: 1 };
const REACH: Record<Reach, number> = { all: 2, some: 1, few: 0 };

/** Severity is the technical impact; priority is how soon to fix, which also depends on reach and workarounds. */
export function triage(severity: Severity, reach: Reach, workaround: boolean) {
  const score = SEV[severity] + REACH[reach] - (workaround ? 1 : 0);
  const priority = score >= 5 ? 'P1' : score === 4 ? 'P2' : score === 3 ? 'P3' : 'P4';
  return { score, priority };
}

export const BREAK_IT: PanelModel = {
  testId: 'bug-break',
  controls: [
    {
      kind: 'choice', id: 'severity', labelKey: 'break.severity',
      options: [{ value: 'blocker', labelKey: 'break.severity.blocker' }, { value: 'major', labelKey: 'break.severity.major' }, { value: 'minor', labelKey: 'break.severity.minor' }, { value: 'trivial', labelKey: 'break.severity.trivial' }],
      initial: 'blocker',
    },
    { kind: 'choice', id: 'reach', labelKey: 'break.reach', options: [{ value: 'all', labelKey: 'break.reach.all' }, { value: 'some', labelKey: 'break.reach.some' }, { value: 'few', labelKey: 'break.reach.few' }], initial: 'few' },
    { kind: 'toggle', id: 'workaround', labelKey: 'break.workaround', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const r = triage(x.severity as Severity, x.reach as Reach, x.workaround as boolean);
    return {
      status: r.priority === 'P1' ? 'overloaded' : r.priority === 'P2' ? 'busy' : 'ok',
      statusKey: `break.status.${r.priority}`,
      metrics: [
        { labelKey: 'break.m.severity', value: `@break.severity.${x.severity as string}` },
        { labelKey: 'break.m.priority', value: r.priority, tone: r.priority === 'P1' ? 'bad' : r.priority === 'P2' ? 'warn' : 'ok' },
      ],
    };
  },
};
