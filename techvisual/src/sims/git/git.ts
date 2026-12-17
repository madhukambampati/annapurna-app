/**
 * Git lab: a small repository with a shared main branch, a feature branch
 * that conflicts with main, and a bad commit already pushed to origin. Commits
 * are whole-file snapshots; merges compare each file with the common ancestor.
 */
import { parseArgs, unknownFlagLines } from '../../platform/terminal/terminal';
import { fail, flagsOnlyError, has, note, ok, unknownCommand } from '../shared/kit';
import { withCommandHelp } from '../shared/commandHelp';
import type { LabSim, LabStep } from '../shared/labSim';

type Files = Record<string, string>;

export interface Commit {
  hash: string;
  msg: string;
  parents: string[];
  files: Files;
}

export interface GitWorld {
  commits: Record<string, Commit>;
  branches: Record<string, string>;
  head: string;
  work: Files;
  index: Files;
  merging: { theirs: string; branch: string; conflicts: string[] } | null;
  origin: Record<string, string>;
  seq: number;
  events: string[];
}

const PRICE_BASE = ['def total(items):', '    subtotal = sum(i.price for i in items)', '    return subtotal'].join('\n');
const PRICE_TAX = ['def total(items):', '    subtotal = sum(i.price for i in items)', '    return round(subtotal * 1.20, 2)'].join('\n');
const PRICE_DISCOUNT = ['def total(items):', '    subtotal = sum(i.price for i in items)', '    if subtotal > 100:', '        subtotal = subtotal * 0.9', '    return subtotal'].join('\n');
export const PRICE_BOTH = ['def total(items):', '    subtotal = sum(i.price for i in items)', '    if subtotal > 100:', '        subtotal = subtotal * 0.9', '    return round(subtotal * 1.20, 2)'].join('\n');
const README = '# Shop\nRun the shop with: python3 app.py';
const CONFIG = 'CURRENCY = "GBP"\nTAX_RATE = 0.20';
const CONFIG_BAD = 'CURRENCY = "XXX"  # testing only\nTAX_RATE = 0.20';
export const BAD = 'e4d2a91';
const HASHES = ['3b8f0c2', '9a41d7e', '7c03b55', '1f6e2d8', 'b52a0c9', 'd9e1f40', '60c7a3b', 'aa3f915', '2e7d0b6', 'c81f5a2', '5f0e3c7', '8d2b6e1', '0b9a4f3', 'f3c2d18', '47e9b0a', 'ce15a76'];

export function initialGit(): GitWorld {
  const c1: Commit = { hash: 'a1c3f07', msg: 'Initial shop checkout', parents: [], files: { 'README.md': README, 'price.py': PRICE_BASE, 'config.py': CONFIG } };
  const c2: Commit = { hash: '5d90b2e', msg: 'Add 20% tax to the order total', parents: [c1.hash], files: { ...c1.files, 'price.py': PRICE_TAX } };
  const c3: Commit = { hash: BAD, msg: 'Switch currency for a test', parents: [c2.hash], files: { ...c2.files, 'config.py': CONFIG_BAD } };
  const f1: Commit = { hash: '8e17c4d', msg: 'Apply 10% discount over 100', parents: [c1.hash], files: { ...c1.files, 'price.py': PRICE_DISCOUNT } };
  const commits = Object.fromEntries([c1, c2, c3, f1].map((c) => [c.hash, c]));
  return { commits, branches: { main: c3.hash, 'feature/discount': f1.hash }, head: 'main', work: { ...c3.files }, index: { ...c3.files }, merging: null, origin: { main: c3.hash, 'feature/discount': f1.hash }, seq: 0, events: [] };
}

const tip = (w: GitWorld) => w.commits[w.branches[w.head]!]!;
export const hashAt = (seq: number) => HASHES[seq % HASHES.length]! + (seq >= HASHES.length ? String(seq) : '');
export const MAX_BRANCHES = 32;
export const MAX_COMMITS = 64;
export const MAX_FILE_LENGTH = 8192;

