/**
 * Placement versus failures. The app needs 6 instances at peak; each costs
 * about $70 a month. Zones are a, b, c; a second region is a full copy.
 */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export const NEEDED = 6;
export const COST_PER_INSTANCE = 70;
const ZONES = ['a', 'b', 'c'];

export type Failure = 'none' | 'instance' | 'zone' | 'region';

export function placement(i: { zones: number; regions: number; spare: boolean }) {
  const perZone = i.spare && i.zones > 1 ? Math.ceil(NEEDED / (i.zones - 1)) : Math.ceil(NEEDED / i.zones);
  return { perZone, perRegion: perZone * i.zones, total: perZone * i.zones * i.regions };
}

export function survive(i: { zones: number; regions: number; spare: boolean; failure: Failure }) {
  const p = placement(i);
  const lost = i.failure === 'none' ? 0 : i.failure === 'instance' ? 1 : i.failure === 'zone' ? p.perZone : p.perRegion;
  const remaining = p.total - lost;
  // With two regions, traffic can be served from either; capacity counts all survivors.
  const capacityPct = Math.min(100, Math.round((remaining / NEEDED) * 100));
  return { ...p, lost, remaining, capacityPct };
}

export const EXPERIMENT: PanelModel = {
  testId: 'az-exp',
  controls: [
    { kind: 'slider', id: 'zones', labelKey: 'exp.zones', min: 1, max: 3, initial: 1 },
    { kind: 'choice', id: 'regions', labelKey: 'exp.regions', options: [{ value: '1', labelKey: 'exp.regions.one' }, { value: '2', labelKey: 'exp.regions.two' }], initial: '1' },
    { kind: 'toggle', id: 'spare', labelKey: 'exp.spare', initial: false },
    { kind: 'choice', id: 'failure', labelKey: 'exp.failure', options: (['none', 'instance', 'zone', 'region'] as const).map((v) => ({ value: v, labelKey: `exp.failure.${v}` })), initial: 'zone' },
  ],
  evaluate(x: Inputs): Outcome {
    const zones = x.zones as number;
    const regions = Number(x.regions);
    const failure = x.failure as Failure;
    const r = survive({ zones, regions, spare: x.spare as boolean, failure });
    const key = r.capacityPct === 100 ? 'full' : r.capacityPct === 0 ? 'outage' : 'degraded';
    const rows: { cells: (string | number)[]; tone?: 'bad' }[] = [];
    for (let g = 0; g < regions; g++) {
      for (let z = 0; z < zones; z++) {
        const failed = (failure === 'zone' && g === 0 && z === 0) || (failure === 'region' && g === 0);
        const count = failure === 'instance' && g === 0 && z === 0 ? r.perZone - 1 : r.perZone;
        rows.push({ cells: [`${g === 0 ? 'eu-west-1' : 'eu-central-1'}${ZONES[z]}`, failed ? 0 : count, failed ? '@exp.failed' : '@exp.running'], ...(failed ? { tone: 'bad' as const } : {}) });
      }
    }
    return {
      status: key === 'full' ? 'ok' : key === 'degraded' ? 'busy' : 'overloaded',
      statusKey: `exp.status.${key}`,
      vars: { pct: r.capacityPct, cost: (r.total * COST_PER_INSTANCE).toLocaleString('en') },
      metrics: [
        { labelKey: 'exp.m.instances', value: r.total },
        { labelKey: 'exp.m.cost', value: `$${(r.total * COST_PER_INSTANCE).toLocaleString('en')}` },
        { labelKey: 'exp.m.capacity', value: `${r.capacityPct}%`, ...(r.capacityPct < 100 ? { tone: r.capacityPct === 0 ? ('bad' as const) : ('warn' as const) } : {}) },
      ],
      table: { headKeys: ['exp.col.zone', 'exp.col.instances', 'exp.col.state'], rows },
    };
  },
};

/** The app runs in three zones, but other parts may not. Zone a fails. */
export function hiddenSpof(i: { zoneFails: boolean; dbMultiAz: boolean; natPerAz: boolean; lbAllZones: boolean }) {
  const ev: NonNullable<Outcome['events']> = [];
  if (!i.zoneFails) {
    ev.push({ key: 'break.event.normal', tone: 'ok' });
    return { key: 'ok', events: ev };
  }
  ev.push({ key: 'break.event.appSurvives', tone: 'ok' });
  let key = 'survived';
  if (!i.lbAllZones) {
    ev.push({ key: 'break.event.lb', tone: 'bad' });
    key = 'lbDown';
  }
  if (!i.dbMultiAz) {
    ev.push({ key: 'break.event.db', tone: 'bad' });
    if (key === 'survived') key = 'dbDown';
  } else ev.push({ key: 'break.event.dbFailover', tone: 'info' });
  if (!i.natPerAz) {
    ev.push({ key: 'break.event.nat', tone: 'bad' });
    if (key === 'survived') key = 'egress';
  }
  return { key, events: ev };
}

export const BREAK_IT: PanelModel = {
  testId: 'az-break',
  controls: [
    { kind: 'toggle', id: 'zoneFails', labelKey: 'break.zoneFails', initial: false },
    { kind: 'toggle', id: 'lbAllZones', labelKey: 'break.lbAllZones', initial: true },
    { kind: 'toggle', id: 'dbMultiAz', labelKey: 'break.dbMultiAz', initial: false },
    { kind: 'toggle', id: 'natPerAz', labelKey: 'break.natPerAz', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = hiddenSpof({ zoneFails: x.zoneFails as boolean, dbMultiAz: x.dbMultiAz as boolean, natPerAz: x.natPerAz as boolean, lbAllZones: x.lbAllZones as boolean });
    const spofs = [!x.lbAllZones, !x.dbMultiAz, !x.natPerAz].filter(Boolean).length;
    return {
      status: r.key === 'ok' || r.key === 'survived' ? 'ok' : r.key === 'egress' ? 'busy' : 'overloaded',
      statusKey: `break.status.${r.key}`,
      metrics: [{ labelKey: 'break.m.spofs', value: spofs, ...(spofs ? { tone: 'warn' as const } : {}) }],
      events: r.events,
    };
  },
};
