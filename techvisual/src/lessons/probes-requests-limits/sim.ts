/**
 * Requests, limits and probes, modelled for one pod on a node with 1024 MiB
 * allocatable memory. Other pods already request 600 MiB and use 550 MiB.
 */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export const NODE_MIB = 1024;
export const OTHERS_REQUEST = 600;
export const OTHERS_USE = 550;

export type PodPhase = 'pending' | 'oomkilled' | 'pressure' | 'running';

export function schedule(i: { request: number; limit: number; use: number }): { phase: PodPhase; qos: 'Guaranteed' | 'Burstable' } {
  const qos = i.request === i.limit ? 'Guaranteed' : 'Burstable';
  if (i.request > NODE_MIB - OTHERS_REQUEST) return { phase: 'pending', qos };
  if (i.use > i.limit) return { phase: 'oomkilled', qos };
  if (OTHERS_USE + i.use > NODE_MIB && i.use > i.request) return { phase: 'pressure', qos };
  return { phase: 'running', qos };
}

export const EXPERIMENT: PanelModel = {
  testId: 'res-exp',
  controls: [
    { kind: 'slider', id: 'use', labelKey: 'exp.use', min: 100, max: 900, step: 50, initial: 300, unitKey: 'exp.mib' },
    { kind: 'slider', id: 'request', labelKey: 'exp.request', min: 64, max: 640, step: 64, initial: 256, unitKey: 'exp.mib' },
    { kind: 'slider', id: 'limit', labelKey: 'exp.limit', min: 128, max: 1024, step: 128, initial: 512, unitKey: 'exp.mib' },
  ],
  evaluate(x: Inputs): Outcome {
    const i = { use: x.use as number, request: x.request as number, limit: Math.max(x.limit as number, x.request as number) };
    const r = schedule(i);
    const status = r.phase === 'running' ? 'ok' : r.phase === 'pressure' ? 'busy' : 'overloaded';
    return {
      status,
      statusKey: `exp.status.${r.phase}`,
      vars: { use: i.use, limit: i.limit, request: i.request, free: NODE_MIB - OTHERS_REQUEST },
      metrics: [
        { labelKey: 'exp.m.free', value: `${NODE_MIB - OTHERS_REQUEST} MiB` },
        { labelKey: 'exp.m.request', value: `${i.request} MiB`, ...(r.phase === 'pending' ? { tone: 'bad' as const } : {}) },
        { labelKey: 'exp.m.limit', value: `${i.limit} MiB`, ...(r.phase === 'oomkilled' ? { tone: 'bad' as const } : {}) },
        { labelKey: 'exp.m.nodeUse', value: `${OTHERS_USE + Math.min(i.use, i.limit)} / ${NODE_MIB} MiB`, ...(r.phase === 'pressure' ? { tone: 'warn' as const } : {}) },
        { labelKey: 'exp.m.qos', value: r.qos },
      ],
    };
  },
};

export type AppBehaviour = 'healthy' | 'slowStart' | 'deadlock' | 'dbDown';
export const SLOW_START_SECONDS = 40;

export function probeOutcome(i: { app: AppBehaviour; liveness: boolean; readiness: boolean; grace: number; livenessChecksDb: boolean }) {
  const ev: NonNullable<Outcome['events']> = [];
  let key = 'ok';
  let restarts = 0;
  let readyPods = 3;
  let failedPct = 0;
  if (i.app === 'healthy') ev.push({ key: 'break.event.allGood', tone: 'ok' });
  if (i.app === 'slowStart') {
    if (i.liveness && i.grace < SLOW_START_SECONDS) {
      ev.push({ key: 'break.event.killedWhileStarting', tone: 'bad', vars: { grace: i.grace } }, { key: 'break.event.crashLoop', tone: 'bad' });
      key = 'startLoop';
      restarts = 5;
      readyPods = 0;
      failedPct = 100;
    } else if (!i.readiness) {
      ev.push({ key: 'break.event.earlyTraffic', tone: 'warn' });
      key = 'earlyTraffic';
      failedPct = 30;
    } else {
      ev.push({ key: 'break.event.waitedForReady', tone: 'ok' });
    }
  }
  if (i.app === 'deadlock') {
    if (i.liveness) {
      ev.push({ key: 'break.event.livenessRestart', tone: 'info' });
      key = 'recovered';
      restarts = 1;
    } else if (i.readiness) {
      ev.push({ key: 'break.event.stuckNotReady', tone: 'warn' });
      key = 'stuck';
      readyPods = 2;
    } else {
      ev.push({ key: 'break.event.servingErrors', tone: 'bad' });
      key = 'servingErrors';
      failedPct = 33;
    }
  }
  if (i.app === 'dbDown') {
    if (i.liveness && i.livenessChecksDb) {
      ev.push({ key: 'break.event.cascade', tone: 'bad' });
      key = 'cascade';
      restarts = 12;
      readyPods = 0;
      failedPct = 100;
    } else if (i.readiness) {
      ev.push({ key: 'break.event.removedFromService', tone: 'info' });
      key = 'degraded';
      readyPods = 0;
      failedPct = 100;
    } else {
      ev.push({ key: 'break.event.timeouts', tone: 'bad' });
      key = 'degraded';
      failedPct = 100;
    }
  }
  const status: Outcome['status'] = ['ok', 'recovered'].includes(key) ? 'ok' : ['earlyTraffic', 'stuck', 'degraded'].includes(key) ? 'busy' : 'overloaded';
  return { status, key, restarts, readyPods, failedPct, events: ev };
}

export const BREAK_IT: PanelModel = {
  testId: 'probe-break',
  controls: [
    {
      kind: 'choice',
      id: 'app',
      labelKey: 'break.app',
      options: (['healthy', 'slowStart', 'deadlock', 'dbDown'] as const).map((v) => ({ value: v, labelKey: `break.app.${v}` })),
      initial: 'healthy',
    },
    { kind: 'toggle', id: 'liveness', labelKey: 'break.liveness', initial: true },
    { kind: 'toggle', id: 'readiness', labelKey: 'break.readiness', initial: true },
    { kind: 'slider', id: 'grace', labelKey: 'break.grace', min: 0, max: 60, step: 10, initial: 10, unitKey: 'break.seconds' },
    { kind: 'toggle', id: 'livenessChecksDb', labelKey: 'break.livenessChecksDb', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = probeOutcome({ app: x.app as AppBehaviour, liveness: x.liveness as boolean, readiness: x.readiness as boolean, grace: x.grace as number, livenessChecksDb: x.livenessChecksDb as boolean });
    return {
      status: r.status,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.ready', value: `${r.readyPods} / 3`, ...(r.readyPods < 3 ? { tone: r.readyPods === 0 ? ('bad' as const) : ('warn' as const) } : {}) },
        { labelKey: 'break.m.restarts', value: r.restarts, ...(r.restarts > 1 ? { tone: 'bad' as const } : {}) },
        { labelKey: 'break.m.failed', value: `${r.failedPct}%`, ...(r.failedPct > 0 ? { tone: 'bad' as const } : {}) },
      ],
      events: r.events,
    };
  },
};