/** Branch names double as keys in the simulator's branch and origin maps. */
export function validBranch(name: string): boolean {
  return name.length <= 100 && /^[\w][\w./-]*$/.test(name) && name !== 'HEAD' &&
    !Object.hasOwn(Object.prototype, name) && !name.includes('..') && !name.endsWith('.') &&
    name.split('/').every(part => part.length > 0 && !part.startsWith('.') && !part.endsWith('.lock'));
}

export function ancestors(w: GitWorld, hash: string): Set<string> {
  const seen = new Set<string>();
  const stack = [hash];
  while (stack.length) {
    const h = stack.pop()!;
    if (seen.has(h)) continue;
    seen.add(h);
    stack.push(...(w.commits[h]?.parents ?? []));
  }
  return seen;
}

function mergeBase(w: GitWorld, a: string, b: string): string {
  const A = ancestors(w, a);
  // Walk b's history breadth-first; the first commit also in A is the base.
  const queue = [b];
  const seen = new Set<string>();
  while (queue.length) {
    const h = queue.shift()!;
    if (A.has(h)) return h;
    if (seen.has(h)) continue;
    seen.add(h);
    queue.push(...w.commits[h]!.parents);
  }
  return a;
}

function resolveRef(w: GitWorld, ref: string): string | undefined {
  if (Object.hasOwn(w.branches, ref)) return w.branches[ref];
  if (ref === 'HEAD') return w.branches[w.head];
  if (ref.startsWith('origin/')) return Object.hasOwn(w.origin, ref.slice(7)) ? w.origin[ref.slice(7)] : undefined;
  const m = /^HEAD~(\d+)$/.exec(ref);
  if (m) {
    const depth = Number(m[1]);
    if (depth >= Object.keys(w.commits).length) return;
    let h: string | undefined = w.branches[w.head];
    for (let i = 0; i < depth && h; i++) h = w.commits[h]?.parents[0];
    return h;
  }
  return Object.keys(w.commits).find((h) => ref.length >= 4 && h.startsWith(ref));
}

function conflictText(base: string, ours: string, theirs: string, branch: string): string {
  const [o, t] = [ours.split('\n'), theirs.split('\n')];
  let pre = 0;
  while (pre < o.length && pre < t.length && o[pre] === t[pre]) pre++;
  let suf = 0;
  while (suf < o.length - pre && suf < t.length - pre && o[o.length - 1 - suf] === t[t.length - 1 - suf]) suf++;
  void base;
  return [...o.slice(0, pre), '<<<<<<< HEAD', ...o.slice(pre, o.length - suf), '=======', ...t.slice(pre, t.length - suf), `>>>>>>> ${branch}`, ...o.slice(o.length - suf)].join('\n');
}
const hasMarkers = (s: string | undefined) => !!s && s.includes('<<<<<<<');

function changes(w: GitWorld) {
  const head = tip(w).files;
  const staged = Object.keys({ ...head, ...w.index }).filter((f) => head[f] !== w.index[f]);
  const unstaged = Object.keys({ ...w.index, ...w.work }).filter((f) => w.index[f] !== w.work[f]);
  return { staged, unstaged };
}

function status(w: GitWorld): string[] {
  const { staged, unstaged } = changes(w);
  const lines = [`On branch ${w.head}`];
  const ahead = w.origin[w.head] && w.origin[w.head] !== w.branches[w.head] ? ancestors(w, w.branches[w.head]!).has(w.origin[w.head]!) : false;
  if (ahead) lines.push(`Your branch is ahead of 'origin/${w.head}'. (use "git push" to publish your local commits)`);
  else if (w.origin[w.head] === w.branches[w.head]) lines.push(`Your branch is up to date with 'origin/${w.head}'.`);
  if (w.merging) {
    lines.push('You have unmerged paths.', '  (fix conflicts and run "git commit")', '  (use "git merge --abort" to abort the merge)');
    if (w.merging.conflicts.length) lines.push('', 'Unmerged paths:', '  (use "git add <file>..." to mark resolution)', ...w.merging.conflicts.map((f) => `\tboth modified:   ${f}`));
  }
  const stagedOnly = staged.filter((f) => !w.merging?.conflicts.includes(f));
  if (stagedOnly.length) lines.push('', 'Changes to be committed:', ...stagedOnly.map((f) => `\tmodified:   ${f}`));
  const unst = unstaged.filter((f) => !w.merging?.conflicts.includes(f));
  if (unst.length) lines.push('', 'Changes not staged for commit:', '  (use "git add <file>..." to update what will be committed)', ...unst.map((f) => `\tmodified:   ${f}`));
  if (!w.merging && !staged.length && !unstaged.length) lines.push('nothing to commit, working tree clean');
  return lines;
}

