/** A CI pipeline's duration and feedback time, and what makes CI untrustworthy. Times in minutes. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export const STAGES = { lint: 1, unit: 4, build: 3, integration: 8, e2e: 12 } as const;

export function pipeline(i: { cache: boolean; parallel: boolean; failFast: boolean; e2eOnPr: boolean }) {
  const install = i.cache ? 0.5 : 4;
  const e2e = i.e2eOnPr ? STAGES.e2e : 0;
  const total = i.parallel
    ? install + STAGES.lint + STAGES.build + Math.max(STAGES.unit, STAGES.integration, e2e)
    : install + STAGES.unit + STAGES.build + STAGES.integration + e2e + STAGES.lint;
  // Time until a developer learns about a lint error.
  const lintFeedback = i.failFast ? install + STAGES.lint : total;
  return { total: Math.round(total * 10) / 10, lintFeedback: Math.round(lintFeedback * 10) / 10, caughtBeforeMerge: i.e2eOnPr ? 100 : 85 };
}

export const EXPERIMENT: PanelModel = {
  testId: 'ci-exp',
  controls: [
    { kind: 'toggle', id: 'cache', labelKey: 'exp.cache', initial: false },
    { kind: 'toggle', id: 'parallel', labelKey: 'exp.parallel', initial: false },
    { kind: 'toggle', id: 'failFast', labelKey: 'exp.failFast', initial: false },
    { kind: 'toggle', id: 'e2eOnPr', labelKey: 'exp.e2eOnPr', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const r = pipeline({ cache: x.cache as boolean, parallel: x.parallel as boolean, failFast: x.failFast as boolean, e2eOnPr: x.e2eOnPr as boolean });
    const key = r.total <= 15 ? 'fast' : r.total <= 25 ? 'acceptable' : 'slow';
    return {
      status: key === 'fast' ? 'ok' : key === 'acceptable' ? 'busy' : 'overloaded',
      statusKey: `exp.status.${key}`,
      vars: { total: r.total },
      metrics: [
        { labelKey: 'exp.m.total', value: `${r.total} min`, ...(r.total > 25 ? { tone: 'bad' as const } : r.total > 15 ? { tone: 'warn' as const } : {}) },
        { labelKey: 'exp.m.lint', value: `${r.lintFeedback} min`, ...(r.lintFeedback > 5 ? { tone: 'warn' as const } : {}) },
        { labelKey: 'exp.m.caught', value: `${r.caughtBeforeMerge}%`, ...(r.caughtBeforeMerge < 100 ? { tone: 'warn' as const } : {}) },
      ],
    };
  },
};

export function trust(i: { libraryRelease: boolean; lockfile: boolean; hardcodedSecret: boolean; secretScan: boolean; branchProtection: boolean }) {
  const ev: NonNullable<Outcome['events']> = [];
  let key = 'ok';
  if (i.libraryRelease) {
    if (i.lockfile) ev.push({ key: 'break.event.pinned', tone: 'ok' });
    else {
      ev.push({ key: 'break.event.overnight', tone: 'bad' });
      key = 'brokeOvernight';
    }
  }
  if (i.hardcodedSecret) {
    if (i.secretScan) ev.push({ key: 'break.event.scanned', tone: 'ok' });
    else {
      ev.push({ key: 'break.event.leaked', tone: 'bad' });
      key = 'leaked';
    }
  }
  if (!i.branchProtection) {
    ev.push({ key: 'break.event.redMerge', tone: 'warn' });
    if (key === 'ok') key = 'redMain';
  }
  if (ev.length === 0) ev.push({ key: 'break.event.green', tone: 'ok' });
  return { key, events: ev };
}

export const BREAK_IT: PanelModel = {
  testId: 'ci-break',
  controls: [
    { kind: 'toggle', id: 'libraryRelease', labelKey: 'break.libraryRelease', initial: false },
    { kind: 'toggle', id: 'lockfile', labelKey: 'break.lockfile', initial: false },
    { kind: 'toggle', id: 'hardcodedSecret', labelKey: 'break.hardcodedSecret', initial: false },
    { kind: 'toggle', id: 'secretScan', labelKey: 'break.secretScan', initial: false },
    { kind: 'toggle', id: 'branchProtection', labelKey: 'break.branchProtection', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const r = trust({ libraryRelease: x.libraryRelease as boolean, lockfile: x.lockfile as boolean, hardcodedSecret: x.hardcodedSecret as boolean, secretScan: x.secretScan as boolean, branchProtection: x.branchProtection as boolean });
    return {
      status: r.key === 'ok' ? 'ok' : r.key === 'redMain' ? 'busy' : 'overloaded',
      statusKey: `break.status.${r.key}`,
      metrics: [{ labelKey: 'break.m.main', value: r.key === 'ok' ? '@break.green' : '@break.atRisk', ...(r.key === 'ok' ? {} : { tone: 'bad' as const }) }],
      events: r.events,
    };
  },
};
