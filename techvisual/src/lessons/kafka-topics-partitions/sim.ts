/** How keys spread events across partitions and keep per-key order, and how retention bounds replay. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** 12,000 events per second from 50 customers. Throughput per partition is capped at 2,000/s for one consumer. With no key, order per customer is lost. */
export function partitioning(partitions: number, keyed: boolean) {
  const capacity = partitions * 2000;
  const ordered = keyed;
  const hotShare = keyed ? Math.round(100 / Math.min(partitions, 50)) : Math.round(100 / partitions);
  const key = capacity < 12000 ? 'tooFew' : !keyed ? 'unordered' : 'balanced';
  return { capacity, ordered, hotShare, key };
}

/** A consumer bug corrupts data for 3 days before it is noticed; can events be replayed from Kafka? */
export function replay(retentionDays: number) {
  const replayable = retentionDays >= 3;
  const lostDays = Math.max(0, 3 - retentionDays);
  const key = replayable ? 'replayable' : retentionDays >= 1 ? 'partial' : 'gone';
  return { replayable, lostDays, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'kpart-exp',
  controls: [
    { kind: 'slider', id: 'parts', labelKey: 'exp.parts', min: 1, max: 24, step: 1, initial: 3 },
    { kind: 'toggle', id: 'keyed', labelKey: 'exp.keyed', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = partitioning(x.parts as number, x.keyed as boolean);
    const level = ({'tooFew': 'overloaded', 'unordered': 'busy', 'balanced': 'ok'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.cap', value: r.capacity, tone: TONE[level] },
        { labelKey: 'exp.m.order', value: r.ordered ? '@exp.yes' : '@exp.no' },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'kretention-break',
  controls: [
    { kind: 'slider', id: 'ret', labelKey: 'break.ret', min: 0, max: 14, step: 1, initial: 1, unitKey: 'break.ret.unit' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = replay(x.ret as number);
    const level = ({'replayable': 'ok', 'partial': 'busy', 'gone': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.lost', value: r.lostDays, tone: TONE[level] },
      ],
    };
  },
};
