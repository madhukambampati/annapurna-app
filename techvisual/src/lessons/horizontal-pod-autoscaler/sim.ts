/**
 * HPA on CPU. Each pod requests 1 CPU and serves 100 requests/s at 100% of
 * its request. desired = ceil(current × currentUtilisation / target), within min and max.
 */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export const RPS_PER_POD = 100;
export const MIN_REPLICAS = 2;

export function desiredReplicas(rps: number, targetPct: number, maxReplicas: number) {
  const ideal = Math.ceil(rps / (RPS_PER_POD * (targetPct / 100)));
  const replicas = Math.max(MIN_REPLICAS, Math.min(maxReplicas, ideal));
  const utilPct = Math.round((rps / (replicas * RPS_PER_POD)) * 100);
  return { ideal, replicas, utilPct };
}

export const EXPERIMENT: PanelModel = {
  testId: 'hpa-exp',
  controls: [
    { kind: 'slider', id: 'rps', labelKey: 'exp.rps', min: 100, max: 2000, step: 100, initial: 400, unitKey: 'exp.rpsUnit' },
    { kind: 'slider', id: 'target', labelKey: 'exp.target', min: 50, max: 90, step: 10, initial: 60, unitKey: 'exp.pct' },
    { kind: 'slider', id: 'max', labelKey: 'exp.max', min: 2, max: 20, initial: 10 },
  ],
  evaluate(x: Inputs): Outcome {
    const r = desiredReplicas(x.rps as number, x.target as number, x.max as number);
    const key = r.utilPct > 100 ? 'overloaded' : r.ideal > r.replicas ? 'capped' : r.ideal < r.replicas ? 'atMin' : 'onTarget';
    return {
      status: key === 'overloaded' ? 'overloaded' : key === 'capped' ? 'busy' : 'ok',
      statusKey: `exp.status.${key}`,
      vars: { replicas: r.replicas, util: r.utilPct, ideal: r.ideal },
      metrics: [
        { labelKey: 'exp.m.ideal', value: r.ideal },
        { labelKey: 'exp.m.replicas', value: r.replicas, ...(r.ideal > r.replicas ? { tone: 'warn' as const } : {}) },
        { labelKey: 'exp.m.util', value: `${r.utilPct}%`, ...(r.utilPct > 100 ? { tone: 'bad' as const } : r.utilPct > (x.target as number) ? { tone: 'warn' as const } : {}) },
      ],
    };
  },
};

export type Pattern = 'steady' | 'spike' | 'oscillating';

export function autoscalerProblems(i: { requestsSet: boolean; metricsServer: boolean; pattern: Pattern; startupS: number; stabilization: boolean }) {
  const ev: NonNullable<Outcome['events']> = [];
  let key = 'ok';
  if (!i.metricsServer || !i.requestsSet) {
    ev.push({ key: !i.metricsServer ? 'break.event.noMetricsServer' : 'break.event.noRequests', tone: 'bad' }, { key: 'break.event.unknown', tone: 'bad' });
    return { key: 'noMetrics', events: ev };
  }
  if (i.pattern === 'steady') ev.push({ key: 'break.event.steady', tone: 'ok' });
  if (i.pattern === 'spike') {
    // The HPA reacts within ~30 s (metrics resolution plus sync period); new pods then need startupS to be ready.
    const exposed = 30 + i.startupS;
    if (exposed > 60) {
      ev.push({ key: 'break.event.spikeSlow', tone: 'bad', vars: { s: exposed } });
      key = 'spikeErrors';
    } else ev.push({ key: 'break.event.spikeFast', tone: 'ok', vars: { s: exposed } });
  }
  if (i.pattern === 'oscillating') {
    if (i.stabilization) ev.push({ key: 'break.event.stable', tone: 'ok' });
    else {
      ev.push({ key: 'break.event.flapping', tone: 'warn' });
      key = 'flapping';
    }
  }
  return { key, events: ev };
}

export const BREAK_IT: PanelModel = {
  testId: 'hpa-break',
  controls: [
    { kind: 'choice', id: 'pattern', labelKey: 'break.pattern', options: (['steady', 'spike', 'oscillating'] as const).map((v) => ({ value: v, labelKey: `break.pattern.${v}` })), initial: 'steady' },
    { kind: 'slider', id: 'startupS', labelKey: 'break.startup', min: 10, max: 120, step: 10, initial: 20, unitKey: 'break.seconds' },
    { kind: 'toggle', id: 'stabilization', labelKey: 'break.stabilization', initial: true },
    { kind: 'toggle', id: 'requestsSet', labelKey: 'break.requestsSet', initial: true },
    { kind: 'toggle', id: 'metricsServer', labelKey: 'break.metricsServer', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const r = autoscalerProblems({ requestsSet: x.requestsSet as boolean, metricsServer: x.metricsServer as boolean, pattern: x.pattern as Pattern, startupS: x.startupS as number, stabilization: x.stabilization as boolean });
    return {
      status: r.key === 'ok' ? 'ok' : r.key === 'flapping' ? 'busy' : 'overloaded',
      statusKey: `break.status.${r.key}`,
      metrics: [{ labelKey: 'break.m.targets', value: r.key === 'noMetrics' ? '<unknown>/60%' : '@break.known' }],
      events: r.events,
    };
  },
};
