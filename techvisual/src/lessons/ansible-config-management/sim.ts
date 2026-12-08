/** Idempotent tasks versus shell commands on repeated runs, and how rolling batches limit a bad change. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** A playbook runs `runs` times against the same servers. Shell tasks append or restart every time; modules only change what differs. */
export function idempotency(style: string, runs: number) {
  const restarts = style === 'shell' ? runs : 1;
  const duplicateLines = style === 'shell' ? Math.max(0, runs - 1) : 0;
  const key = style === 'module' ? 'idempotent' : runs > 1 ? 'notIdempotent' : 'firstRunOnly';
  return { restarts, duplicateLines, key };
}

/** A broken config is pushed to 100 servers. `serial` controls the batch size; the run stops at the first failing batch. */
export function rollout(serial: number, maxFailPct: boolean) {
  const broken = maxFailPct ? serial : 100;
  const key = broken >= 50 ? 'outage' : broken > 10 ? 'partial' : 'contained';
  return { broken, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'ansible-exp',
  controls: [
    { kind: 'choice', id: 'style', labelKey: 'exp.style', options: [{ value: 'shell', labelKey: 'exp.style.shell' }, { value: 'module', labelKey: 'exp.style.module' }], initial: 'shell' },
    { kind: 'slider', id: 'runs', labelKey: 'exp.runs', min: 1, max: 10, step: 1, initial: 3 },
  ],
  evaluate(x: Inputs): Outcome {
    const r = idempotency(x.style as string, x.runs as number);
    const level = ({'idempotent': 'ok', 'firstRunOnly': 'busy', 'notIdempotent': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.restarts', value: r.restarts, tone: TONE[level] },
        { labelKey: 'exp.m.dupes', value: r.duplicateLines },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'serial-break',
  controls: [
    { kind: 'slider', id: 'serial', labelKey: 'break.serial', min: 1, max: 100, step: 1, initial: 100, unitKey: 'break.serial.unit' },
    { kind: 'toggle', id: 'maxfail', labelKey: 'break.maxfail', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const r = rollout(x.serial as number, x.maxfail as boolean);
    const level = ({'contained': 'ok', 'partial': 'busy', 'outage': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.broken', value: r.broken, tone: TONE[level] },
      ],
    };
  },
};
