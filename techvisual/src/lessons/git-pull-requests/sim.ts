/** Pull request size versus review quality, and what branch protection actually stops. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

/** Illustrative model: review time grows with size; reviewers' attention per line drops. */
export function review(lines: number, ci: boolean) {
  const hours = Math.round((0.5 + lines / 150) * 10) / 10;
  const caught = Math.max(0.15, 0.85 - lines / 1500);
  const bugs = lines / 100; // one defect per 100 changed lines, before review
  const escaped = Math.round(bugs * (1 - caught) * (ci ? 0.5 : 1) * 10) / 10;
  return { hours, caughtPct: Math.round(caught * 100), escaped, key: lines <= 400 ? 'small' : lines <= 1000 ? 'medium' : 'large' };
}

export const EXPERIMENT: PanelModel = {
  testId: 'pr-exp',
  controls: [
    { kind: 'slider', id: 'lines', labelKey: 'exp.lines', min: 50, max: 2000, step: 50, initial: 200, unitKey: 'exp.linesUnit' },
    { kind: 'toggle', id: 'ci', labelKey: 'exp.ci', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const r = review(x.lines as number, x.ci as boolean);
    return {
      status: r.key === 'small' ? 'ok' : r.key === 'medium' ? 'busy' : 'overloaded',
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.hours', value: r.hours },
        { labelKey: 'exp.m.caught', value: `${r.caughtPct}%`, tone: r.caughtPct >= 60 ? 'ok' : r.caughtPct >= 35 ? 'warn' : 'bad' },
        { labelKey: 'exp.m.escaped', value: r.escaped, ...(r.escaped >= 2 ? { tone: 'bad' as const } : {}) },
      ],
    };
  },
};

export type Change = 'good' | 'failing' | 'secret';

/** A change arrives. Which branch protection rules stop the bad ones from reaching main? */
export function protect(change: Change, requirePr: boolean, requireCi: boolean, requireReview: boolean) {
  if (change === 'good') return { landed: true, bad: false, stoppedBy: 'none', key: requirePr ? 'goodPr' : 'goodDirect' };
  if (!requirePr) return { landed: true, bad: true, stoppedBy: 'none', key: 'direct' };
  if (change === 'failing' && requireCi) return { landed: false, bad: true, stoppedBy: 'ci', key: 'blockedCi' };
  if (change === 'secret' && requireReview) return { landed: false, bad: true, stoppedBy: 'review', key: 'blockedReview' };
  return { landed: true, bad: true, stoppedBy: 'none', key: change === 'failing' ? 'mergedFailing' : 'mergedSecret' };
}

export const BREAK_IT: PanelModel = {
  testId: 'pr-break',
  controls: [
    { kind: 'choice', id: 'change', labelKey: 'break.change', options: (['good', 'failing', 'secret'] as const).map((v) => ({ value: v, labelKey: `break.change.${v}` })), initial: 'failing' },
    { kind: 'toggle', id: 'pr', labelKey: 'break.pr', initial: true },
    { kind: 'toggle', id: 'ci', labelKey: 'break.ci', initial: false },
    { kind: 'toggle', id: 'review', labelKey: 'break.review', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const r = protect(x.change as Change, x.pr as boolean, x.ci as boolean, x.review as boolean);
    const harmful = r.landed && r.bad;
    return {
      status: harmful ? 'overloaded' : 'ok',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.main', value: r.landed ? '@break.landed' : '@break.blocked', tone: harmful ? 'bad' : 'ok' },
        { labelKey: 'break.m.by', value: `@break.by.${r.stoppedBy}` },
      ],
    };
  },
};