function log(w: GitWorld, argv: string[]): LabStep<GitWorld> {
  const all = argv.includes('--all');
  const starts = all ? [...Object.values(w.branches)] : [w.branches[w.head]!];
  const set = new Set<string>();
  for (const s of starts) ancestors(w, s).forEach((h) => set.add(h));
  // Newest first: order by creation (initial commits, then seq order).
  const order = Object.keys(w.commits);
  const list = order.filter((h) => set.has(h)).reverse();
  const labels = (h: string) => {
    const names = [
      ...Object.entries(w.branches).filter(([, v]) => v === h).map(([b]) => (b === w.head ? `HEAD -> ${b}` : b)),
      ...Object.entries(w.origin).filter(([, v]) => v === h).map(([b]) => `origin/${b}`),
    ];
    return names.length ? ` (${names.join(', ')})` : '';
  };
  const graph = argv.includes('--graph');
  const lines = list.map((h) => {
    const c = w.commits[h]!;
    return `${graph ? (c.parents.length > 1 ? '*   ' : '* ') : ''}${h}${labels(h)} ${c.msg}`;
  });
  let world = note(w, 'log');
  if (all) world = note(world, 'log-all');
  return ok(world, argv.includes('--oneline') || graph ? lines : list.flatMap((h) => [`commit ${h}${labels(h)}`, `    ${w.commits[h]!.msg}`, '']));
}

function commit(w: GitWorld, argv: string[]): LabStep<GitWorld> {
  const { flags, positional, unknown } = parseArgs(argv.slice(2), ['m', 'message'], ['a', 'all']);
  if (unknown.length) return fail(w, unknownFlagLines('git commit', unknown, ['m', 'message', 'a', 'all']));
  if (positional.length || flags.m === true || flags.message === true || (flags.m && flags.message) ||
      typeof flags.a === 'string' || typeof flags.all === 'string') {
    return fail(w, ['usage: git commit [-a] -m "message". Put the entire message in quotes.']);
  }
  const msg = flags.m ?? flags.message;
  const all = !!(flags.a || flags.all);
  let index = w.index;
  if (all) index = { ...w.work };
  if (w.merging?.conflicts.length) return fail(w, ['error: Committing is not possible because you have unmerged files.', 'hint: Fix them up in the work tree, and then use \'git add <file>\' to mark resolution.']);
  const head = tip(w);
  const changed = Object.keys({ ...head.files, ...index }).some((f) => head.files[f] !== index[f]);
  if (!changed && !w.merging) return fail(w, [`On branch ${w.head}`, 'nothing to commit, working tree clean']);
  const message = msg ?? (w.merging ? `Merge branch '${w.merging.branch}'` : undefined);
  if (!message?.trim()) return fail(w, ['Aborting commit: this lab has no text editor. Use git commit -m "your message".']);
  if (w.seq >= MAX_COMMITS) return fail(w, [`This practice repository allows ${MAX_COMMITS} new commits. Reset the simulation to practise again.`]);
  const hash = hashAt(w.seq);
  const parents = w.merging ? [head.hash, w.merging.theirs] : [head.hash];
  const c: Commit = { hash, msg: message, parents, files: { ...index } };
  let world: GitWorld = { ...w, commits: { ...w.commits, [hash]: c }, branches: { ...w.branches, [w.head]: hash }, index: { ...index }, work: all ? { ...index } : w.work, merging: null, seq: w.seq + 1 };
  if (w.head !== 'main' && w.head !== 'feature/discount' && head.files['README.md'] !== index['README.md']) world = note(world, 'branch-commit');
  if (w.merging && w.head === 'main') {
    world = note(world, 'merged');
    if (index['price.py'] === PRICE_BOTH) world = note(world, 'merged-both');
  }
  const changedFiles = Object.keys({ ...head.files, ...index }).filter((f) => head.files[f] !== index[f]).length;
  return ok(world, [`[${w.head} ${hash}] ${message}`, ` ${changedFiles} file${changedFiles === 1 ? '' : 's'} changed`]);
}

