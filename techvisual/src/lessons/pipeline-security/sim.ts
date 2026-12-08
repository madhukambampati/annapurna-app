/** How long a leaked pipeline credential stays useful, and what a malicious pull request can reach. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** A deploy credential leaks in a build log. Long-lived keys stay valid until someone rotates them; OIDC tokens expire in an hour. */
export function leakWindow(cred: string, rotateDays: number) {
  const hours = cred === 'oidc' ? 1 : rotateDays * 24;
  const key = hours <= 1 ? 'shortLived' : hours <= 24 * 7 ? 'exposedDays' : 'exposedMonths';
  return { hours, key };
}

/** A pull request from a fork changes the test script. What can it reach? */
export function forkPr(trigger: string, perms: string) {
  const secrets = trigger === 'target';
  const canPush = trigger === 'target' && perms === 'write';
  const key = canPush ? 'repoTakeover' : secrets ? 'secretTheft' : 'sandboxed';
  return { secrets, canPush, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'pipesec-exp',
  controls: [
    { kind: 'choice', id: 'cred', labelKey: 'exp.cred', options: [{ value: 'static', labelKey: 'exp.cred.static' }, { value: 'oidc', labelKey: 'exp.cred.oidc' }], initial: 'static' },
    { kind: 'slider', id: 'rotate', labelKey: 'exp.rotate', min: 1, max: 365, step: 1, initial: 90, unitKey: 'exp.rotate.unit' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = leakWindow(x.cred as string, x.rotate as number);
    const level = ({'shortLived': 'ok', 'exposedDays': 'busy', 'exposedMonths': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.hours', value: r.hours, tone: TONE[level] },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'forkpr-break',
  controls: [
    { kind: 'choice', id: 'trigger', labelKey: 'break.trigger', options: [{ value: 'pr', labelKey: 'break.trigger.pr' }, { value: 'target', labelKey: 'break.trigger.target' }], initial: 'target' },
    { kind: 'choice', id: 'perms', labelKey: 'break.perms', options: [{ value: 'write', labelKey: 'break.perms.write' }, { value: 'read', labelKey: 'break.perms.read' }], initial: 'write' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = forkPr(x.trigger as string, x.perms as string);
    const level = ({'sandboxed': 'ok', 'secretTheft': 'busy', 'repoTakeover': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.secrets', value: r.secrets ? '@break.yes' : '@break.no', tone: TONE[level] },
        { labelKey: 'break.m.push', value: r.canPush ? '@break.yes' : '@break.no' },
      ],
    };
  },
};
