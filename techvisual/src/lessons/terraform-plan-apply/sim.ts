/**
 * Terraform plan and apply, modelled. The starting state: two web servers
 * (aws_instance.web[0] and [1]) of type t3.small built from image "v1".
 * The experiment edits the configuration and shows the plan Terraform would
 * print. Break it shows drift, lost state and concurrent applies.
 */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export const CURRENT_COUNT = 2;

export type Action = 'create' | 'update' | 'replace' | 'destroy' | 'noop';

export interface PlannedResource {
  address: string;
  action: Action;
}

/** The plan for a configuration change. Pure. */
export function plan(i: { count: number; type: string; image: string; rename: boolean; moved: boolean }): PlannedResource[] {
  const name = i.rename ? 'app' : 'web';
  const out: PlannedResource[] = [];
  for (let k = 0; k < Math.max(i.count, CURRENT_COUNT); k++) {
    const exists = k < CURRENT_COUNT;
    const wanted = k < i.count;
    if (exists && !wanted) {
      out.push({ address: `aws_instance.web[${k}]`, action: 'destroy' });
      continue;
    }
    if (!exists && wanted) {
      out.push({ address: `aws_instance.${name}[${k}]`, action: 'create' });
      continue;
    }
    if (i.rename && !i.moved) {
      // Without a moved block, Terraform sees a new address: destroy the old, create the new.
      out.push({ address: `aws_instance.web[${k}]`, action: 'destroy' }, { address: `aws_instance.app[${k}]`, action: 'create' });
      continue;
    }
    const address = `aws_instance.${name}[${k}]`;
    if (i.image !== 'v1') out.push({ address, action: 'replace' });
    else if (i.type !== 't3.small') out.push({ address, action: 'update' });
    else out.push({ address, action: 'noop' });
  }
  return out;
}

export function summary(p: PlannedResource[]) {
  const add = p.filter((r) => r.action === 'create' || r.action === 'replace').length;
  const change = p.filter((r) => r.action === 'update').length;
  const destroy = p.filter((r) => r.action === 'destroy' || r.action === 'replace').length;
  return { add, change, destroy };
}

const SYMBOL: Record<Action, string> = { create: '+', update: '~', replace: '-/+', destroy: '-', noop: '' };
const TONE = { create: 'ok', update: 'info', replace: 'warn', destroy: 'bad', noop: undefined } as const;

export const EXPERIMENT: PanelModel = {
  testId: 'tf-exp',
  controls: [
    { kind: 'slider', id: 'count', labelKey: 'exp.count', min: 0, max: 5, initial: 2 },
    { kind: 'choice', id: 'type', labelKey: 'exp.type', options: [{ value: 't3.small', labelKey: 'exp.type.small' }, { value: 't3.medium', labelKey: 'exp.type.medium' }], initial: 't3.small' },
    { kind: 'choice', id: 'image', labelKey: 'exp.image', options: [{ value: 'v1', labelKey: 'exp.image.v1' }, { value: 'v2', labelKey: 'exp.image.v2' }], initial: 'v1' },
    { kind: 'toggle', id: 'rename', labelKey: 'exp.rename', initial: false },
    { kind: 'toggle', id: 'moved', labelKey: 'exp.moved', initial: false },
  ],
  evaluate(inputs: Inputs): Outcome {
    const p = plan({ count: inputs.count as number, type: inputs.type as string, image: inputs.image as string, rename: inputs.rename as boolean, moved: inputs.moved as boolean });
    const s = summary(p);
    const shown = p.filter((r) => r.action !== 'noop');
    const replaces = p.some((r) => r.action === 'replace');
    const statusKey = shown.length === 0 ? 'exp.status.none' : s.destroy > 0 && !replaces ? 'exp.status.destroy' : replaces ? 'exp.status.replace' : 'exp.status.safe';
    return {
      status: statusKey === 'exp.status.destroy' ? 'overloaded' : statusKey === 'exp.status.replace' ? 'busy' : 'ok',
      statusKey,
      vars: s,
      metrics: [
        { labelKey: 'exp.add', value: s.add, tone: s.add ? 'ok' : undefined },
        { labelKey: 'exp.change', value: s.change, tone: s.change ? 'info' : undefined },
        { labelKey: 'exp.destroy', value: s.destroy, tone: s.destroy ? 'bad' : undefined },
      ].map((m) => (m.tone ? m : { labelKey: m.labelKey, value: m.value })) as Outcome['metrics'],
      table: {
        headKeys: ['exp.col.resource', 'exp.col.action'],
        rows: (shown.length ? shown : [{ address: 'aws_instance.web[*]', action: 'noop' as Action }]).map((r) => ({
          cells: [`${SYMBOL[r.action]} ${r.address}`.trim(), `@exp.action.${r.action}`],
          ...(TONE[r.action] ? { tone: TONE[r.action] } : {}),
        })),
      },
    };
  },
};

/** Break it: what goes wrong around plan and apply. */
export function breakOutcome(i: { drift: boolean; lostState: boolean; concurrent: boolean; locking: boolean; remote: boolean }): Outcome {
  const events: NonNullable<Outcome['events']> = [];
  let level: Outcome['status'] = 'ok';
  let statusKey = 'break.status.ok';
  const stateCount = i.lostState && !i.remote ? 0 : 2;
  if (i.lostState) {
    if (i.remote) {
      events.push({ key: 'break.event.restored', tone: 'ok' });
    } else {
      events.push({ key: 'break.event.lost', tone: 'bad' }, { key: 'break.event.duplicates', tone: 'bad' });
      level = 'overloaded';
      statusKey = 'break.status.lost';
    }
  }
  if (i.drift) {
    events.push({ key: 'break.event.drift', tone: 'warn' }, { key: 'break.event.revert', tone: 'warn' });
    if (level === 'ok') {
      level = 'busy';
      statusKey = 'break.status.drift';
    }
  }
  if (i.concurrent) {
    if (i.locking && i.remote) {
      events.push({ key: 'break.event.locked', tone: 'info' });
    } else {
      events.push({ key: 'break.event.race', tone: 'bad' });
      level = 'overloaded';
      if (statusKey !== 'break.status.lost') statusKey = 'break.status.race';
    }
  }
  if (events.length === 0) events.push({ key: 'break.event.clean', tone: 'ok' });
  return {
    status: level,
    statusKey,
    metrics: [
      { labelKey: 'break.inState', value: stateCount },
      { labelKey: 'break.inCloud', value: 2 },
      { labelKey: 'break.planAdds', value: stateCount === 0 ? 2 : 0, ...(stateCount === 0 ? { tone: 'bad' as const } : {}) },
    ],
    events,
  };
}

export const BREAK_IT: PanelModel = {
  testId: 'tf-break',
  controls: [
    { kind: 'toggle', id: 'remote', labelKey: 'break.remote', initial: true },
    { kind: 'toggle', id: 'locking', labelKey: 'break.locking', initial: true },
    { kind: 'toggle', id: 'drift', labelKey: 'break.drift', initial: false },
    { kind: 'toggle', id: 'lostState', labelKey: 'break.lostState', initial: false },
    { kind: 'toggle', id: 'concurrent', labelKey: 'break.concurrent', initial: false },
  ],
  evaluate: (x) => breakOutcome({ drift: x.drift as boolean, lostState: x.lostState as boolean, concurrent: x.concurrent as boolean, locking: x.locking as boolean, remote: x.remote as boolean }),
};
