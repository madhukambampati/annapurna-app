/** Account takeover risk by login method, and data exposure when an API checks only authentication. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** Share of phishing or password-reuse attacks that take over an account. */
export function takeover(factor: string) {
  const pct = factor === 'password' ? 60 : factor === 'sms' ? 15 : factor === 'totp' ? 8 : 1;
  const key = pct <= 1 ? 'strong' : pct <= 15 ? 'better' : 'weak';
  return { pct, key };
}

/** GET /invoices/{id}: a logged-in user changes the id in the URL. */
export function objectAccess(check: string) {
  const exposed = check === 'login' ? 50000 : 0;
  const key = check === 'login' ? 'idor' : check === 'owner' ? 'owner' : 'policy';
  return { exposed, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'authn-exp',
  controls: [
    { kind: 'choice', id: 'factor', labelKey: 'exp.factor', options: [{ value: 'password', labelKey: 'exp.factor.password' }, { value: 'sms', labelKey: 'exp.factor.sms' }, { value: 'totp', labelKey: 'exp.factor.totp' }, { value: 'passkey', labelKey: 'exp.factor.passkey' }], initial: 'password' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = takeover(x.factor as string);
    const level = ({'weak': 'overloaded', 'better': 'busy', 'strong': 'ok'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.pct', value: r.pct, tone: TONE[level] },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'authz-break',
  controls: [
    { kind: 'choice', id: 'check', labelKey: 'break.check', options: [{ value: 'login', labelKey: 'break.check.login' }, { value: 'owner', labelKey: 'break.check.owner' }, { value: 'policy', labelKey: 'break.check.policy' }], initial: 'login' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = objectAccess(x.check as string);
    const level = ({'idor': 'overloaded', 'owner': 'ok', 'policy': 'ok'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.exposed', value: r.exposed, tone: TONE[level] },
      ],
    };
  },
};
