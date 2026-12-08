/** Resolving Linux paths against a small, fixed filesystem. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

/** A tiny filesystem: directories end without a dot, files are listed explicitly. */
export const DIRS = ['/', '/etc', '/home', '/home/asha', '/opt', '/opt/app', '/root', '/tmp', '/var', '/var/log'] as const;
export const FILES = ['/etc/hosts', '/home/asha/notes.txt', '/home/asha/.bashrc', '/opt/app/config.yml', '/opt/app/run.sh', '/var/log/syslog'] as const;
export const HOME = '/home/asha';

/**
 * Turn what you typed into one absolute path, the way the shell and kernel do:
 * ~ is your home directory, a path without a leading / starts from the current
 * directory, "." is the same directory and ".." its parent (the parent of / is /).
 */
export function resolvePath(cwd: string, typed: string, home: string = HOME): string {
  let p = typed;
  if (p === '~' || p.startsWith('~/')) p = home + p.slice(1);
  const full = p.startsWith('/') ? p : `${cwd}/${p}`;
  const parts: string[] = [];
  for (const seg of full.split('/')) {
    if (seg === '' || seg === '.') continue;
    if (seg === '..') parts.pop();
    else parts.push(seg);
  }
  return `/${parts.join('/')}`;
}

export type Kind = 'dir' | 'file' | 'missing';
export function kindOf(path: string): Kind {
  if ((DIRS as readonly string[]).includes(path)) return 'dir';
  if ((FILES as readonly string[]).includes(path)) return 'file';
  return 'missing';
}

export const CWDS = ['/home/asha', '/var/log', '/etc'] as const;
export const TYPED = ['notes.txt', './notes.txt', '../asha/notes.txt', '~/notes.txt', '/etc/hosts', 'hosts', '../../tmp', 'Notes.txt'] as const;

const slug = (t: string) => TYPED.indexOf(t as (typeof TYPED)[number]);

export const EXPERIMENT: PanelModel = {
  testId: 'fs-exp',
  controls: [
    { kind: 'choice', id: 'cwd', labelKey: 'exp.cwd', options: CWDS.map((v, i) => ({ value: v, labelKey: `exp.cwd.${i}` })), initial: '/home/asha' },
    { kind: 'choice', id: 'typed', labelKey: 'exp.typed', options: TYPED.map((v, i) => ({ value: v, labelKey: `exp.typed.${i}` })), initial: '../asha/notes.txt' },
  ],
  evaluate(x: Inputs): Outcome {
    const cwd = x.cwd as string;
    const typed = x.typed as string;
    const abs = resolvePath(cwd, typed);
    const kind = kindOf(abs);
    const how = typed.startsWith('/') ? 'absolute' : typed.startsWith('~') ? 'home' : 'relative';
    return {
      status: kind === 'missing' ? 'overloaded' : 'ok',
      statusKey: `exp.status.${kind}`,
      vars: { abs, typed },
      metrics: [
        { labelKey: 'exp.m.how', value: `@exp.how.${how}` },
        { labelKey: 'exp.m.abs', value: abs },
        { labelKey: 'exp.m.kind', value: `@exp.kind.${kind}`, ...(kind === 'missing' ? { tone: 'bad' as const } : {}) },
      ],
      events: slug(typed) === 7 ? [{ key: 'exp.ev.case', tone: 'warn' }] : undefined,
    };
  },
};

/** Where a script that opens config.yml really looks, depending on how it names the file and where it is started from. */
export type Ref = 'relative' | 'absolute' | 'scriptDir';
export type RunFrom = 'appDir' | 'home' | 'cron';

/** The current directory each way of starting the script leaves you in (cron starts jobs in the user's home). */
export const START_DIR: Record<RunFrom, string> = { appDir: '/opt/app', home: '/home/asha', cron: '/home/asha' };

export function openConfig(ref: Ref, from: RunFrom): { looked: string; found: boolean } {
  const looked = ref === 'relative' ? resolvePath(START_DIR[from], 'config.yml') : '/opt/app/config.yml';
  return { looked, found: kindOf(looked) === 'file' };
}

export const BREAK_IT: PanelModel = {
  testId: 'fs-break',
  controls: [
    { kind: 'choice', id: 'ref', labelKey: 'break.ref', options: (['relative', 'absolute', 'scriptDir'] as const).map((v) => ({ value: v, labelKey: `break.ref.${v}` })), initial: 'relative' },
    { kind: 'choice', id: 'from', labelKey: 'break.from', options: (['appDir', 'home', 'cron'] as const).map((v) => ({ value: v, labelKey: `break.from.${v}` })), initial: 'cron' },
  ],
  evaluate(x: Inputs): Outcome {
    const ref = x.ref as Ref;
    const from = x.from as RunFrom;
    const r = openConfig(ref, from);
    return {
      status: r.found ? 'ok' : 'overloaded',
      statusKey: r.found ? `break.status.found.${ref}` : 'break.status.missing',
      vars: { looked: r.looked, cwd: START_DIR[from] },
      metrics: [
        { labelKey: 'break.m.cwd', value: START_DIR[from] },
        { labelKey: 'break.m.looked', value: r.looked },
        { labelKey: 'break.m.result', value: r.found ? '@break.found' : '@break.missing', tone: r.found ? 'ok' : 'bad' },
      ],
    };
  },
};
