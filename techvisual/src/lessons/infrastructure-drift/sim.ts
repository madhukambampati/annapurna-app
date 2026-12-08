/** How manual changes accumulate as drift, and what happens when the next apply meets them. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** Each week, people make `changesPerWeek` manual changes in the console. A scheduled plan detects drift if enabled. */
export function drift(changesPerWeek: number, weeks: number, detect: boolean) {
  const total = changesPerWeek * weeks;
  const unknown = detect ? Math.min(total, changesPerWeek) : total;
  const key = unknown === 0 ? 'inSync' : unknown <= 3 ? 'smallDrift' : 'unknownState';
  return { total, unknown, key };
}

/** Someone opened port 22 to 0.0.0.0/0 in the console during an incident. The next apply runs. */
export function reconcile(action: string) {
  const portOpen = action === 'ignore';
  const lostFix = action === 'applyBlind';
  const key = action === 'ignore' ? 'stillOpen' : action === 'applyBlind' ? 'surpriseRevert' : 'reviewed';
  return { portOpen, lostFix, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'drift-exp',
  controls: [
    { kind: 'slider', id: 'cpw', labelKey: 'exp.cpw', min: 0, max: 10, step: 1, initial: 3, unitKey: 'exp.cpw.unit' },
    { kind: 'slider', id: 'weeks', labelKey: 'exp.weeks', min: 1, max: 26, step: 1, initial: 8 },
    { kind: 'toggle', id: 'detect', labelKey: 'exp.detect', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = drift(x.cpw as number, x.weeks as number, x.detect as boolean);
    const level = ({'inSync': 'ok', 'smallDrift': 'busy', 'unknownState': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.total', value: r.total },
        { labelKey: 'exp.m.unknown', value: r.unknown, tone: TONE[level] },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'reconcile-break',
  controls: [
    { kind: 'choice', id: 'action', labelKey: 'break.action', options: [{ value: 'applyBlind', labelKey: 'break.action.applyBlind' }, { value: 'ignore', labelKey: 'break.action.ignore' }, { value: 'review', labelKey: 'break.action.review' }], initial: 'applyBlind' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = reconcile(x.action as string);
    const level = ({'surpriseRevert': 'overloaded', 'stillOpen': 'busy', 'reviewed': 'ok'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.open', value: r.portOpen ? '@break.yes' : '@break.no', tone: TONE[level] },
        { labelKey: 'break.m.lost', value: r.lostFix ? '@break.yes' : '@break.no' },
      ],
    };
  },
};