function merge(w: GitWorld, argv: string[]): LabStep<GitWorld> {
  if (argv.length !== 3) return fail(w, ['usage: git merge <branch> or git merge --abort']);
  if (argv.includes('--abort')) {
    if (!w.merging) return fail(w, ['fatal: There is no merge to abort (MERGE_HEAD missing).']);
    const files = tip(w).files;
    return ok({ ...w, merging: null, work: { ...files }, index: { ...files } }, []);
  }
  if (w.merging) return fail(w, ['error: Merging is not possible because you have unmerged files.']);
  const branch = argv[2];
  const theirs = branch ? resolveRef(w, branch) : undefined;
  if (!branch || !theirs) return fail(w, [`merge: ${branch ?? ''} - not something we can merge`]);
  const { staged, unstaged } = changes(w);
  if (staged.length || unstaged.length) return fail(w, ['error: Your local changes to the following files would be overwritten by merge:', ...[...staged, ...unstaged].map((f) => `\t${f}`), 'Please commit your changes or stash them before you merge.']);
  const ours = w.branches[w.head]!;
  if (ancestors(w, ours).has(theirs)) return ok(w, ['Already up to date.']);
  if (ancestors(w, theirs).has(ours)) {
    const files = w.commits[theirs]!.files;
    return ok({ ...w, branches: { ...w.branches, [w.head]: theirs }, work: { ...files }, index: { ...files } }, [`Updating ${ours}..${theirs}`, 'Fast-forward']);
  }
  const base = w.commits[mergeBase(w, ours, theirs)]!.files;
  const [o, t] = [w.commits[ours]!.files, w.commits[theirs]!.files];
  const result: Files = {};
  const conflicts: string[] = [];
  for (const f of Object.keys({ ...o, ...t })) {
    if (o[f] === t[f]) result[f] = o[f]!;
    else if (o[f] === base[f]) result[f] = t[f]!;
    else if (t[f] === base[f]) result[f] = o[f]!;
    else {
      result[f] = conflictText(base[f] ?? '', o[f] ?? '', t[f] ?? '', branch);
      conflicts.push(f);
    }
  }
  const world = note({ ...w, work: result, index: Object.fromEntries(Object.entries(result).map(([f, v]) => [f, conflicts.includes(f) ? o[f]! : v])), merging: { theirs, branch, conflicts } }, conflicts.length ? 'conflict' : 'merge-clean');
  if (!conflicts.length) return commit(world, ['git', 'commit', '-m', `Merge branch '${branch}'`]);
  return ok(world, [...conflicts.map((f) => `Auto-merging ${f}`), ...conflicts.map((f) => `CONFLICT (content): Merge conflict in ${f}`), 'Automatic merge failed; fix conflicts and then commit the result.']);
}

function revert(w: GitWorld, argv: string[]): LabStep<GitWorld> {
  const ref = argv.slice(2).find((a) => !a.startsWith('-'));
  const h = ref ? resolveRef(w, ref) : undefined;
  if (!h) return fail(w, [`fatal: bad revision '${ref ?? ''}'`]);
  if (!ancestors(w, w.branches[w.head]!).has(h)) return fail(w, [`error: commit ${h} is not on ${w.head}`]);
  const c = w.commits[h]!;
  if (c.parents.length !== 1) return fail(w, [`error: commit ${h} is a merge but no -m option was given. (Reverting merges is outside this lab.)`]);
  const parent = w.commits[c.parents[0]!]!.files;
  const files = { ...tip(w).files };
  for (const f of Object.keys({ ...c.files, ...parent })) if (c.files[f] !== parent[f]) files[f] = parent[f]!;
  const { staged, unstaged } = changes(w);
  if (staged.length || unstaged.length) return fail(w, ['error: your local changes would be overwritten by revert.', 'hint: commit your changes or stash them to proceed.']);
  const msg = `Revert "${c.msg}"`;
  const r = commit({ ...w, index: files, work: files }, ['git', 'commit', '-m', msg]);
  if (r.error) return r;
  const world = h === BAD ? note(r.world, 'reverted-bad') : r.world;
  return ok(world, r.lines);
}

