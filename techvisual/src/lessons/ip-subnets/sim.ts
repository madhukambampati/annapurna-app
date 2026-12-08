/** CIDR sizes and how a host decides between direct delivery and its gateway. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const ip = (n: number) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.');

/** A 10.0.0.0/prefix subnet. Two addresses (network and broadcast) are not usable by hosts. */
export function subnet(prefix: number, hostsNeeded: number) {
  const total = 2 ** (32 - prefix);
  const usable = Math.max(0, total - 2);
  const mask = ip((0xffffffff << (32 - prefix)) >>> 0);
  const base = 10 << 24;
  const range = `10.0.0.0 – ${ip((base + total - 1) >>> 0)}`;
  return { total, usable, mask, range, fits: usable >= hostsNeeded, key: usable >= hostsNeeded ? 'fits' : 'tooSmall' };
}

export const EXPERIMENT: PanelModel = {
  testId: 'subnet-exp',
  controls: [
    { kind: 'slider', id: 'prefix', labelKey: 'exp.prefix', min: 16, max: 30, step: 1, initial: 24 },
    { kind: 'slider', id: 'hosts', labelKey: 'exp.hosts', min: 1, max: 1000, step: 1, initial: 200 },
  ],
  evaluate(x: Inputs): Outcome {
    const r = subnet(x.prefix as number, x.hosts as number);
    return {
      status: r.fits ? 'ok' : 'overloaded',
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.mask', value: r.mask },
        { labelKey: 'exp.m.total', value: r.total },
        { labelKey: 'exp.m.usable', value: r.usable, tone: r.fits ? 'ok' : 'bad' },
        { labelKey: 'exp.m.range', value: r.range },
      ],
    };
  },
};

export type Target = 'sameLan' | 'otherLan';
export type Prefix = '24' | '16';

/**
 * Host A is 192.168.1.10 on LAN 192.168.1.0/24. B is 192.168.1.20 (same LAN) or 192.168.2.20 (another LAN behind the router).
 * A compares addresses using its configured prefix: same subnet means send directly (ARP), otherwise send to the gateway.
 */
export function delivery(target: Target, prefix: Prefix, gateway: boolean) {
  const thinksLocal = target === 'sameLan' || prefix === '16';
  if (thinksLocal && target === 'sameLan') return { path: 'direct', reached: true, key: 'direct' };
  if (thinksLocal) return { path: 'direct', reached: false, key: 'wrongMask' };
  return gateway ? { path: 'gateway', reached: true, key: 'routed' } : { path: 'none', reached: false, key: 'noGateway' };
}

export const BREAK_IT: PanelModel = {
  testId: 'subnet-break',
  controls: [
    { kind: 'choice', id: 'target', labelKey: 'break.target', options: [{ value: 'sameLan', labelKey: 'break.target.same' }, { value: 'otherLan', labelKey: 'break.target.other' }], initial: 'otherLan' },
    { kind: 'choice', id: 'prefix', labelKey: 'break.prefix', options: [{ value: '24', labelKey: 'break.prefix.24' }, { value: '16', labelKey: 'break.prefix.16' }], initial: '24' },
    { kind: 'toggle', id: 'gateway', labelKey: 'break.gateway', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const r = delivery(x.target as Target, x.prefix as Prefix, x.gateway as boolean);
    return {
      status: r.reached ? 'ok' : 'overloaded',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.path', value: `@break.path.${r.path}` },
        { labelKey: 'break.m.reached', value: r.reached ? '@break.yes' : '@break.no', tone: r.reached ? 'ok' : 'bad' },
      ],
    };
  },
};
