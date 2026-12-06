/**
 * A UI test clicks Save and expects a "Saved" message. 100 runs are modelled
 * deterministically: response times are spread evenly over the environment's range.
 */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type Env = 'local' | 'ci' | 'slowCi';
export type Wait = 'sleep1' | 'sleep3' | 'auto';

export const RANGES: Record<Env, [number, number]> = { local: [100, 600], ci: [200, 2500], slowCi: [500, 4000] };
export const AUTO_TIMEOUT_MS = 5000;

const latencies = (env: Env) => {
  const [lo, hi] = RANGES[env];
  return Array.from({ length: 100 }, (_, k) => lo + ((hi - lo) * k) / 99);
};

export function runSuite(i: { env: Env; wait: Wait; workers: number; sharedData: boolean }) {
  const lat = latencies(i.env);
  let timingFails = 0;
  let totalMs = 0;
  for (const l of lat) {
    if (i.wait === 'auto') {
      if (l > AUTO_TIMEOUT_MS) timingFails++;
      totalMs += Math.min(l, AUTO_TIMEOUT_MS);
    } else {
      const sleep = i.wait === 'sleep1' ? 1000 : 3000;
      if (l > sleep) timingFails++;
      totalMs += sleep;
    }
  }
  // With shared test data, each extra parallel worker adds a 4% chance another test changes the same record.
  const dataFails = i.sharedData ? Math.min(100, (i.workers - 1) * 4) : 0;
  const passes = Math.round((100 - timingFails) * (1 - dataFails / 100));
  return { passes, timingFails, dataFails, avgMs: Math.round(totalMs / 100) };
}

const level = (passes: number) => (passes === 100 ? 'stable' : passes >= 70 ? 'flaky' : 'broken');

export const EXPERIMENT: PanelModel = {
  testId: 'flaky-exp',
  controls: [
    { kind: 'choice', id: 'env', labelKey: 'exp.env', options: (['local', 'ci', 'slowCi'] as const).map((v) => ({ value: v, labelKey: `exp.env.${v}` })), initial: 'ci' },
    { kind: 'choice', id: 'wait', labelKey: 'exp.wait', options: (['sleep1', 'sleep3', 'auto'] as const).map((v) => ({ value: v, labelKey: `exp.wait.${v}` })), initial: 'sleep1' },
    { kind: 'slider', id: 'workers', labelKey: 'exp.workers', min: 1, max: 8, initial: 1 },
    { kind: 'toggle', id: 'sharedData', labelKey: 'exp.sharedData', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const r = runSuite({ env: x.env as Env, wait: x.wait as Wait, workers: x.workers as number, sharedData: x.sharedData as boolean });
    const l = level(r.passes);
    return {
      status: l === 'stable' ? 'ok' : l === 'flaky' ? 'busy' : 'overloaded',
      statusKey: `exp.status.${l}`,
      vars: { passes: r.passes },
      metrics: [
        { labelKey: 'exp.m.passes', value: `${r.passes} / 100`, ...(r.passes < 100 ? { tone: r.passes < 70 ? ('bad' as const) : ('warn' as const) } : {}) },
        { labelKey: 'exp.m.timing', value: r.timingFails, ...(r.timingFails ? { tone: 'bad' as const } : {}) },
        { labelKey: 'exp.m.data', value: `${r.dataFails}%`, ...(r.dataFails ? { tone: 'bad' as const } : {}) },
        { labelKey: 'exp.m.duration', value: `${(r.avgMs / 1000).toFixed(1)} s` },
      ],
    };
  },
};

export function hiddenCauses(i: { orderDependent: boolean; shuffle: boolean; clock: boolean; retries: number }) {
  let failRate = 0;
  const ev: NonNullable<Outcome['events']> = [];
  if (i.orderDependent) {
    if (i.shuffle) {
      failRate += 0.5;
      ev.push({ key: 'break.event.order', tone: 'bad' });
    } else ev.push({ key: 'break.event.orderHidden', tone: 'warn' });
  }
  if (i.clock) {
    failRate += 0.02;
    ev.push({ key: 'break.event.clock', tone: 'bad' });
  }
  failRate = Math.min(1, failRate);
  const reported = 1 - Math.pow(failRate, i.retries + 1);
  if (i.retries > 0 && failRate > 0) ev.push({ key: 'break.event.retried', tone: 'warn', vars: { retries: i.retries } });
  if (ev.length === 0) ev.push({ key: 'break.event.clean', tone: 'ok' });
  const realPct = Math.round((1 - failRate) * 100);
  const reportedPct = Math.round(reported * 1000) / 10;
  const key = failRate === 0 ? (i.orderDependent ? 'latent' : 'clean') : reportedPct >= 99 ? 'masked' : 'failing';
  return { key, realPct, reportedPct, events: ev };
}

export const BREAK_IT: PanelModel = {
  testId: 'flaky-break',
  controls: [
    { kind: 'toggle', id: 'orderDependent', labelKey: 'break.orderDependent', initial: false },
    { kind: 'toggle', id: 'shuffle', labelKey: 'break.shuffle', initial: false },
    { kind: 'toggle', id: 'clock', labelKey: 'break.clock', initial: false },
    { kind: 'slider', id: 'retries', labelKey: 'break.retries', min: 0, max: 2, initial: 0 },
  ],
  evaluate(x: Inputs): Outcome {
    const r = hiddenCauses({ orderDependent: x.orderDependent as boolean, shuffle: x.shuffle as boolean, clock: x.clock as boolean, retries: x.retries as number });
    return {
      status: r.key === 'clean' ? 'ok' : r.key === 'failing' ? 'overloaded' : 'busy',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.real', value: `${r.realPct}%`, ...(r.realPct < 100 ? { tone: 'bad' as const } : {}) },
        { labelKey: 'break.m.reported', value: `${r.reportedPct}%`, ...(r.key === 'masked' ? { tone: 'warn' as const } : {}) },
      ],
      events: r.events,
    };
  },
};