function push(w: GitWorld, argv: string[]): LabStep<GitWorld> {
  const { positional, unknown } = parseArgs(argv.slice(2), [], ['force', 'f', 'force-with-lease']);
  if (unknown.length) return fail(w, unknownFlagLines('git push', unknown, ['force', 'f', 'force-with-lease']));
  if (positional.length > 2 || (positional.length === 2 && positional[0] !== 'origin')) {
    return fail(w, ['usage: git push [origin [branch]]']);
  }
  const branch = (positional[0] === 'origin' ? positional[1] : positional[0]) ?? w.head;
  const local = Object.hasOwn(w.branches, branch) ? w.branches[branch] : undefined;
  if (!local) return fail(w, [`error: src refspec ${branch} does not match any`]);
  if (argv.includes('--force') || argv.includes('-f') || argv.includes('--force-with-lease')) {
    if (branch === 'main') return fail(note(w, 'force-refused'), ['remote: error: GH006: Protected branch update failed for refs/heads/main.', 'remote: error: Cannot force-push to this branch', ' ! [remote rejected] main -> main (protected branch hook declined)']);
  }
  const remote = w.origin[branch];
  if (remote && !ancestors(w, local).has(remote)) {
    return fail(note(w, 'push-rejected'), [`To github.com:shop/shop.git`, ` ! [rejected]        ${branch} -> ${branch} (non-fast-forward)`, "error: failed to push some refs: the remote has commits your branch no longer contains.", 'hint: main is shared. Rewriting it with reset breaks everyone who pulled. Undo with git revert instead.']);
  }
  if (remote === local) return ok(w, ['Everything up-to-date']);
  let world: GitWorld = { ...w, origin: { ...w.origin, [branch]: local } };
  if (branch === 'main' && has(w, 'reverted-bad') && ancestors(w, local).has(BAD) && w.commits[local]!.files['config.py'] === CONFIG) world = note(world, 'pushed-revert');
  return ok(world, ['To github.com:shop/shop.git', `   ${remote ?? '0000000'}..${local}  ${branch} -> ${branch}`]);
}

function createBranch(w: GitWorld, branch: string, checkout: boolean): LabStep<GitWorld> {
  if (!validBranch(branch)) return fail(w, [`fatal: '${branch}' is not a valid branch name`]);
  if (Object.hasOwn(w.branches, branch)) return fail(w, [`fatal: a branch named '${branch}' already exists`]);
  if (Object.keys(w.branches).length >= MAX_BRANCHES) return fail(w, [`This lab allows up to ${MAX_BRANCHES} branches.`]);
  return ok({ ...w, branches: { ...w.branches, [branch]: w.branches[w.head]! }, head: checkout ? branch : w.head },
    checkout ? [`Switched to a new branch '${branch}'`] : []);
}

function switchTo(w: GitWorld, branch: string, create: boolean): LabStep<GitWorld> {
  if (w.merging) return fail(w, ['error: you need to resolve your current index first']);
  if (create) return createBranch(w, branch, true);
  if (!Object.hasOwn(w.branches, branch)) return fail(w, [`fatal: invalid reference: ${branch}`]);
  const { staged, unstaged } = changes(w);
  const target = w.commits[w.branches[branch]!]!.files;
  const dirty = [...new Set([...staged, ...unstaged])];
  const blocked = dirty.filter((f) => target[f] !== tip(w).files[f]);
  if (blocked.length) return fail(w, ['error: Your local changes to the following files would be overwritten by checkout:', ...blocked.map((f) => `\t${f}`), 'Please commit your changes or stash them before you switch branches.']);
  const work = { ...target };
  const index = { ...target };
  for (const f of dirty) {
    work[f] = w.work[f]!;
    index[f] = w.index[f]!;
  }
  return ok({ ...w, head: branch, work, index }, [`Switched to branch '${branch}'`]);
}

