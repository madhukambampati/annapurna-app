/** How polling and webhooks compare on freshness and load, and how signature checks and idempotency protect a webhook receiver. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** Keeping 5,000 customer records in sync with a partner system that changes 50 records an hour. */
export function syncMode(mode: string, minutes: number) {
  const webhook = mode === 'webhook';
  const delayMin = webhook ? 0 : minutes / 2;
  const callsPerHour = webhook ? 50 : Math.round(60 / minutes) * (mode === 'full' ? 50 : 1);
  const key = callsPerHour > 200 ? 'wasteful' : delayMin > 10 ? 'stale' : 'fresh';
  return { delayMin, callsPerHour, key };
}

/** A webhook receiver that gets retried and forged requests. */
export function receiver(verify: boolean, dedupe: boolean) {
  const forgedAccepted = verify ? 0 : 3;
  const duplicates = dedupe ? 0 : 4;
  const key = forgedAccepted > 0 ? 'unsafe' : duplicates > 0 ? 'duplicates' : 'safe';
  return { forgedAccepted, duplicates, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'hook-exp',
  controls: [
    { kind: 'choice', id: 'mode', labelKey: 'exp.mode', options: [{ value: 'full', labelKey: 'exp.mode.full' }, { value: 'incremental', labelKey: 'exp.mode.incremental' }, { value: 'webhook', labelKey: 'exp.mode.webhook' }], initial: 'full' },
    { kind: 'slider', id: 'minutes', labelKey: 'exp.minutes', min: 5, max: 60, step: 5, initial: 10, unitKey: 'exp.minutes.unit' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = syncMode(x.mode as string, x.minutes as number);
    const level = ({'fresh': 'ok', 'stale': 'busy', 'wasteful': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.delay', value: r.delayMin, tone: TONE[level] },
        { labelKey: 'exp.m.calls', value: r.callsPerHour },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'hook-break',
  controls: [
    { kind: 'toggle', id: 'verify', labelKey: 'break.verify', initial: false },
    { kind: 'toggle', id: 'dedupe', labelKey: 'break.dedupe', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = receiver(x.verify as boolean, x.dedupe as boolean);
    const level = ({'safe': 'ok', 'duplicates': 'busy', 'unsafe': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.forged', value: r.forgedAccepted, tone: TONE[level] },
        { labelKey: 'break.m.dupes', value: r.duplicates },
      ],
    };
  },
};
