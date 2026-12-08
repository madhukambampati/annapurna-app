/** How VLANs limit broadcast traffic and exposure, and how a missing route sends packets nowhere. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** An office network of 600 devices. */
export function broadcastDomain(vlans: number, firewall: boolean) {
  const perDomain = Math.round(600 / vlans);
  const reachableFromGuest = vlans === 1 ? 600 : firewall ? 20 : 600;
  const key = vlans === 1 ? 'flat' : firewall ? 'segmented' : 'routed-open';
  return { perDomain, reachableFromGuest, key };
}

/** A packet to 10.20.5.9 arrives at a router. */
export function routeLookup(table: string) {
  const delivered = table === 'specific' || table === 'default';
  const hops = table === 'specific' ? 2 : table === 'default' ? 4 : 0;
  const key = table === 'specific' ? 'direct' : table === 'default' ? 'default' : 'dropped';
  return { delivered, hops, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'vlan-exp',
  controls: [
    { kind: 'slider', id: 'vlans', labelKey: 'exp.vlans', min: 1, max: 6, step: 1, initial: 1, unitKey: 'exp.vlans.unit' },
    { kind: 'toggle', id: 'firewall', labelKey: 'exp.firewall', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = broadcastDomain(x.vlans as number, x.firewall as boolean);
    const level = ({'segmented': 'ok', 'routed-open': 'busy', 'flat': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.dom', value: r.perDomain },
        { labelKey: 'exp.m.guest', value: r.reachableFromGuest, tone: TONE[level] },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'vlan-break',
  controls: [
    { kind: 'choice', id: 'table', labelKey: 'break.table', options: [{ value: 'specific', labelKey: 'break.table.specific' }, { value: 'default', labelKey: 'break.table.default' }, { value: 'none', labelKey: 'break.table.none' }], initial: 'specific' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = routeLookup(x.table as string);
    const level = ({'direct': 'ok', 'default': 'busy', 'dropped': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.hops', value: r.hops, tone: TONE[level] },
        { labelKey: 'break.m.ok', value: r.delivered ? '@exp.yes' : '@exp.no' },
      ],
    };
  },
};