function git(w: GitWorld, argv: string[]): LabStep<GitWorld> {
  const sub = argv[1];
  switch (sub) {
    case undefined:
    case 'help':
      return flagsOnlyError(w, 'git help', argv.slice(2)) ?? ok(w, HELP);
    case 'status':
      return flagsOnlyError(w, 'git status', argv.slice(2)) ?? ok(note(w, 'status'), status(w));
    case 'log':
      return flagsOnlyError(w, 'git log', argv.slice(2), ['all', 'graph', 'oneline']) ?? log(w, argv);
    case 'branch': {
      if (argv.length > 3 || argv[2]?.startsWith('-')) return fail(w, ['usage: git branch [new-name]']);
      if (argv[2]) return createBranch(w, argv[2], false);
      return ok(w, Object.keys(w.branches).map((b) => `${b === w.head ? '*' : ' '} ${b}`));
    }
    case 'switch':
    case 'checkout': {
      const rest = argv.slice(2);
      if (sub === 'checkout' && (rest[0] === '--ours' || rest[0] === '--theirs')) {
        if (rest.length !== (rest[1] === '--' ? 3 : 2)) return fail(w, ['usage: git checkout --ours|--theirs [--] <file>']);
        const f = rest.at(-1);
        if (!w.merging || !f || !w.merging.conflicts.includes(f)) return fail(w, ['error: --ours/--theirs work on a file with a merge conflict']);
        const side = rest[0] === '--ours' ? tip(w).files[f]! : w.commits[w.merging.theirs]!.files[f]!;
        return ok(note({ ...w, work: { ...w.work, [f]: side } }, `took-${rest[0].slice(2)}`), [`Updated 1 path from the index (kept only ${rest[0] === '--ours' ? 'your branch' : w.merging.branch}'s version: the other side's change is dropped)`]);
      }
      const createFlag = sub === 'switch' ? '-c' : '-b';
      if ((rest[0] === '-c' || rest[0] === '-b') && rest[0] !== createFlag) {
        return fail(w, [`error: git ${sub} does not accept ${rest[0]}. To create a branch, use git ${sub} ${createFlag} <branch>.`]);
      }
      const create = rest[0] === createFlag;
      const name = create ? rest[1] : rest[0];
      if (!name || rest.length !== (create ? 2 : 1)) return fail(w, [`usage: git ${sub} [${createFlag}] <branch>`]);
      return switchTo(w, name, create);
    }
    case 'add': {
      const targets = argv.slice(2);
      if (!targets.length) return fail(w, ['Nothing specified, nothing added.']);
      const all = targets.includes('.') || targets.includes('-A') || targets.includes('--all');
      if (all && targets.length !== 1) return fail(w, ['usage: git add <file> or git add .']);
      const files = all ? Object.keys(w.work) : targets;
      let world = w;
      for (const f of files) {
        if (!Object.hasOwn(w.work, f)) return fail(w, [`fatal: pathspec '${f}' did not match any files`]);
        if (hasMarkers(w.work[f])) return fail(w, [`${f} still contains conflict markers (<<<<<<<, =======, >>>>>>>). Edit the file first: in this lab, run edit ${f}.`]);
        world = { ...world, index: { ...world.index, [f]: w.work[f]! } };
        if (world.merging) world = { ...world, merging: { ...world.merging, conflicts: world.merging.conflicts.filter((c) => c !== f) } };
      }
      return ok(world, []);
    }
    case 'commit':
      return commit(w, argv);
    case 'merge':
      return merge(w, argv);
    case 'diff': {
      const error = flagsOnlyError(w, 'git diff', argv.slice(2), ['staged', 'cached']);
      if (error) return error;
      const staged = argv.includes('--staged') || argv.includes('--cached');
      const [a, b] = staged ? [tip(w).files, w.index] : [w.index, w.work];
      const files = Object.keys({ ...a, ...b }).filter((f) => a[f] !== b[f]);
      if (!files.length) return ok(w, []);
      return ok(w, files.flatMap((f) => [`diff --git a/${f} b/${f}`, ...(a[f] ?? '').split('\n').filter((l) => !(b[f] ?? '').split('\n').includes(l)).map((l) => `-${l}`), ...(b[f] ?? '').split('\n').filter((l) => !(a[f] ?? '').split('\n').includes(l)).map((l) => `+${l}`)]));
    }
    case 'show': {
      if (argv.length > 3) return fail(w, ['usage: git show [commit]']);
      const h = resolveRef(w, argv[2] ?? 'HEAD');
      if (!h) return fail(w, [`fatal: bad revision '${argv[2]}'`]);
      const c = w.commits[h]!;
      const parent = c.parents[0] ? w.commits[c.parents[0]]!.files : {};
      const files = Object.keys({ ...c.files, ...parent }).filter((f) => c.files[f] !== parent[f]);
      return ok(note(w, `show:${h}`), [`commit ${h}`, `    ${c.msg}`, '', ...files.flatMap((f) => [`--- a/${f}`, `+++ b/${f}`, ...(parent[f] ?? '').split('\n').filter((l) => !c.files[f]!.split('\n').includes(l)).map((l) => `-${l}`), ...c.files[f]!.split('\n').filter((l) => !(parent[f] ?? '').split('\n').includes(l)).map((l) => `+${l}`)])]);
    }
    case 'revert':
      return argv.length === 3 ? revert(w, argv) : fail(w, ['usage: git revert <commit>']);
    case 'reset': {
      if (argv.length > 4 || argv.slice(2).some(a => a.startsWith('-') && a !== '--hard')) return fail(w, ['usage: git reset --hard [commit]']);
      const ref = argv.slice(2).find((a) => !a.startsWith('-')) ?? 'HEAD';
      const h = resolveRef(w, ref);
      if (!h) return fail(w, [`fatal: ambiguous argument '${ref}'`]);
      if (!argv.includes('--hard')) return fail(w, ['This lab supports git reset --hard <commit> only. (It moves the branch and discards later commits.)']);
      const files = w.commits[h]!.files;
      return ok(note({ ...w, branches: { ...w.branches, [w.head]: h }, work: { ...files }, index: { ...files }, merging: null }, 'reset'), [`HEAD is now at ${h} ${w.commits[h]!.msg}`]);
    }
    case 'push':
      return push(w, argv);
    case 'pull':
    case 'fetch':
      if (argv.length > 2 && !(argv.length === 3 && argv[2] === 'origin')) return fail(w, [`usage: git ${sub} [origin]`]);
      return ok(w, ['Already up to date. (Nobody else pushes in this lab.)']);
    case 'rebase':
    case 'stash':
    case 'cherry-pick':
      return fail(w, [`git ${sub} is covered in the lesson on rebase, cherry-pick and revert; this lab does not simulate it.`]);
    default:
      return fail(w, [`git: '${sub}' is not supported in this simulation. Type help for the commands.`]);
  }
}

