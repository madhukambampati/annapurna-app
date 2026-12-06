/** A Deployment rolling update, wave by wave, and what happens when the new version is bad. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export interface Wave {
  oldPods: number;
  newPods: number;
  available: number;
  total: number;
}

/** Simulate a rollout of `replicas` pods with the given maxSurge / maxUnavailable. Undefined if it cannot progress. */
export function rollout(replicas: number, maxSurge: number, maxUnavailable: number): Wave[] | undefined {
  if (maxSurge === 0 && maxUnavailable === 0) return undefined;
  let old = replicas;
  let created = 0;
  let ready = 0;
  const waves: Wave[] = [];
  for (let guard = 0; (ready < replicas || old > 0) && guard < 50; guard++) {
    const add = Math.max(0, Math.min(replicas - created, replicas + maxSurge - (old + created)));
    created += add;
    const total = old + created;
    const kill = Math.max(0, Math.min(old, old + ready - (replicas - maxUnavailable)));
    old -= kill;
    waves.push({ oldPods: old, newPods: created, available: old + ready, total });
    ready = created;
  }
  return waves;
}

export const REPLICAS = 4;

export const EXPERIMENT: PanelModel = {
  testId: 'roll-exp',
  controls: [
    { kind: 'slider', id: 'surge', labelKey: 'exp.surge', min: 0, max: 4, initial: 1 },
    { kind: 'slider', id: 'unavailable', labelKey: 'exp.unavailable', min: 0, max: 4, initial: 0 },
  ],
  evaluate(x: Inputs): Outcome {
    const surge = x.surge as number;
    const unav = x.unavailable as number;
    const w = rollout(REPLICAS, surge, unav);
    if (!w) {
      return { status: 'overloaded', statusKey: 'exp.status.invalid', metrics: [{ labelKey: 'exp.m.waves', value: '—' }, { labelKey: 'exp.m.minAvail', value: '—' }, { labelKey: 'exp.m.peak', value: '—' }] };
    }
    const minAvail = Math.min(...w.map((r) => r.available));
    const peak = Math.max(...w.map((r) => r.total));
    const statusKey = minAvail === REPLICAS ? 'exp.status.safe' : minAvail === 0 ? 'exp.status.outage' : 'exp.status.reduced';
    return {
      status: minAvail === REPLICAS ? 'ok' : minAvail === 0 ? 'overloaded' : 'busy',
      statusKey,
      vars: { waves: w.length, min: minAvail, peak },
      metrics: [
        { labelKey: 'exp.m.waves', value: w.length },
        { labelKey: 'exp.m.minAvail', value: `${minAvail} / ${REPLICAS}`, ...(minAvail < REPLICAS ? { tone: minAvail === 0 ? ('bad' as const) : ('warn' as const) } : {}) },
        { labelKey: 'exp.m.peak', value: peak, ...(peak > REPLICAS ? { tone: 'info' as const } : {}) },
      ],
      table: {
        headKeys: ['exp.col.wave', 'exp.col.old', 'exp.col.new', 'exp.col.available'],
        rows: w.map((r, k) => ({ cells: [k + 1, r.oldPods, r.newPods, r.available], ...(r.available < REPLICAS ? { tone: r.available === 0 ? ('bad' as const) : ('warn' as const) } : {}) })),
      },
    };
  },
};

export type Release = 'good' | 'crash' | 'errors';

export function badRelease(i: { release: Release; readiness: boolean; undo: boolean }) {
  const ev: NonNullable<Outcome['events']> = [];
  let key: string;
  let errorPct = 0;
  let newReady = 4;
  let oldServing = 0;
  if (i.release === 'good') {
    ev.push({ key: 'break.event.rolled', tone: 'ok' });
    key = 'ok';
  } else if (i.release === 'crash' && i.readiness) {
    ev.push({ key: 'break.event.firstCrash', tone: 'bad' }, { key: 'break.event.stalled', tone: 'warn' });
    key = 'stalled';
    newReady = 0;
    oldServing = 4;
  } else if (i.release === 'crash') {
    ev.push({ key: 'break.event.firstCrash', tone: 'bad' }, { key: 'break.event.noReadiness', tone: 'bad' });
    key = 'outage';
    newReady = 0;
    errorPct = 75;
    oldServing = 1;
  } else {
    ev.push({ key: 'break.event.passesProbes', tone: 'warn' }, { key: 'break.event.errors', tone: 'bad' });
    key = 'badRelease';
    errorPct = 100;
  }
  if (i.undo && i.release !== 'good') {
    ev.push({ key: 'break.event.undo', tone: 'info' });
    key = 'rolledBack';
    errorPct = 0;
    newReady = 0;
    oldServing = 4;
  }
  const status: Outcome['status'] = key === 'ok' ? 'ok' : key === 'stalled' || key === 'rolledBack' ? 'busy' : 'overloaded';
  return { key, status, errorPct, newReady, oldServing, events: ev };
}

export const BREAK_IT: PanelModel = {
  testId: 'roll-break',
  controls: [
    { kind: 'choice', id: 'release', labelKey: 'break.release', options: (['good', 'crash', 'errors'] as const).map((v) => ({ value: v, labelKey: `break.release.${v}` })), initial: 'good' },
    { kind: 'toggle', id: 'readiness', labelKey: 'break.readiness', initial: true },
    { kind: 'toggle', id: 'undo', labelKey: 'break.undo', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = badRelease({ release: x.release as Release, readiness: x.readiness as boolean, undo: x.undo as boolean });
    return {
      status: r.status,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.newReady', value: `${r.newReady} / 4` },
        { labelKey: 'break.m.oldServing', value: `${r.oldServing} / 4` },
        { labelKey: 'break.m.errors', value: `${r.errorPct}%`, ...(r.errorPct > 0 ? { tone: 'bad' as const } : {}) },
      ],
      events: r.events,
    };
  },
};
