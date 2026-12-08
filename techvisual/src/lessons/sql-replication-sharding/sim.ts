/** Primary/replica replication and shard-key choice. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type Mode = 'async' | 'sync';
export type Route = 'replica' | 'primary';

/** The user reads their own write this many ms after writing it. */
export const READ_AFTER_MS = 200;
/** Writes per second reaching the primary. */
export const WRITES_PER_SECOND = 50;

export function replication(mode: Mode, lagMs: number, route: Route) {
  const effectiveLag = mode === 'sync' ? 0 : lagMs;
  const writeMs = mode === 'sync' ? 8 : 5;
  const stale = route === 'replica' && effectiveLag > READ_AFTER_MS;
  const lostOnFailover = Math.round((effectiveLag / 1000) * WRITES_PER_SECOND);
  const primaryReadShare = route === 'primary' ? 100 : 33;
  const key = stale ? 'stale' : lostOnFailover > 0 ? 'atRisk' : route === 'primary' ? 'primaryLoad' : 'consistent';
  return { writeMs, stale, lostOnFailover, primaryReadShare, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'repl-exp',
  controls: [
    { kind: 'choice', id: 'mode', labelKey: 'exp.mode', options: [{ value: 'async', labelKey: 'exp.mode.async' }, { value: 'sync', labelKey: 'exp.mode.sync' }], initial: 'async' },
    { kind: 'slider', id: 'lag', labelKey: 'exp.lag', min: 0, max: 2000, step: 50, initial: 500, unitKey: 'exp.ms' },
    { kind: 'choice', id: 'route', labelKey: 'exp.route', options: [{ value: 'replica', labelKey: 'exp.route.replica' }, { value: 'primary', labelKey: 'exp.route.primary' }], initial: 'replica' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = replication(x.mode as Mode, x.lag as number, x.route as Route);
    return {
      status: r.stale ? 'overloaded' : r.lostOnFailover > 0 ? 'busy' : 'ok',
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.write', value: r.writeMs },
        { labelKey: 'exp.m.stale', value: r.stale ? '@exp.yes' : '@exp.no', tone: r.stale ? 'bad' : 'ok' },
        { labelKey: 'exp.m.lost', value: r.lostOnFailover, tone: r.lostOnFailover > 0 ? 'warn' : 'ok' },
        { labelKey: 'exp.m.primaryReads', value: `${r.primaryReadShare}%`, tone: r.primaryReadShare === 100 ? 'warn' : 'ok' },
      ],
    };
  },
};

export type ShardKey = 'customer' | 'country' | 'date';
export type Query = 'byCustomer' | 'reportAll';
export const SHARDS = 4;

/** Share of new writes landing on the busiest of 4 shards, and shards a query must visit. */
export function sharding(shardKey: ShardKey, query: Query) {
  const busiest = shardKey === 'customer' ? 25 : shardKey === 'country' ? 55 : 100;
  const touched = query === 'reportAll' ? SHARDS : shardKey === 'customer' ? 1 : SHARDS;
  const key = busiest >= 50 ? (shardKey === 'date' ? 'hotDate' : 'hotCountry') : query === 'reportAll' ? 'report' : 'even';
  return { busiest, touched, key };
}

export const BREAK_IT: PanelModel = {
  testId: 'repl-break',
  controls: [
    {
      kind: 'choice', id: 'key', labelKey: 'break.key',
      options: [{ value: 'customer', labelKey: 'break.key.customer' }, { value: 'country', labelKey: 'break.key.country' }, { value: 'date', labelKey: 'break.key.date' }],
      initial: 'date',
    },
    { kind: 'choice', id: 'query', labelKey: 'break.query', options: [{ value: 'byCustomer', labelKey: 'break.query.byCustomer' }, { value: 'reportAll', labelKey: 'break.query.reportAll' }], initial: 'byCustomer' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = sharding(x.key as ShardKey, x.query as Query);
    return {
      status: r.busiest >= 50 ? 'overloaded' : r.key === 'report' ? 'busy' : 'ok',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.busiest', value: `${r.busiest}%`, tone: r.busiest >= 50 ? 'bad' : 'ok' },
        { labelKey: 'break.m.touched', value: `${r.touched} / ${SHARDS}`, tone: r.touched === 1 ? 'ok' : 'warn' },
      ],
    };
  },
};