const HELP = [
  'Supported commands (simulated):',
  '  git status | log --oneline [--all] [--graph] | branch | show <commit>',
  '  git switch <branch>, git switch -c <new-branch>   (or checkout / checkout -b)',
  '  git add <file>|. ,  git commit -m "message",  git diff [--staged]',
  '  git merge <branch> | --abort,  git checkout --ours|--theirs <file>',
  '  git revert <commit>,  git reset --hard <commit>,  git push [--force]',
  '  cat <file>                        show a file (README.md, price.py, config.py)',
  '  append <file> "text"              add a line to a file (stands in for an editor)',
  '  edit price.py                     the editor resolves the conflict by keeping both changes',
];

function command(w: GitWorld, argv: string[]): LabStep<GitWorld> {
  const cmd = argv[0];
  switch (cmd) {
    case undefined:
      return ok(w, []);
    case 'help':
      return flagsOnlyError(w, 'help', argv.slice(1)) ?? ok(w, HELP);
    case 'git':
      return git(w, argv);
    case 'cat':
    case 'less': {
      if (argv.length !== 2) return fail(w, [`usage: ${cmd} <file>`]);
      const f = argv[1] ?? '';
      if (!Object.hasOwn(w.work, f)) return fail(w, [`cat: ${f}: No such file (files: ${Object.keys(w.work).join(', ')})`]);
      return ok(note(w, `cat:${f}`), w.work[f]!.split('\n'));
    }
    case 'ls':
      return flagsOnlyError(w, 'ls', argv.slice(1)) ?? ok(w, [Object.keys(w.work).join('  ')]);
    case 'append': {
      const [f, text] = [argv[1] ?? '', argv[2]];
      if (!Object.hasOwn(w.work, f) || !text || argv.length !== 3) return fail(w, ['usage: append <file> "text to add as a new line"']);
      return ok({ ...w, work: { ...w.work, [f]: `${w.work[f]}\n${text}` } }, [`(added a line to ${f})`]);
    }
    case 'edit':
    case 'nano':
    case 'vim':
    case 'code': {
      const f = argv[1] ?? '';
      if (argv.length !== 2 || f !== 'price.py' || !hasMarkers(w.work[f])) return fail(w, ['This lab has no full editor. Use append <file> "text" to change a file. During the price.py conflict, edit price.py resolves it.']);
      return ok(note({ ...w, work: { ...w.work, [f]: PRICE_BOTH } }, 'edited-both'), ['(Editor: kept both changes: the discount applies first, then tax. Removed the conflict markers.)', ...PRICE_BOTH.split('\n')]);
    }
    default:
      return fail(w, unknownCommand(cmd));
  }
}

