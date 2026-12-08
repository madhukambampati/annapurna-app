/** How long a leaked credential stays useful, depending on where it is stored and how long it lives. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** A database password is accidentally pushed to a public repository. */
export function leak(storage: string, scanning: boolean) {
  const exposedHours = storage === 'code' ? (scanning ? 1 : 2160) : 0;
  const key = exposedHours === 0 ? 'notInCode' : scanning ? 'caught' : 'exposed';
  return { exposedHours, key };
}

/** An attacker copies a credential from a compromised build runner. Hours it remains usable. */
export function lifetime(cred: string, rotateDays: number) {
  const hours = cred === 'oidc' ? 1 : cred === 'dynamic' ? 8 : rotateDays * 24;
  const key = hours <= 8 ? 'shortLived' : hours <= 720 ? 'rotated' : 'longLived';
  return { hours, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'secret-exp',
  controls: [
    { kind: 'choice', id: 'storage', labelKey: 'exp.storage', options: [{ value: 'code', labelKey: 'exp.storage.code' }, { value: 'env', labelKey: 'exp.storage.env' }], initial: 'code' },
    { kind: 'toggle', id: 'scan', labelKey: 'exp.scan', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = leak(x.storage as string, x.scan as boolean);
    const level = ({'exposed': 'overloaded', 'caught': 'busy', 'notInCode': 'ok'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.hours', value: r.exposedHours, tone: TONE[level] },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'secret-break',
  controls: [
    { kind: 'choice', id: 'cred', labelKey: 'break.cred', options: [{ value: 'static', labelKey: 'break.cred.static' }, { value: 'dynamic', labelKey: 'break.cred.dynamic' }, { value: 'oidc', labelKey: 'break.cred.oidc' }], initial: 'static' },
    { kind: 'slider', id: 'rotate', labelKey: 'break.rotate', min: 1, max: 365, step: 1, initial: 365, unitKey: 'break.rotate.unit' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = lifetime(x.cred as string, x.rotate as number);
    const level = ({'longLived': 'overloaded', 'rotated': 'busy', 'shortLived': 'ok'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.hours', value: r.hours, tone: TONE[level] },
      ],
    };
  },
};
