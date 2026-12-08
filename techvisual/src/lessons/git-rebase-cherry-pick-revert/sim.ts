/** Four ways to move or undo commits, and which of them rewrite history. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type Cmd = 'merge' | 'rebase' | 'cherry' | 'revert';

/**
 * main: A-B-C. feature (from B): D-E.
 * merge: on main, git merge feature. rebase: on feature, git rebase main. cherry: on main, git cherry-pick E. revert: on main, git revert C.
 */
export function apply(cmd: Cmd, shared: boolean) {
  const spec = {
    merge: { created: 1, rewritten: 0, shape: 'branched' as const },
    rebase: { created: 2, rewritten: 2, shape: 'linear' as const },
    cherry: { created: 1, rewritten: 0, shape: 'linear' as const },
    revert: { created: 1, rewritten: 0, shape: 'linear' as const },
  }[cmd];
  const unsafe = spec.rewritten > 0 && shared;
  return { ...spec, unsafe, key: unsafe ? 'rebaseShared' : cmd };
}

export const EXPERIMENT: PanelModel = {
  testId: 'rebase-exp',
  controls: [
    { kind: 'choice', id: 'cmd', labelKey: 'exp.cmd', options: (['merge', 'rebase', 'cherry', 'revert'] as const).map((v) => ({ value: v, labelKey: `exp.cmd.${v}` })), initial: 'rebase' },
    { kind: 'toggle', id: 'shared', labelKey: 'exp.shared', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = apply(x.cmd as Cmd, x.shared as boolean);
    return {
      status: r.unsafe ? 'overloaded' : 'ok',
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.created', value: r.created },
        { labelKey: 'exp.m.rewritten', value: r.rewritten, ...(r.rewritten ? { tone: 'warn' as const } : {}) },
        { labelKey: 'exp.m.shape', value: `@exp.shape.${r.shape}` },
        { labelKey: 'exp.m.safe', value: r.unsafe ? '@exp.no' : '@exp.yes', tone: r.unsafe ? 'bad' : 'ok' },
      ],
    };
  },
};

export type Push = 'normal' | 'force' | 'lease';

/** You rebased feature and push it. Maybe a teammate pushed a commit to feature since you last fetched. */
export function pushAfterRebase(p: Push, teammatePushed: boolean) {
  if (p === 'normal') return { result: 'rejected' as const, lost: 0, key: 'rejected' };
  if (p === 'lease' && teammatePushed) return { result: 'refused' as const, lost: 0, key: 'leaseRefused' };
  if (p === 'force' && teammatePushed) return { result: 'overwritten' as const, lost: 1, key: 'lost' };
  return { result: 'updated' as const, lost: 0, key: p === 'lease' ? 'leaseOk' : 'forceOk' };
}

export const BREAK_IT: PanelModel = {
  testId: 'rebase-break',
  controls: [
    { kind: 'choice', id: 'push', labelKey: 'break.push', options: (['normal', 'force', 'lease'] as const).map((v) => ({ value: v, labelKey: `break.push.${v}` })), initial: 'force' },
    { kind: 'toggle', id: 'teammate', labelKey: 'break.teammate', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const r = pushAfterRebase(x.push as Push, x.teammate as boolean);
    return {
      status: r.lost ? 'overloaded' : r.result === 'updated' ? 'ok' : 'busy',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.result', value: `@break.result.${r.result}` },
        { labelKey: 'break.m.lost', value: r.lost, tone: r.lost ? 'bad' : 'ok' },
      ],
    };
  },
};
