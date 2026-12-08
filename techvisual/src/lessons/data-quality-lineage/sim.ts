/** How data tests stop a bad load from reaching dashboards, and how lineage shortens the hunt for the cause. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** A source starts sending amounts in cents instead of currency units. */
export function badLoad(checks: string, blockOnFail: boolean) {
  const caught = checks === 'range'; // only a range check notices a unit change
  const reachedDashboard = !caught || !blockOnFail;
  const hoursToNotice = !caught ? 72 : blockOnFail ? 0 : 1;
  const key = !reachedDashboard ? 'blocked' : caught ? 'alerted' : 'silent';
  return { reachedDashboard, hoursToNotice, key };
}

/** Time to find which upstream change broke a revenue dashboard. */
export function findCause(lineage: string) {
  const tablesToInspect = lineage === 'none' ? 40 : lineage === 'table' ? 6 : 2;
  const hours = tablesToInspect / 2;
  const key = hours <= 1 ? 'fast' : hours <= 4 ? 'slow' : 'lost';
  return { tablesToInspect, hours, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'dq-exp',
  controls: [
    { kind: 'choice', id: 'checks', labelKey: 'exp.checks', options: [{ value: 'none', labelKey: 'exp.checks.none' }, { value: 'basic', labelKey: 'exp.checks.basic' }, { value: 'range', labelKey: 'exp.checks.range' }], initial: 'none' },
    { kind: 'toggle', id: 'block', labelKey: 'exp.block', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const r = badLoad(x.checks as string, x.block as boolean);
    const level = ({'blocked': 'ok', 'alerted': 'busy', 'silent': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.hours', value: r.hoursToNotice, tone: TONE[level] },
        { labelKey: 'exp.m.dash', value: r.reachedDashboard ? '@exp.yes' : '@exp.no' },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'dq-break',
  controls: [
    { kind: 'choice', id: 'lineage', labelKey: 'break.lineage', options: [{ value: 'none', labelKey: 'break.lineage.none' }, { value: 'table', labelKey: 'break.lineage.table' }, { value: 'column', labelKey: 'break.lineage.column' }], initial: 'none' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = findCause(x.lineage as string);
    const level = ({'fast': 'ok', 'slow': 'busy', 'lost': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.tables', value: r.tablesToInspect },
        { labelKey: 'break.m.hours', value: r.hours, tone: TONE[level] },
      ],
    };
  },
};
