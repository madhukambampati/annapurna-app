/** What an API does with different JWTs, and the trade-off in access-token lifetime. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type Token = 'valid' | 'expired' | 'tampered' | 'wrongAudience' | 'algNone';
export type Mode = 'full' | 'decodeOnly';

/** 'full' verifies the signature with the issuer's public key and checks exp and aud; 'decodeOnly' just reads the claims. */
export function validate(token: Token, mode: Mode) {
  if (token === 'valid') return { code: 200, key: 'accepted', safe: true };
  if (mode === 'decodeOnly') return { code: 200, key: 'acceptedBad', safe: false };
  return { code: 401, key: `rejected.${token}`, safe: true };
}

export const EXPERIMENT: PanelModel = {
  testId: 'auth-exp',
  controls: [
    {
      kind: 'choice', id: 'token', labelKey: 'exp.token',
      options: [
        { value: 'valid', labelKey: 'exp.token.valid' },
        { value: 'expired', labelKey: 'exp.token.expired' },
        { value: 'tampered', labelKey: 'exp.token.tampered' },
        { value: 'wrongAudience', labelKey: 'exp.token.wrongAudience' },
        { value: 'algNone', labelKey: 'exp.token.algNone' },
      ],
      initial: 'tampered',
    },
    { kind: 'choice', id: 'mode', labelKey: 'exp.mode', options: [{ value: 'decodeOnly', labelKey: 'exp.mode.decodeOnly' }, { value: 'full', labelKey: 'exp.mode.full' }], initial: 'decodeOnly' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = validate(x.token as Token, x.mode as Mode);
    return {
      status: r.safe ? 'ok' : 'overloaded',
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.code', value: r.code, tone: r.safe ? 'ok' : 'bad' },
        { labelKey: 'exp.m.safe', value: r.safe ? '@exp.yes' : '@exp.no', tone: r.safe ? 'ok' : 'bad' },
      ],
    };
  },
};

/** A stolen access token works until it expires; shorter lifetimes mean more refresh calls to the auth server. */
export function lifetime(minutes: number, users: number) {
  const refreshPerHour = Math.round((users * 60) / minutes);
  return { window: minutes, refreshPerHour, key: minutes <= 15 ? 'short' : minutes <= 60 ? 'medium' : 'long' };
}

export const BREAK_IT: PanelModel = {
  testId: 'auth-break',
  controls: [
    { kind: 'slider', id: 'minutes', labelKey: 'break.minutes', min: 5, max: 1440, step: 5, initial: 1440 },
    { kind: 'slider', id: 'users', labelKey: 'break.users', min: 1000, max: 100000, step: 1000, initial: 10000 },
  ],
  evaluate(x: Inputs): Outcome {
    const r = lifetime(x.minutes as number, x.users as number);
    return {
      status: r.key === 'short' ? 'ok' : r.key === 'medium' ? 'busy' : 'overloaded',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.window', value: r.window, tone: r.key === 'short' ? 'ok' : r.key === 'medium' ? 'warn' : 'bad' },
        { labelKey: 'break.m.refresh', value: r.refreshPerHour },
      ],
    };
  },
};
