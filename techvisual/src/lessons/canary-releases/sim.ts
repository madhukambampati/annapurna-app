/**
 * Release strategies compared on one bad release. Traffic is 1,000 requests
 * a minute and the bug fails 20% of the requests that reach the new version.
 */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export const RPM = 1000;
export const BUG_FAIL_RATE = 0.2;

export type Strategy = 'bigBang' | 'blueGreen' | 'canary';

interface Phase { exposure: number; minutes: number }

export function releasePhases(s: Strategy, weightPct: number, analysis: boolean): { phases: Phase[]; extraCapacityPct: number; rollbackMinutes: number } {
  const w = weightPct / 100;
  if (s === 'bigBang') return { phases: [{ exposure: 1, minutes: 5 }, { exposure: 1, minutes: 5 }], extraCapacityPct: 25, rollbackMinutes: 5 };
  if (s === 'blueGreen') return { phases: [{ exposure: 1, minutes: 5 }, { exposure: 1, minutes: 0.1 }], extraCapacityPct: 100, rollbackMinutes: 0.1 };
  if (analysis) return { phases: [{ exposure: w, minutes: 2 }, { exposure: w, minutes: 0.1 }], extraCapacityPct: Math.max(10, weightPct), rollbackMinutes: 0.1 };
  // Without analysis nobody notices a small error increase; the canary is promoted after its bake time.
  return { phases: [{ exposure: w, minutes: 10 }, { exposure: 1, minutes: 5 }, { exposure: 1, minutes: 0.1 }], extraCapacityPct: Math.max(10, weightPct), rollbackMinutes: 0.1 };
}

export function failedRequests(phases: Phase[]): number {
  return Math.round(phases.reduce((n, p) => n + RPM * p.exposure * p.minutes * BUG_FAIL_RATE, 0));
}

export const EXPERIMENT: PanelModel = {
  testId: 'canary-exp',
  controls: [
    { kind: 'choice', id: 'strategy', labelKey: 'exp.strategy', options: (['bigBang', 'blueGreen', 'canary'] as const).map((v) => ({ value: v, labelKey: `exp.strategy.${v}` })), initial: 'canary' },
    { kind: 'slider', id: 'weight', labelKey: 'exp.weight', min: 1, max: 50, initial: 5, unitKey: 'exp.pct' },
    { kind: 'toggle', id: 'analysis', labelKey: 'exp.analysis', initial: true },
    { kind: 'toggle', id: 'bad', labelKey: 'exp.bad', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const s = x.strategy as Strategy;
    const r = releasePhases(s, x.weight as number, x.analysis as boolean);
    const failed = x.bad ? failedRequests(r.phases) : 0;
    const peakExposure = Math.round(Math.max(...r.phases.map((p) => p.exposure)) * 100);
    const statusKey = !x.bad ? `exp.status.good.${s}` : failed <= 100 ? 'exp.status.contained' : failed <= 1100 ? 'exp.status.limited' : 'exp.status.widespread';
    return {
      status: !x.bad || failed <= 100 ? 'ok' : failed <= 1100 ? 'busy' : 'overloaded',
      statusKey,
      vars: { failed, exposure: x.bad ? peakExposure : 0 },
      metrics: [
        { labelKey: 'exp.m.exposure', value: x.bad ? `${peakExposure}%` : '0%', ...(x.bad && peakExposure === 100 ? { tone: 'bad' as const } : {}) },
        { labelKey: 'exp.m.failed', value: failed.toLocaleString('en'), ...(failed > 1100 ? { tone: 'bad' as const } : failed > 100 ? { tone: 'warn' as const } : {}) },
        { labelKey: 'exp.m.capacity', value: `+${r.extraCapacityPct}%`, ...(r.extraCapacityPct >= 100 ? { tone: 'warn' as const } : {}) },
        { labelKey: 'exp.m.rollback', value: r.rollbackMinutes < 1 ? '~5 s' : `${r.rollbackMinutes} min` },
      ],
    };
  },
};

/** Ways a canary process fails. The release has a bug failing 5% of checkout requests; traffic is 200 req/min. */
export function canaryAnalysis(i: { metric: 'errors' | 'cpu'; weight: number; migration: boolean }) {
  const canaryRequests = (i.weight / 100) * 200 * 5;
  const ev: NonNullable<Outcome['events']> = [];
  let key: string;
  if (i.metric === 'cpu') {
    ev.push({ key: 'break.event.cpuFine', tone: 'warn' }, { key: 'break.event.promoted', tone: 'bad' });
    key = 'promotedBad';
  } else if (canaryRequests < 50) {
    ev.push({ key: 'break.event.tooFew', tone: 'warn', vars: { n: Math.round(canaryRequests) } });
    key = 'inconclusive';
  } else {
    ev.push({ key: 'break.event.caught', tone: 'ok', vars: { n: Math.round(canaryRequests) } }, { key: 'break.event.aborted', tone: 'ok' });
    key = 'caught';
  }
  if (i.migration) {
    ev.push({ key: 'break.event.migration', tone: 'bad' });
    key = 'rollbackBroken';
  }
  const status: Outcome['status'] = key === 'caught' ? 'ok' : key === 'inconclusive' ? 'busy' : 'overloaded';
  return { key, status, canaryRequests: Math.round(canaryRequests), events: ev };
}

export const BREAK_IT: PanelModel = {
  testId: 'canary-break',
  controls: [
    { kind: 'choice', id: 'metric', labelKey: 'break.metric', options: [{ value: 'errors', labelKey: 'break.metric.errors' }, { value: 'cpu', labelKey: 'break.metric.cpu' }], initial: 'errors' },
    { kind: 'slider', id: 'weight', labelKey: 'break.weight', min: 1, max: 20, initial: 10, unitKey: 'exp.pct' },
    { kind: 'toggle', id: 'migration', labelKey: 'break.migration', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = canaryAnalysis({ metric: x.metric as 'errors' | 'cpu', weight: x.weight as number, migration: x.migration as boolean });
    return {
      status: r.status,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.samples', value: r.canaryRequests, ...(r.canaryRequests < 50 ? { tone: 'warn' as const } : {}) },
        { labelKey: 'break.m.needed', value: 50 },
      ],
      events: r.events,
    };
  },
};
