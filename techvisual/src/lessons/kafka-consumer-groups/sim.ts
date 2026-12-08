/** How partitions are shared in a group, and how slow processing triggers rebalance storms. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** 12 partitions, each consumer processes 500 events/s per partition it owns, up to 1,500/s in total. Demand is 9,000/s. */
export function groupShare(consumers: number) {
  const active = Math.min(consumers, 12);
  const idle = Math.max(0, consumers - 12);
  const throughput = Math.min(active * 1500, 12 * 500 * 3);
  const key = throughput < 9000 ? 'behind' : idle > 0 ? 'idleMembers' : 'keepingUp';
  return { active, idle, throughput, key };
}

/** A batch takes `batchSec` to process. If that exceeds max.poll.interval.ms, the consumer is kicked out and the group rebalances. */
export function pollTimeout(batchSec: number, maxPollSec: number, cooperative: boolean) {
  const kicked = batchSec > maxPollSec;
  const rebalancesPerHour = kicked ? Math.round(3600 / maxPollSec) : 0;
  const pausedSec = kicked ? (cooperative ? 2 : 20) * rebalancesPerHour : 0;
  const key = !kicked ? 'stable' : cooperative ? 'churn' : 'storm';
  return { rebalancesPerHour, pausedSec, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'kgroup-exp',
  controls: [
    { kind: 'slider', id: 'consumers', labelKey: 'exp.consumers', min: 1, max: 16, step: 1, initial: 3 },
  ],
  evaluate(x: Inputs): Outcome {
    const r = groupShare(x.consumers as number);
    const level = ({'behind': 'overloaded', 'keepingUp': 'ok', 'idleMembers': 'busy'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.active', value: r.active },
        { labelKey: 'exp.m.idle', value: r.idle },
        { labelKey: 'exp.m.tput', value: r.throughput, tone: TONE[level] },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'kpoll-break',
  controls: [
    { kind: 'slider', id: 'batch', labelKey: 'break.batch', min: 1, max: 600, step: 1, initial: 400, unitKey: 'break.batch.unit' },
    { kind: 'slider', id: 'maxpoll', labelKey: 'break.maxpoll', min: 60, max: 900, step: 30, initial: 300, unitKey: 'break.maxpoll.unit' },
    { kind: 'toggle', id: 'coop', labelKey: 'break.coop', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = pollTimeout(x.batch as number, x.maxpoll as number, x.coop as boolean);
    const level = ({'stable': 'ok', 'churn': 'busy', 'storm': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.reb', value: r.rebalancesPerHour },
        { labelKey: 'break.m.paused', value: r.pausedSec, tone: TONE[level] },
      ],
    };
  },
};
