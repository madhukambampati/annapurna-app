/** Where Terraform state lives, what locking prevents, and common state mistakes. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type Backend = 'local' | 'remoteNoLock' | 'remoteLock';
export type Scenario = 'solo' | 'concurrent' | 'otherMachine';

export function run(backend: Backend, scenario: Scenario) {
  const steps: string[] = [];
  let key: string;
  let plan: string;
  if (scenario === 'solo') {
    steps.push('soloApply', 'soloWrite');
    key = 'fine';
    plan = 'noChanges';
  } else if (scenario === 'otherMachine') {
    if (backend === 'local') {
      steps.push('otherNoState', 'otherPlanAll');
      key = 'noState';
      plan = 'addAll';
    } else {
      steps.push('otherReadRemote', 'otherNoDiff');
      key = 'fine';
      plan = 'noChanges';
    }
  } else if (backend === 'remoteLock') {
    steps.push('aLock', 'bLockFail', 'aWrite', 'bRetry');
    key = 'locked';
    plan = 'noChanges';
  } else if (backend === 'remoteNoLock') {
    steps.push('bothRead', 'bothApply', 'lastWins');
    key = 'lostUpdate';
    plan = 'addOne';
  } else {
    steps.push('separateStates', 'duplicates');
    key = 'duplicates';
    plan = 'addAll';
  }
  return { steps, key, plan };
}

export const EXPERIMENT: PanelModel = {
  testId: 'tfstate-exp',
  controls: [
    { kind: 'choice', id: 'backend', labelKey: 'exp.backend', options: (['local', 'remoteNoLock', 'remoteLock'] as const).map((v) => ({ value: v, labelKey: `exp.backend.${v}` })), initial: 'remoteLock' },
    { kind: 'choice', id: 'scenario', labelKey: 'exp.scenario', options: (['solo', 'concurrent', 'otherMachine'] as const).map((v) => ({ value: v, labelKey: `exp.scenario.${v}` })), initial: 'solo' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = run(x.backend as Backend, x.scenario as Scenario);
    return {
      status: r.key === 'fine' ? 'ok' : r.key === 'locked' ? 'busy' : 'overloaded',
      statusKey: `exp.status.${r.key}`,
      metrics: [{ labelKey: 'exp.m.nextPlan', value: `@exp.plan.${r.plan}`, ...(r.plan === 'noChanges' ? { tone: 'ok' as const } : { tone: 'bad' as const }) }],
      table: { headKeys: ['exp.col.n', 'exp.col.what'], rows: r.steps.map((s, i) => ({ cells: [String(i + 1), `@exp.step.${s}`] })) },
    };
  },
};

export function mistakes(i: { consoleEdit: boolean; stateRm: boolean; stateInGit: boolean; forceUnlock: boolean }) {
  const ev: NonNullable<Outcome['events']> = [];
  let add = 0;
  let change = 0;
  if (i.consoleEdit) { change += 1; ev.push({ key: 'break.event.drift', tone: 'warn' }); }
  if (i.stateRm) { add += 1; ev.push({ key: 'break.event.orphan', tone: 'bad' }); }
  if (i.stateInGit) ev.push({ key: 'break.event.secret', tone: 'bad' });
  if (i.forceUnlock) ev.push({ key: 'break.event.corrupt', tone: 'bad' });
  if (!ev.length) ev.push({ key: 'break.event.clean', tone: 'ok' });
  const key = i.stateRm || i.stateInGit || i.forceUnlock ? 'damaged' : i.consoleEdit ? 'drift' : 'clean';
  return { add, change, key, events: ev };
}

export const BREAK_IT: PanelModel = {
  testId: 'tfstate-break',
  controls: [
    { kind: 'toggle', id: 'consoleEdit', labelKey: 'break.consoleEdit', initial: false },
    { kind: 'toggle', id: 'stateRm', labelKey: 'break.stateRm', initial: false },
    { kind: 'toggle', id: 'stateInGit', labelKey: 'break.stateInGit', initial: false },
    { kind: 'toggle', id: 'forceUnlock', labelKey: 'break.forceUnlock', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = mistakes({ consoleEdit: x.consoleEdit as boolean, stateRm: x.stateRm as boolean, stateInGit: x.stateInGit as boolean, forceUnlock: x.forceUnlock as boolean });
    return {
      status: r.key === 'clean' ? 'ok' : r.key === 'drift' ? 'busy' : 'overloaded',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.add', value: String(r.add), ...(r.add ? { tone: 'bad' as const } : {}) },
        { labelKey: 'break.m.change', value: String(r.change), ...(r.change ? { tone: 'warn' as const } : {}) },
      ],
      events: r.events,
    };
  },
};
