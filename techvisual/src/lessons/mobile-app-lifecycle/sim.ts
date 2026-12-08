/** How saving state and local-first writes protect user work when the OS kills the app or the network drops. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** The user types a long form, switches to another app, and the OS reclaims memory. */
export function backgrounded(saveState: boolean, minutesAway: number) {
  const killed = minutesAway >= 10;
  const lost = killed && !saveState;
  const key = !killed ? 'resumed' : lost ? 'lost' : 'restored';
  return { killed, lost, key };
}

/** Edits made on a train with patchy signal. */
export function offlineEdits(strategy: string) {
  const saved = strategy === 'online-only' ? 4 : 10;
  const duplicates = strategy === 'queue-no-id' ? 3 : 0;
  const key = saved < 10 ? 'lost' : duplicates > 0 ? 'duplicated' : 'synced';
  return { saved, duplicates, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'mobile-exp',
  controls: [
    { kind: 'toggle', id: 'save', labelKey: 'exp.save', initial: false },
    { kind: 'slider', id: 'away', labelKey: 'exp.away', min: 1, max: 30, step: 1, initial: 2, unitKey: 'exp.away.unit' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = backgrounded(x.save as boolean, x.away as number);
    const level = ({'resumed': 'ok', 'restored': 'ok', 'lost': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.killed', value: r.killed ? '@exp.yes' : '@exp.no' },
        { labelKey: 'exp.m.lost', value: r.lost ? '@exp.yes' : '@exp.no', tone: TONE[level] },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'mobile-break',
  controls: [
    { kind: 'choice', id: 'strategy', labelKey: 'break.strategy', options: [{ value: 'online-only', labelKey: 'break.strategy.online-only' }, { value: 'queue-no-id', labelKey: 'break.strategy.queue-no-id' }, { value: 'queue-id', labelKey: 'break.strategy.queue-id' }], initial: 'queue-id' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = offlineEdits(x.strategy as string);
    const level = ({'synced': 'ok', 'duplicated': 'busy', 'lost': 'overloaded'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.saved', value: r.saved, tone: TONE[level] },
        { labelKey: 'break.m.dupes', value: r.duplicates },
      ],
    };
  },
};
