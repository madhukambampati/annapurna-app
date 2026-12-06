/**
 * Simplified AWS-style policy evaluation: an explicit Deny anywhere wins;
 * otherwise an Allow in the identity policy is needed; otherwise implicit deny.
 */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type IdentityPolicy = 'none' | 'readOnly' | 'readWrite' | 'admin';
export type Action = 'read' | 'upload' | 'deleteBucket' | 'createUser';

const ALLOWS: Record<IdentityPolicy, Action[]> = {
  none: [],
  readOnly: ['read'],
  readWrite: ['read', 'upload'],
  admin: ['read', 'upload', 'deleteBucket', 'createUser'],
};
export const PERMITTED_ACTIONS: Record<IdentityPolicy, string> = { none: '0', readOnly: '2', readWrite: '5', admin: '15,000+' };

export function evaluate(i: { identity: IdentityPolicy; action: Action; bucketDenyDelete: boolean; scpDenyIam: boolean }) {
  const layers: { layer: string; result: 'allow' | 'deny' | 'none' }[] = [
    { layer: 'identity', result: ALLOWS[i.identity].includes(i.action) ? 'allow' : 'none' },
    { layer: 'bucket', result: i.bucketDenyDelete && i.action === 'deleteBucket' ? 'deny' : 'none' },
    { layer: 'scp', result: i.scpDenyIam && i.action === 'createUser' ? 'deny' : 'none' },
  ];
  const decision = layers.some((l) => l.result === 'deny') ? 'explicitDeny' : layers.some((l) => l.result === 'allow') ? 'allowed' : 'implicitDeny';
  return { decision, layers };
}

export const EXPERIMENT: PanelModel = {
  testId: 'iam-exp',
  controls: [
    { kind: 'choice', id: 'identity', labelKey: 'exp.identity', options: (['none', 'readOnly', 'readWrite', 'admin'] as const).map((v) => ({ value: v, labelKey: `exp.identity.${v}` })), initial: 'readOnly' },
    { kind: 'choice', id: 'action', labelKey: 'exp.action', options: (['read', 'upload', 'deleteBucket', 'createUser'] as const).map((v) => ({ value: v, labelKey: `exp.action.${v}` })), initial: 'read' },
    { kind: 'toggle', id: 'bucketDenyDelete', labelKey: 'exp.bucketDenyDelete', initial: false },
    { kind: 'toggle', id: 'scpDenyIam', labelKey: 'exp.scpDenyIam', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const identity = x.identity as IdentityPolicy;
    const r = evaluate({ identity, action: x.action as Action, bucketDenyDelete: x.bucketDenyDelete as boolean, scpDenyIam: x.scpDenyIam as boolean });
    return {
      status: r.decision === 'allowed' ? 'ok' : r.decision === 'implicitDeny' ? 'busy' : 'overloaded',
      statusKey: `exp.status.${r.decision}`,
      metrics: [
        { labelKey: 'exp.m.decision', value: r.decision === 'allowed' ? '@exp.allow' : '@exp.deny', ...(r.decision === 'allowed' ? { tone: 'ok' as const } : { tone: 'bad' as const }) },
        { labelKey: 'exp.m.permitted', value: PERMITTED_ACTIONS[identity], ...(identity === 'admin' ? { tone: 'warn' as const } : {}) },
      ],
      table: {
        headKeys: ['exp.col.layer', 'exp.col.result'],
        rows: r.layers.map((l) => ({ cells: [`@exp.layer.${l.layer}`, `@exp.result.${l.result}`], ...(l.result === 'deny' ? { tone: 'bad' as const } : l.result === 'allow' ? { tone: 'ok' as const } : {}) })),
      },
    };
  },
};

export type Credential = 'adminKey' | 'scopedKey' | 'role';

export function leak(i: { credential: Credential; leaked: boolean; mfaForConsole: boolean }) {
  const ev: NonNullable<Outcome['events']> = [];
  if (!i.leaked) {
    ev.push({ key: `break.event.normal.${i.credential}`, tone: i.credential === 'role' ? 'ok' : 'warn' });
    return { key: 'safe', events: ev, window: i.credential === 'role' ? '1 h' : '∞' };
  }
  if (i.credential === 'adminKey') {
    ev.push({ key: 'break.event.adminUsed', tone: 'bad' });
    ev.push(i.mfaForConsole ? { key: 'break.event.mfaNoHelp', tone: 'warn' } : { key: 'break.event.persist', tone: 'bad' });
    return { key: 'fullCompromise', events: ev, window: '∞' };
  }
  if (i.credential === 'scopedKey') {
    ev.push({ key: 'break.event.scopedUsed', tone: 'bad' }, { key: 'break.event.scopedLimit', tone: 'info' });
    return { key: 'limited', events: ev, window: '∞' };
  }
  ev.push({ key: 'break.event.roleExpired', tone: 'ok' });
  return { key: 'contained', events: ev, window: '1 h' };
}

export const BREAK_IT: PanelModel = {
  testId: 'iam-break',
  controls: [
    { kind: 'choice', id: 'credential', labelKey: 'break.credential', options: (['adminKey', 'scopedKey', 'role'] as const).map((v) => ({ value: v, labelKey: `break.credential.${v}` })), initial: 'adminKey' },
    { kind: 'toggle', id: 'leaked', labelKey: 'break.leaked', initial: false },
    { kind: 'toggle', id: 'mfaForConsole', labelKey: 'break.mfa', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const r = leak({ credential: x.credential as Credential, leaked: x.leaked as boolean, mfaForConsole: x.mfaForConsole as boolean });
    return {
      status: r.key === 'safe' || r.key === 'contained' ? 'ok' : r.key === 'limited' ? 'busy' : 'overloaded',
      statusKey: `break.status.${r.key}`,
      metrics: [{ labelKey: 'break.m.window', value: r.window, ...(r.window === '∞' ? { tone: 'warn' as const } : {}) }],
      events: r.events,
    };
  },
};
