/** Which servers the internet can reach, and what an open security group exposes. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** Where the database lives and whether it can reach the internet for updates. */
export function placement(subnet: string, nat: boolean) {
  const publicIp = subnet === 'public';
  const reachableFromInternet = publicIp;
  const canUpdate = publicIp || nat;
  const key = reachableFromInternet ? 'exposed' : canUpdate ? 'private' : 'isolated';
  return { reachableFromInternet, canUpdate, key };
}

/** A security group rule on the database port 5432. Scanners probe every public address constantly. */
export function sgRule(source: string) {
  const attempts = source === 'anywhere' ? 4000 : 0;
  const allowedFrom = source === 'anywhere' ? 'the whole internet' : source === 'vpc' ? 'every server in the VPC' : 'only the app servers';
  const key = source === 'anywhere' ? 'open' : source === 'vpc' ? 'broad' : 'tight';
  return { attempts, allowedFrom, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'vpc-exp',
  controls: [
    { kind: 'choice', id: 'subnet', labelKey: 'exp.subnet', options: [{ value: 'public', labelKey: 'exp.subnet.public' }, { value: 'private', labelKey: 'exp.subnet.private' }], initial: 'public' },
    { kind: 'toggle', id: 'nat', labelKey: 'exp.nat', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = placement(x.subnet as string, x.nat as boolean);
    const level = ({'exposed': 'overloaded', 'private': 'ok', 'isolated': 'busy'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.inbound', value: r.reachableFromInternet ? '@exp.yes' : '@exp.no', tone: TONE[level] },
        { labelKey: 'exp.m.updates', value: r.canUpdate ? '@exp.yes' : '@exp.no' },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'sg-break',
  controls: [
    { kind: 'choice', id: 'source', labelKey: 'break.source', options: [{ value: 'anywhere', labelKey: 'break.source.anywhere' }, { value: 'vpc', labelKey: 'break.source.vpc' }, { value: 'appSg', labelKey: 'break.source.appSg' }], initial: 'anywhere' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = sgRule(x.source as string);
    const level = ({'open': 'overloaded', 'broad': 'busy', 'tight': 'ok'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.from', value: r.allowedFrom },
        { labelKey: 'break.m.attempts', value: r.attempts, tone: TONE[level] },
      ],
    };
  },
};
