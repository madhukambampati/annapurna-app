/** Git's three areas (working directory, staging area, commits) and why commit ids depend on history. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type Add = 'none' | 'app' | 'all';

/** What git add then git commit leaves where. Files: app.py and README.md. */
export function stageAndCommit(editApp: boolean, editReadme: boolean, add: Add, commit: boolean) {
  const edited = [...(editApp ? ['app.py'] : []), ...(editReadme ? ['README.md'] : [])];
  const staged = add === 'none' ? [] : add === 'app' ? edited.filter((f) => f === 'app.py') : edited;
  const committed = commit ? staged : [];
  const notStaged = edited.filter((f) => !staged.includes(f));
  const key =
    edited.length === 0 ? 'noEdits'
    : commit && staged.length === 0 ? 'nothing'
    : !commit ? (staged.length ? 'staged' : 'unstaged')
    : notStaged.length ? 'partial' : 'all';
  return { edited, staged, committed, notStaged, waiting: commit ? [] : staged, key };
}

const list = (files: string[]) => (files.length ? files.join(', ') : '@exp.none');

export const EXPERIMENT: PanelModel = {
  testId: 'git-exp',
  controls: [
    { kind: 'toggle', id: 'editApp', labelKey: 'exp.editApp', initial: true },
    { kind: 'toggle', id: 'editReadme', labelKey: 'exp.editReadme', initial: true },
    { kind: 'choice', id: 'add', labelKey: 'exp.add', options: (['none', 'app', 'all'] as const).map((v) => ({ value: v, labelKey: `exp.add.${v}` })), initial: 'app' },
    { kind: 'toggle', id: 'commit', labelKey: 'exp.commit', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const r = stageAndCommit(x.editApp as boolean, x.editReadme as boolean, x.add as Add, x.commit as boolean);
    return {
      status: r.key === 'nothing' ? 'overloaded' : r.key === 'partial' ? 'busy' : 'ok',
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.committed', value: list(r.committed), ...(r.committed.length ? { tone: 'ok' as const } : {}) },
        { labelKey: 'exp.m.waiting', value: list(r.waiting) },
        { labelKey: 'exp.m.notStaged', value: list(r.notStaged), ...(r.notStaged.length ? { tone: 'warn' as const } : {}) },
      ],
    };
  },
};

/** 32-bit FNV-1a, shown as 7 hex characters: a stand-in for Git's SHA-1/SHA-256 object ids. */
export function shortHash(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0').slice(0, 7);
}

export const MESSAGES = ['Add login page', 'Add tests', 'Fix login bug', 'Update README'] as const;

/** Each commit's id covers its content, message and parent id, so it is a fingerprint of the whole history up to it. */
export function history(messages: readonly string[]): string[] {
  const ids: string[] = [];
  messages.forEach((m, i) => ids.push(shortHash(`${i ? ids[i - 1] : 'root'}|${m}|tree${i}`)));
  return ids;
}

/** Edit the message of commit `changed` (0-based) and see which ids change. */
export function rewrite(changed: number | null) {
  const before = history(MESSAGES);
  const after = history(MESSAGES.map((m, i) => (i === changed ? `${m} (edited)` : m)));
  return before.map((b, i) => ({ before: b, after: after[i]!, changed: b !== after[i] }));
}

export const BREAK_IT: PanelModel = {
  testId: 'git-break',
  controls: [
    { kind: 'choice', id: 'edit', labelKey: 'break.edit', options: (['none', '0', '1', '2', '3'] as const).map((v) => ({ value: v, labelKey: `break.edit.${v}` })), initial: '1' },
    { kind: 'toggle', id: 'pushed', labelKey: 'break.pushed', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const edit = x.edit === 'none' ? null : Number(x.edit);
    const rows = rewrite(edit);
    const n = rows.filter((r) => r.changed).length;
    const pushed = x.pushed as boolean;
    const key = n === 0 ? 'same' : pushed ? 'shared' : 'local';
    return {
      status: key === 'shared' ? 'overloaded' : 'ok',
      statusKey: `break.status.${key}`,
      vars: { n },
      metrics: [
        { labelKey: 'break.m.changed', value: n, ...(n ? { tone: 'warn' as const } : {}) },
        { labelKey: 'break.m.push', value: key === 'shared' ? '@break.push.rejected' : n ? '@break.push.local' : '@break.push.ok', ...(key === 'shared' ? { tone: 'bad' as const } : {}) },
      ],
      table: {
        headKeys: ['break.h.commit', 'break.h.before', 'break.h.after'],
        rows: rows.map((r, i) => ({ cells: [`@break.edit.${i}`, r.before, r.after], ...(r.changed ? { tone: 'warn' as const } : {}) })),
      },
    };
  },
};
