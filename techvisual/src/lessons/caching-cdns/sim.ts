/** Cache hit ratio and latency, and the cache stampede when a hot key expires. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** Latency in ms: hits take 2 ms, misses go to the database (40 ms). Hit ratio rises with cache size and TTL, but stale reads rise with TTL. */
export function cacheStats(sizePct: number, ttlSec: number) {
  const coverage = Math.min(1, sizePct / 20);
  const freshness = ttlSec / (ttlSec + 30);
  const hit = Math.round(coverage * freshness * 0.98 * 100);
  const ms = Math.round((hit / 100) * 2 + (1 - hit / 100) * 40);
  const dbRps = Math.round(5000 * (1 - hit / 100));
  const stalePct = Math.round(Math.min(30, ttlSec / 20));
  const key = dbRps > 2000 ? 'dbOverloaded' : stalePct > 10 ? 'tooStale' : 'healthy';
  return { hit, ms, dbRps, stalePct, key };
}

/** A hot key expires while 2,000 requests per second read it. Rebuild takes `rebuildMs`. */
export function stampede(rebuildMs: number, lock: boolean) {
  const queries = lock ? 1 : Math.round(2000 * (rebuildMs / 1000));
  const key = queries <= 1 ? 'protected' : queries < 100 ? 'spike' : 'stampede';
  return { queries, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'cache-exp',
  controls: [
    { kind: 'slider', id: 'size', labelKey: 'exp.size', min: 1, max: 40, step: 1, initial: 10, unitKey: 'exp.size.unit' },
    { kind: 'slider', id: 'ttl', labelKey: 'exp.ttl', min: 5, max: 600, step: 5, initial: 60, unitKey: 'exp.ttl.unit' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = cacheStats(x.size as number, x.ttl as number);
    const level = ({'healthy': 'ok', 'dbOverloaded': 'overloaded', 'tooStale': 'busy'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.hit', value: r.hit, tone: TONE[level] },
        { labelKey: 'exp.m.ms', value: r.ms },
        { labelKey: 'exp.m.db', value: r.dbRps },
        { labelKey: 'exp.m.stale', value: r.stalePct },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'cache-break',
  controls: [
    { kind: 'slider', id: 'rebuild', labelKey: 'break.rebuild', min: 10, max: 2000, step: 10, initial: 500, unitKey: 'break.rebuild.unit' },
    { kind: 'toggle', id: 'lock', labelKey: 'break.lock', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = stampede(x.rebuild as number, x.lock as boolean);
    const level = ({'protected': 'ok', 'spike': 'busy', 'stampede': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.queries', value: r.queries, tone: TONE[level] },
      ],
    };
  },
};
