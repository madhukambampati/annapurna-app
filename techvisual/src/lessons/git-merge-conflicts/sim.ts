/** Resolving a textual conflict correctly, and the conflicts Git cannot see. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type Resolution = 'ours' | 'theirs' | 'combine' | 'markers';

/**
 * main lowered the timeout to 10 (requests were hanging); feature set it to 30 and added retries: 3 on the same lines.
 * The right result keeps both intentions: timeout 10, retries 3.
 */
export function resolve(r: Resolution, runTests: boolean) {
  const keepsMain = r === 'ours' || r === 'combine';
  const keepsFeature = r === 'theirs' || r === 'combine';
  const valid = r !== 'markers';
  const correct = r === 'combine';
  const caught = !correct && runTests;
  return { keepsMain, keepsFeature, valid, correct, caught, key: correct ? 'combine' : caught ? 'caught' : r };
}

export const EXPERIMENT: PanelModel = {
  testId: 'conflict-exp',
  controls: [
    { kind: 'choice', id: 'r', labelKey: 'exp.r', options: (['ours', 'theirs', 'combine', 'markers'] as const).map((v) => ({ value: v, labelKey: `exp.r.${v}` })), initial: 'ours' },
    { kind: 'toggle', id: 'tests', labelKey: 'exp.tests', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = resolve(x.r as Resolution, x.tests as boolean);
    return {
      status: r.correct ? 'ok' : r.caught ? 'busy' : 'overloaded',
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.main', value: r.keepsMain ? '@exp.kept' : '@exp.lost', tone: r.keepsMain ? 'ok' : 'bad' },
        { labelKey: 'exp.m.feature', value: r.keepsFeature ? '@exp.kept' : '@exp.lost', tone: r.keepsFeature ? 'ok' : 'bad' },
        { labelKey: 'exp.m.valid', value: r.valid ? '@exp.yes' : '@exp.no', tone: r.valid ? 'ok' : 'bad' },
      ],
    };
  },
};

export type CiScope = 'branch' | 'merged';

/**
 * Semantic conflict: main renames get_user() to fetch_user(); feature adds a new call to get_user() in another file.
 * The files never overlap, so git merges cleanly, but the result does not run.
 */
export function semantic(rename: boolean, newCall: boolean, ci: CiScope) {
  const broken = rename && newCall;
  const caught = broken && ci === 'merged';
  return { textConflict: false, broken, caught, key: !broken ? 'fine' : caught ? 'caught' : 'mainBroken' };
}

export const BREAK_IT: PanelModel = {
  testId: 'conflict-break',
  controls: [
    { kind: 'toggle', id: 'rename', labelKey: 'break.rename', initial: true },
    { kind: 'toggle', id: 'call', labelKey: 'break.call', initial: true },
    { kind: 'choice', id: 'ci', labelKey: 'break.ci', options: [{ value: 'branch', labelKey: 'break.ci.branch' }, { value: 'merged', labelKey: 'break.ci.merged' }], initial: 'branch' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = semantic(x.rename as boolean, x.call as boolean, x.ci as CiScope);
    return {
      status: r.key === 'mainBroken' ? 'overloaded' : r.key === 'caught' ? 'busy' : 'ok',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.git', value: '@break.clean' },
        { labelKey: 'break.m.main', value: r.broken && !r.caught ? '@break.broken' : '@break.works', tone: r.broken && !r.caught ? 'bad' : 'ok' },
      ],
    };
  },
};
