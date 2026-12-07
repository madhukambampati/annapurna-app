/** Who keeps pods running: a Deployment, its ReplicaSet and the reconciliation loop. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export interface LoopResult {
  /** Pods running right after the pods were deleted. */
  during: number;
  /** Pods running once the controllers have reacted. */
  after: number;
  /** New pods the ReplicaSet created. */
  created: number;
}

/**
 * Delete `deleted` of `replicas` pods. A ReplicaSet compares the pods it can
 * see with the count it wants and creates the difference; bare pods have no
 * controller, so nothing replaces them.
 */
export function reconcile(replicas: number, deleted: number, managed: boolean): LoopResult {
  const gone = Math.min(deleted, replicas);
  const during = replicas - gone;
  return managed ? { during, after: replicas, created: gone } : { during, after: during, created: 0 };
}

export const EXPERIMENT: PanelModel = {
  testId: 'pods-exp',
  controls: [
    { kind: 'slider', id: 'replicas', labelKey: 'exp.replicas', min: 1, max: 6, initial: 3 },
    { kind: 'slider', id: 'deleted', labelKey: 'exp.deleted', min: 0, max: 6, initial: 1 },
    { kind: 'toggle', id: 'managed', labelKey: 'exp.managed', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const replicas = x.replicas as number;
    const managed = x.managed as boolean;
    const r = reconcile(replicas, x.deleted as number, managed);
    const statusKey = r.during === replicas ? 'exp.status.none' : managed ? 'exp.status.healed' : r.after === 0 ? 'exp.status.allGone' : 'exp.status.lost';
    return {
      status: r.after === replicas ? 'ok' : r.after === 0 ? 'overloaded' : 'busy',
      statusKey,
      vars: { created: r.created, missing: replicas - r.after },
      metrics: [
        { labelKey: 'exp.m.desired', value: managed ? replicas : '@exp.m.nobody' },
        { labelKey: 'exp.m.during', value: `${r.during} / ${replicas}`, ...(r.during < replicas ? { tone: 'warn' as const } : {}) },
        { labelKey: 'exp.m.after', value: `${r.after} / ${replicas}`, ...(r.after < replicas ? { tone: r.after === 0 ? ('bad' as const) : ('warn' as const) } : {}) },
        { labelKey: 'exp.m.created', value: r.created, ...(r.created > 0 ? { tone: 'info' as const } : {}) },
      ],
    };
  },
};

export type Action = 'deletePod' | 'scaleRs' | 'deleteRs' | 'editPod';

/** What happens when you change things below the Deployment, with or without one. */
export function tamper(action: Action, managed: boolean) {
  const ev: NonNullable<Outcome['events']> = [];
  let key: string;
  let during = 3;
  let after = 3;
  if (!managed) {
    if (action === 'deletePod') {
      ev.push({ key: 'break.event.podDeleted', tone: 'bad' }, { key: 'break.event.nobody', tone: 'bad' });
      key = 'bareGone';
      during = 2;
      after = 2;
    } else if (action === 'editPod') {
      ev.push({ key: 'break.event.podEdited', tone: 'warn' }, { key: 'break.event.bareKeeps', tone: 'warn' });
      key = 'bareEdited';
    } else {
      ev.push({ key: 'break.event.noRs', tone: 'warn' });
      key = 'bareNoRs';
    }
    return { key, during, after, events: ev };
  }
  switch (action) {
    case 'deletePod':
      ev.push({ key: 'break.event.podDeleted', tone: 'warn' }, { key: 'break.event.rsSees', tone: 'info' }, { key: 'break.event.newPod', tone: 'ok' });
      key = 'healed';
      during = 2;
      break;
    case 'scaleRs':
      ev.push({ key: 'break.event.rsScaled', tone: 'warn' }, { key: 'break.event.depResets', tone: 'info' }, { key: 'break.event.extraDeleted', tone: 'ok' });
      key = 'reverted';
      during = 5;
      break;
    case 'deleteRs':
      ev.push({ key: 'break.event.rsDeleted', tone: 'bad' }, { key: 'break.event.podsCollected', tone: 'bad' }, { key: 'break.event.depRecreates', tone: 'ok' });
      key = 'recreated';
      during = 0;
      break;
    case 'editPod':
      ev.push({ key: 'break.event.podEdited', tone: 'warn' }, { key: 'break.event.templateWins', tone: 'info' });
      key = 'drift';
      break;
  }
  return { key, during, after, events: ev };
}

export const BREAK_IT: PanelModel = {
  testId: 'pods-break',
  controls: [
    { kind: 'choice', id: 'action', labelKey: 'break.action', options: (['deletePod', 'scaleRs', 'deleteRs', 'editPod'] as const).map((v) => ({ value: v, labelKey: `break.action.${v}` })), initial: 'deletePod' },
    { kind: 'toggle', id: 'managed', labelKey: 'break.managed', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const r = tamper(x.action as Action, x.managed as boolean);
    return {
      status: r.after < 3 ? 'overloaded' : r.key === 'healed' || r.key === 'reverted' ? 'ok' : 'busy',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.during', value: `${r.during} / 3`, ...(r.during !== 3 ? { tone: r.during === 0 ? ('bad' as const) : ('warn' as const) } : {}) },
        { labelKey: 'break.m.after', value: `${r.after} / 3`, ...(r.after < 3 ? { tone: 'bad' as const } : {}) },
      ],
      events: r.events,
    };
  },
};
