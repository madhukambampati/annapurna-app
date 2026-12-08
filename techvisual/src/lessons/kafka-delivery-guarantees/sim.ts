/** Lost and duplicated records when a consumer crashes mid-batch, and producer retries with and without idempotence. Numbers are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

const TONE = { ok: 'ok', busy: 'warn', overloaded: 'bad' } as const;

/** A consumer processes 100 records and crashes after processing 60 of them. */
export function consumerCrash(commit: string) {
  const lost = commit === 'before' ? 40 : 0;
  const duplicates = commit === 'after' ? 60 : 0;
  const key = commit === 'before' ? 'atMostOnce' : commit === 'after' ? 'atLeastOnce' : 'exactlyOnce';
  return { lost, duplicates, key };
}

/** A network glitch makes the producer retry 50 sends whose acknowledgement was lost. */
export function producerRetry(acks: string, idempotent: boolean) {
  const lostOnLeaderFail = acks === '1' ? 12 : acks === '0' ? 50 : 0;
  const duplicates = acks === '0' ? 0 : idempotent ? 0 : 50;
  const key = lostOnLeaderFail > 0 ? 'canLose' : duplicates > 0 ? 'duplicates' : 'safe';
  return { lostOnLeaderFail, duplicates, key };
}

export const EXPERIMENT: PanelModel = {
  testId: 'kdeliv-exp',
  controls: [
    { kind: 'choice', id: 'commit', labelKey: 'exp.commit', options: [{ value: 'before', labelKey: 'exp.commit.before' }, { value: 'after', labelKey: 'exp.commit.after' }, { value: 'txn', labelKey: 'exp.commit.txn' }], initial: 'before' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = consumerCrash(x.commit as string);
    const level = ({'atMostOnce': 'overloaded', 'atLeastOnce': 'busy', 'exactlyOnce': 'ok'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.lost', value: r.lost, tone: TONE[level] },
        { labelKey: 'exp.m.dupes', value: r.duplicates },
      ],
    };
  },
};

export const BREAK_IT: PanelModel = {
  testId: 'kprod-break',
  controls: [
    { kind: 'choice', id: 'acks', labelKey: 'break.acks', options: [{ value: '0', labelKey: 'break.acks.0' }, { value: '1', labelKey: 'break.acks.1' }, { value: 'all', labelKey: 'break.acks.all' }], initial: '1' },
    { kind: 'toggle', id: 'idem', labelKey: 'break.idem', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const r = producerRetry(x.acks as string, x.idem as boolean);
    const level = ({'canLose': 'overloaded', 'duplicates': 'busy', 'safe': 'ok'} as Record<string, Outcome['status']>)[r.key] ?? 'overloaded';
    return {
      status: level,
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.lost', value: r.lostOnLeaderFail, tone: TONE[level] },
        { labelKey: 'break.m.dupes', value: r.duplicates },
      ],
    };
  },
};
