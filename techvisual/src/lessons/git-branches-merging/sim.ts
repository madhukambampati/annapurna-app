/** Branches as movable pointers, fast-forward versus merge commits, and when merges conflict. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type MergeKind = 'upToDate' | 'fastForward' | 'mergeCommit';

/**
 * feature branched from main; then `ahead` commits were made on feature and `behind` on main.
 * Running `git switch main && git merge feature [--no-ff]`:
 */
export function merge(ahead: number, behind: number, noFf: boolean) {
  const kind: MergeKind = ahead === 0 ? 'upToDate' : behind === 0 && !noFf ? 'fastForward' : 'mergeCommit';
  const added = kind === 'upToDate' ? 0 : ahead + (kind === 'mergeCommit' ? 1 : 0);
  return { kind, added, mainCommits: 2 + behind + added, parents: kind === 'mergeCommit' ? 2 : kind === 'fastForward' ? 1 : 0 };
}

export const EXPERIMENT: PanelModel = {
  testId: 'branch-exp',
  controls: [
    { kind: 'slider', id: 'ahead', labelKey: 'exp.ahead', min: 0, max: 3, step: 1, initial: 2 },
    { kind: 'slider', id: 'behind', labelKey: 'exp.behind', min: 0, max: 3, step: 1, initial: 1 },
    { kind: 'toggle', id: 'noFf', labelKey: 'exp.noFf', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = merge(x.ahead as number, x.behind as number, x.noFf as boolean);
    return {
      status: r.kind === 'upToDate' ? 'busy' : 'ok',
      statusKey: `exp.status.${r.kind}`,
      vars: { ahead: x.ahead as number, behind: x.behind as number },
      metrics: [
        { labelKey: 'exp.m.kind', value: `@exp.kind.${r.kind}` },
        { labelKey: 'exp.m.added', value: r.added },
        { labelKey: 'exp.m.mergeCommit', value: r.kind === 'mergeCommit' ? '@exp.yes' : '@exp.no' },
        { labelKey: 'exp.m.main', value: r.mainCommits },
      ],
    };
  },
};

export type Edit = 'none' | 't10' | 't30' | 'retries';

/** config.yml starts as timeout: 20, retries: 3. Each branch may change one line. */
export function threeWay(mainEdit: Edit, featureEdit: Edit) {
  const apply = (e: Edit) => ({ timeout: e === 't10' ? '10' : e === 't30' ? '30' : '20', retries: e === 'retries' ? '5' : '3' });
  const base = apply('none');
  const ours = apply(mainEdit);
  const theirs = apply(featureEdit);
  const lines = (['timeout', 'retries'] as const).map((k) => {
    const o = ours[k], t = theirs[k], b = base[k];
    // Three-way merge: a line changed on only one side takes that side; changed the same way on both is fine.
    if (o === t) return { key: k, value: o, conflict: false };
    if (o === b) return { key: k, value: t, conflict: false };
    if (t === b) return { key: k, value: o, conflict: false };
    return { key: k, value: `${o} / ${t}`, conflict: true };
  });
  return { lines, conflicts: lines.filter((l) => l.conflict).length };
}

export const BREAK_IT: PanelModel = {
  testId: 'branch-break',
  controls: [
    { kind: 'choice', id: 'main', labelKey: 'break.main', options: (['none', 't10', 't30', 'retries'] as const).map((v) => ({ value: v, labelKey: `break.edit.${v}` })), initial: 't10' },
    { kind: 'choice', id: 'feature', labelKey: 'break.feature', options: (['none', 't10', 't30', 'retries'] as const).map((v) => ({ value: v, labelKey: `break.edit.${v}` })), initial: 't30' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = threeWay(x.main as Edit, x.feature as Edit);
    const changed = x.main !== 'none' || x.feature !== 'none';
    const key = r.conflicts ? 'conflict' : x.main !== 'none' && x.main === x.feature ? 'same' : changed ? 'clean' : 'nothing';
    return {
      status: r.conflicts ? 'overloaded' : 'ok',
      statusKey: `break.status.${key}`,
      metrics: [
        { labelKey: 'break.m.conflicts', value: r.conflicts, tone: r.conflicts ? 'bad' : 'ok' },
        { labelKey: 'break.m.result', value: r.conflicts ? '@break.r.stopped' : '@break.r.merged' },
      ],
      table: {
        headKeys: ['break.h.line', 'break.h.base', 'break.h.after'],
        rows: r.lines.map((l) => ({ cells: [l.key, l.key === 'timeout' ? '20' : '3', l.conflict ? '@break.conflictCell' : l.value], ...(l.conflict ? { tone: 'bad' as const } : {}) })),
      },
    };
  },
};
