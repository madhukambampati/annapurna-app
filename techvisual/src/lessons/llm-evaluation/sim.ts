/** Comparing two prompt versions on an eval set, and how trustworthy an LLM judge is. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type Change = 'better' | 'same' | 'worse';
const V1 = 0.8;
const V2: Record<Change, number> = { better: 0.86, same: 0.8, worse: 0.74 };

/** 95% margin for the difference of two proportions measured on n cases each. */
export function compare(n: number, change: Change) {
  const p2 = V2[change];
  const margin = 1.96 * Math.sqrt((V1 * (1 - V1)) / n + (p2 * (1 - p2)) / n);
  const diff = p2 - V1;
  const verdict = diff > margin ? 'better' : diff < -margin ? 'worse' : 'inconclusive';
  return { v1: V1, v2: p2, diff, margin, verdict };
}
const pct = (x: number) => `${Math.round(x * 1000) / 10}%`;

export const EXPERIMENT: PanelModel = {
  testId: 'eval-exp',
  controls: [
    { kind: 'slider', id: 'cases', labelKey: 'exp.cases', min: 20, max: 1000, initial: 50 },
    { kind: 'choice', id: 'change', labelKey: 'exp.change', options: (['better', 'same', 'worse'] as const).map((v) => ({ value: v, labelKey: `exp.change.${v}` })), initial: 'better' },
  ],
  evaluate(x: Inputs): Outcome {
    const n = x.cases as number;
    const r = compare(n, x.change as Change);
    return {
      status: r.verdict === 'better' ? 'ok' : r.verdict === 'inconclusive' ? 'busy' : 'overloaded',
      statusKey: `exp.status.${r.verdict}`,
      metrics: [
        { labelKey: 'exp.m.v1', value: `${pct(r.v1)} (${Math.round(r.v1 * n)}/${n})` },
        { labelKey: 'exp.m.v2', value: `${pct(r.v2)} (${Math.round(r.v2 * n)}/${n})` },
        { labelKey: 'exp.m.margin', value: `± ${pct(r.margin)}`, ...(Math.abs(r.diff) <= r.margin ? { tone: 'warn' as const } : { tone: 'ok' as const }) },
      ],
    };
  },
};

export function judge(i: { sameModel: boolean; noSwap: boolean; noRubric: boolean; calibrated: boolean }) {
  let agreement = 90;
  const ev: NonNullable<Outcome['events']> = [];
  if (i.sameModel) { agreement -= 8; ev.push({ key: 'break.event.self', tone: 'warn' }); }
  if (i.noSwap) { agreement -= 12; ev.push({ key: 'break.event.position', tone: 'warn' }); }
  if (i.noRubric) { agreement -= 15; ev.push({ key: 'break.event.vague', tone: 'warn' }); }
  if (!i.calibrated) ev.push({ key: 'break.event.blind', tone: 'bad' });
  else ev.push({ key: 'break.event.measured', tone: 'info', vars: { n: agreement } });
  const key = !i.calibrated ? 'unmeasured' : agreement >= 85 ? 'trusted' : agreement >= 70 ? 'shaky' : 'untrusted';
  return { agreement, key, events: ev };
}

export const BREAK_IT: PanelModel = {
  testId: 'eval-break',
  controls: [
    { kind: 'toggle', id: 'sameModel', labelKey: 'break.sameModel', initial: false },
    { kind: 'toggle', id: 'noSwap', labelKey: 'break.noSwap', initial: false },
    { kind: 'toggle', id: 'noRubric', labelKey: 'break.noRubric', initial: false },
    { kind: 'toggle', id: 'calibrated', labelKey: 'break.calibrated', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const r = judge({ sameModel: x.sameModel as boolean, noSwap: x.noSwap as boolean, noRubric: x.noRubric as boolean, calibrated: x.calibrated as boolean });
    return {
      status: r.key === 'trusted' ? 'ok' : r.key === 'shaky' ? 'busy' : 'overloaded',
      statusKey: `break.status.${r.key}`,
      metrics: [{ labelKey: 'break.m.agreement', value: x.calibrated ? `${r.agreement}%` : '@break.unknown', ...(r.key === 'trusted' ? { tone: 'ok' as const } : { tone: 'warn' as const }) }],
      events: r.events,
    };
  },
};
