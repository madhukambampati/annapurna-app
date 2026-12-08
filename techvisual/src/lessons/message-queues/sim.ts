/** Queue backlog as producers outpace consumers, and poison messages with and without a dead-letter queue. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** Producers add `inRate` messages per second for 10 minutes; each consumer handles 20 per second. */
export function backlog(inRate: number, consumers: number) {
  const outRate = consumers * 20;
  const growth = inRate - outRate;
  const queued = Math.max(0, growth * 600);
  const waitSec = outRate > 0 ? Math.round(queued / outRate) : 9999;
  const key = growth <= 0 ? 'keepingUp' : waitSec < 120 ? 'growing' : 'fallingBehind';
  return { outRate, queued, waitSec, key };
}

/** One malformed message fails every time. Without a dead-letter queue it is retried forever and blocks the consumer for `retrySec` each time. */
export function poison(dlq: boolean, maxRetries: number) {
  const attempts = dlq ? maxRetries : 1000;
  const blockedMin = Math.round((attempts * 2) / 60);
  const key = dlq ? (maxRetries <= 5 ? 'isolated' : 'slowIsolate') : 'blocked';
  return { attempts, blockedMin, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'queue-exp',
  controls: [
    { kind: 'slider', id: 'in', labelKey: 'exp.in', min: 20, max: 400, step: 20, initial: 120, unitKey: 'exp.in.unit' },
    { kind: 'slider', id: 'consumers', labelKey: 'exp.consumers', min: 1, max: 20, step: 1, initial: 4 },
  ],
  evaluate(x: Inputs): Outcome {
    const r = backlog(x.in as number, x.consumers as number);
    const level = ({'keepingUp': 'ok', 'growing': 'busy', 'fallingBehind': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.out', value: r.outRate },
        { labelKey: 'exp.m.queued', value: r.queued, tone: TONE[level] },
        { labelKey: 'exp.m.wait', value: r.waitSec },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'poison-break',
  controls: [
    { kind: 'toggle', id: 'dlq', labelKey: 'break.dlq', initial: false },
    { kind: 'slider', id: 'retries', labelKey: 'break.retries', min: 1, max: 50, step: 1, initial: 5 },
  ],
  evaluate(x: Inputs): Outcome {
    const r = poison(x.dlq as boolean, x.retries as number);
    const level = ({'isolated': 'ok', 'slowIsolate': 'busy', 'blocked': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.attempts', value: r.attempts },
        { labelKey: 'break.m.blocked', value: r.blockedMin, tone: TONE[level] },
      ],
    };
  },
};
