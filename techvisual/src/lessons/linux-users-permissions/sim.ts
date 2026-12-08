/** How Linux decides whether a user may read, write or run a file: owner, group, others, and root. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type Who = 'asha' | 'ben' | 'chen' | 'root';
export type Action = 'r' | 'w' | 'x';
export type Cls = 'owner' | 'group' | 'others' | 'root';

/** The file is owned by asha, group qa. ben is in qa; chen is not. */
export const OWNER = 'asha';
export const GROUP = 'qa';
const GROUPS: Record<Who, string[]> = { asha: ['asha', 'qa'], ben: ['ben', 'qa'], chen: ['chen'], root: ['root'] };

const BIT: Record<Action, number> = { r: 4, w: 2, x: 1 };

/** '640' → '-rw-r-----' */
export function symbolic(mode: string, type = '-'): string {
  return type + [...mode].map((d) => { const n = Number(d); return (n & 4 ? 'r' : '-') + (n & 2 ? 'w' : '-') + (n & 1 ? 'x' : '-'); }).join('');
}

/** Which class applies: Linux picks the first that matches (owner, then group, then others) and checks only that one. */
export function classOf(who: Who): Cls {
  if (who === 'root') return 'root';
  if (who === OWNER) return 'owner';
  return GROUPS[who].includes(GROUP) ? 'group' : 'others';
}

export function allowed(mode: string, who: Who, action: Action): boolean {
  const cls = classOf(who);
  // root skips read/write checks; it may execute only if at least one x bit is set.
  if (cls === 'root') return action !== 'x' || [...mode].some((d) => Number(d) & 1);
  const digit = Number(mode[cls === 'owner' ? 0 : cls === 'group' ? 1 : 2]);
  return (digit & BIT[action]) !== 0;
}

export const MODES = ['640', '644', '600', '660', '604', '755'] as const;

export const EXPERIMENT: PanelModel = {
  testId: 'perm-exp',
  controls: [
    { kind: 'choice', id: 'mode', labelKey: 'exp.mode', options: MODES.map((v) => ({ value: v, labelKey: `exp.mode.${v}` })), initial: '640' },
    { kind: 'choice', id: 'who', labelKey: 'exp.who', options: (['asha', 'ben', 'chen', 'root'] as const).map((v) => ({ value: v, labelKey: `exp.who.${v}` })), initial: 'ben' },
    { kind: 'choice', id: 'action', labelKey: 'exp.action', options: (['r', 'w', 'x'] as const).map((v) => ({ value: v, labelKey: `exp.action.${v}` })), initial: 'w' },
  ],
  evaluate(x: Inputs): Outcome {
    const mode = x.mode as string;
    const who = x.who as Who;
    const action = x.action as Action;
    const cls = classOf(who);
    const ok = allowed(mode, who, action);
    // Group (or owner) is denied even though "others" would be allowed: the first matching class wins.
    const shadowed = !ok && (cls === 'group' || cls === 'owner') && (Number(mode[2]) & BIT[action]) !== 0;
    const key = cls === 'root' ? (ok ? 'root' : 'rootNoExec') : ok ? 'allowed' : shadowed ? 'shadowed' : 'denied';
    return {
      status: ok ? 'ok' : 'overloaded',
      statusKey: `exp.status.${key}`,
      vars: { bits: cls === 'root' ? '' : symbolic(mode[cls === 'owner' ? 0 : cls === 'group' ? 1 : 2]!, '') },
      metrics: [
        { labelKey: 'exp.m.ls', value: `${symbolic(mode)} asha qa report.txt` },
        { labelKey: 'exp.m.class', value: `@exp.cls.${cls}` },
        { labelKey: 'exp.m.result', value: ok ? '@exp.ok' : '@exp.denied', tone: ok ? 'ok' : 'bad' },
      ],
    };
  },
};

export type Fix = 'none' | 'sudo' | 'chmod777' | 'chmodUx' | 'chmod750' | 'bash';

/** deploy.sh starts as 644 (rw-r--r--), owned by asha:qa. What does each "fix" for Permission denied do? */
export function fixScript(fix: Fix) {
  const mode = fix === 'chmod777' ? '777' : fix === 'chmodUx' ? '744' : fix === 'chmod750' ? '750' : '644';
  // `bash deploy.sh` only needs read permission: bash runs, and reads the file as input.
  const can = (who: Who) => (fix === 'bash' ? allowed(mode, who, 'r') : fix === 'sudo' ? allowed(mode, 'root', 'x') : allowed(mode, who, 'x'));
  return { mode, asha: can('asha'), ben: can('ben'), anyoneEdits: allowed(mode, 'chen', 'w'), asRoot: fix === 'sudo' };
}

export const BREAK_IT: PanelModel = {
  testId: 'perm-break',
  controls: [
    { kind: 'choice', id: 'fix', labelKey: 'break.fix', options: (['none', 'sudo', 'chmod777', 'chmodUx', 'chmod750', 'bash'] as const).map((v) => ({ value: v, labelKey: `break.fix.${v}` })), initial: 'none' },
    { kind: 'toggle', id: 'team', labelKey: 'break.team', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const fix = x.fix as Fix;
    const team = x.team as boolean;
    const r = fixScript(fix);
    const key =
      r.anyoneEdits ? 'unsafe'
      : !r.asha ? (fix === 'sudo' ? 'sudoFails' : 'denied')
      : team && !r.ben ? 'teamBlocked'
      : fix === 'bash' ? 'bash'
      : 'good';
    return {
      status: key === 'good' || key === 'bash' ? 'ok' : key === 'teamBlocked' ? 'busy' : 'overloaded',
      statusKey: `break.status.${key}`,
      metrics: [
        { labelKey: 'break.m.mode', value: symbolic(r.mode) },
        { labelKey: 'break.m.asha', value: r.asha ? '@break.yes' : '@break.no', tone: r.asha ? 'ok' : 'bad' },
        { labelKey: 'break.m.ben', value: r.ben ? '@break.yes' : '@break.no', ...(team ? { tone: r.ben ? ('ok' as const) : ('warn' as const) } : {}) },
        { labelKey: 'break.m.edit', value: r.anyoneEdits ? '@break.yes' : '@break.no', tone: r.anyoneEdits ? 'bad' : 'ok' },
      ],
    };
  },
};
