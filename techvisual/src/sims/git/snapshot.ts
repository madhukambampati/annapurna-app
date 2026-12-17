import { storage, STORAGE_KEYS, type SafeStorage } from '../../lib/storage';
import { MAX_HISTORY, MAX_LINE_LENGTH, MAX_OUTPUT_LINES, type TerminalState } from '../../platform/terminal/terminal';
import { hashAt, initialGit, MAX_BRANCHES, MAX_COMMITS, MAX_FILE_LENGTH, validBranch, type GitWorld } from './git';

// Keep this workspace out of progress backups. Restored strings are inert
// display data, never commands to replay or markup to interpret.
const MAX_RECORD = 768 * 1024;
const MAX_TRANSCRIPT = 64 * 1024;
const files = ['README.md', 'config.py', 'price.py'];
const events = new Set(['reset', 'status', 'log', 'log-all', 'branch-commit', 'merged', 'merged-both', 'conflict',
  'merge-clean', 'reverted-bad', 'force-refused', 'push-rejected', 'pushed-revert', 'took-ours', 'took-theirs', 'edited-both']);
const record = (v: unknown, fields?: number): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v) && (fields === undefined || Object.keys(v).length === fields);
const text = (v: unknown, max: number): v is string => typeof v === 'string' && v.length <= max && !v.includes('\0');
const knownFiles = (v: unknown) => record(v, files.length) && files.every(name => text(v[name], MAX_FILE_LENGTH));

function validWorld(w: unknown): w is GitWorld {
  if (!record(w, 9) || !knownFiles(w.index) || !knownFiles(w.work) || !record(w.commits)) return false;
  const { seq, commits, branches, origin, merging } = w;
  if (typeof seq !== 'number' || !Number.isInteger(seq) || seq < 0 || seq > MAX_COMMITS) return false;
  const seed = initialGit();
  const known = new Set(Object.keys(seed.commits));
  if (Object.keys(commits).length !== known.size + seq) return false;
  for (const id of known) {
    if (JSON.stringify(commits[id]) !== JSON.stringify(seed.commits[id])) return false;
  }
  // Requiring earlier, known parents excludes missing references and cycles.
  for (let n = 0; n < seq; n++) {
    const id = hashAt(n);
    const c = commits[id];
    if (!record(c, 4) || c.hash !== id || !text(c.msg, 1024) || !c.msg || !knownFiles(c.files) ||
        !Array.isArray(c.parents) || c.parents.length < 1 || c.parents.length > 2 ||
        !c.parents.every(parent => known.has(parent))) return false;
    known.add(id);
  }
  for (const refs of [branches, origin]) {
    if (!record(refs) || !Object.hasOwn(refs, 'main') || !Object.hasOwn(refs, 'feature/discount') ||
        Object.keys(refs).length > MAX_BRANCHES || !Object.entries(refs).every(([name, id]) =>
          validBranch(name) && typeof id === 'string' && known.has(id))) return false;
  }
  if (!record(branches) || !text(w.head, 100) || !Object.hasOwn(branches, w.head)) return false;
  if (merging !== null && (!record(merging, 3) || !text(merging.theirs, 16) || !known.has(merging.theirs) ||
      !text(merging.branch, MAX_LINE_LENGTH) || !merging.branch || !Array.isArray(merging.conflicts) ||
      merging.conflicts.length > files.length || !merging.conflicts.every(f => files.includes(f)))) return false;
  return Array.isArray(w.events) && w.events.length <= events.size + known.size + files.length &&
    w.events.every(e => typeof e === 'string' && (events.has(e) || (e.startsWith('cat:') && files.includes(e.slice(4))) ||
      (e.startsWith('show:') && known.has(e.slice(5)))));
}

function validTerminal(t: unknown): t is TerminalState {
  if (!record(t, 2) || !Array.isArray(t.history) || !Array.isArray(t.lines) ||
      t.history.length > MAX_HISTORY || t.lines.length > MAX_OUTPUT_LINES) return false;
  let remaining = MAX_TRANSCRIPT;
  return t.history.every(s => text(s, MAX_LINE_LENGTH)) && t.lines.every(line => {
    if (!record(line, 2) || !text(line.text, MAX_FILE_LENGTH) ||
        (line.kind !== 'input' && line.kind !== 'output' && line.kind !== 'error')) return false;
    remaining -= line.text.length;
    return remaining >= 0;
  });
}

export function restoreGit(raw: string | null): { world: GitWorld; term: TerminalState } | 'invalid' | undefined {
  if (raw === null) return;
  if (raw.length > MAX_RECORD) return 'invalid';
  try {
    const data: unknown = JSON.parse(raw);
    if (record(data, 3) && data.version === 1 && validWorld(data.world) && validTerminal(data.term)) {
      return { world: data.world, term: data.term };
    }
  } catch { /* Invalid JSON or deeply nested, untrusted input. */ }
  return 'invalid';
}

export function gitSnapshot(store: SafeStorage = storage) {
  return {
    restore: () => restoreGit(store.get(STORAGE_KEYS.git)),
    clear: () => store.remove(STORAGE_KEYS.git),
    save(world: GitWorld, term: TerminalState) {
      const history = term.history.filter(line => text(line, MAX_LINE_LENGTH)).slice(-MAX_HISTORY);
      const lines = [];
      let remaining = MAX_TRANSCRIPT;
      for (let i = term.lines.length - 1; i >= 0 && lines.length < MAX_OUTPUT_LINES; i--) {
        const line = term.lines[i]!;
        if (!text(line.text, MAX_FILE_LENGTH) || line.text.length > remaining) break;
        remaining -= line.text.length;
        lines.push(line);
      }
      const raw = JSON.stringify({ version: 1, world, term: { history, lines: lines.reverse() } });
      return raw.length <= MAX_RECORD && store.set(STORAGE_KEYS.git, raw);
    },
  };
}