function checkedCommand(w: GitWorld, argv: string[]): LabStep<GitWorld> {
  if (argv.includes('')) return fail(w, ['A command argument is empty. Type help to check the syntax.']);
  if (argv.some(arg => arg.includes('\0'))) return fail(w, ['error: invalid character in command']);
  const result = command(w, argv);
  if (result.world.work !== w.work && Object.values(result.world.work).some(file => file.length > MAX_FILE_LENGTH)) {
    return fail(w, [`This lab limits each simulated file to ${MAX_FILE_LENGTH} characters.`]);
  }
  return result;
}

export const runGit = withCommandHelp('git', checkedCommand);

export const GIT_SIM: LabSim<GitWorld> = {
  initial: initialGit,
  run: runGit,
  prompt: (w) => `dev@laptop:~/shop (${w.head}${w.merging ? '|MERGING' : ''})$`,
  suggestions: (w) => (w.merging ? ['git status', 'cat price.py', 'edit price.py', 'git add price.py'] : ['git status', 'git log --oneline --all --graph', 'git switch -c docs/readme', `git show ${BAD}`]),
  terminalLabel: 'Simulated Git terminal',
  banner: ['Simulated repository ~/shop with a remote called origin. Type help for the commands.'],
  simplifications: [
    'Commits store whole files and merges compare whole files with the common ancestor, so a conflict covers the changed block of a file.',
    'There is no real editor: append adds a line, and edit price.py applies the agreed resolution during the conflict.',
    'Nobody else pushes to origin, so pull and fetch never bring new commits. main on origin is protected against force pushes.',
    'Commit hashes are short fixed strings, not SHA-1 hashes of the content.',
  ],
  checks: {
    explore: (w) => has(w, 'status') && has(w, 'log-all'),
    branch: (w) => has(w, 'branch-commit'),
    // A reset can move main behind a previously earned merge. The progress
    // store keeps historical credit while the workspace flags missing work.
    merge: (w) => has(w, 'merged-both') && w.commits[w.branches.main!]!.files['price.py'] === PRICE_BOTH,
    revert: (w) => has(w, 'pushed-revert'),
  },
};
