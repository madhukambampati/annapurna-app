/** A bank transfer with and without a transaction, and the lost update under concurrency. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type Crash = 'none' | 'afterDebit';

/**
 * Move 100 from account A to account B: UPDATE A -100; UPDATE B +100.
 * A starts with 500 (or 50 when `low`, with CHECK (balance >= 0)); B starts with 500.
 */
export function transfer(crash: Crash, txn: boolean, low: boolean) {
  const a0 = low ? 50 : 500, b0 = 500;
  const debitOk = !low;
  if (txn) {
    if (!debitOk) return { a: a0, b: b0, key: 'rolledBack' };
    if (crash === 'afterDebit') return { a: a0, b: b0, key: 'recovered' };
    return { a: a0 - 100, b: b0 + 100, key: 'committed' };
  }
  // Autocommit: each statement stands alone.
  const a = debitOk ? a0 - 100 : a0;
  if (crash === 'afterDebit') return { a, b: b0, key: debitOk ? 'lost' : 'nothing' };
  return { a, b: b0 + 100, key: debitOk ? 'okNoTxn' : 'created' };
}

export const EXPERIMENT: PanelModel = {
  testId: 'txn-exp',
  controls: [
    { kind: 'toggle', id: 'txn', labelKey: 'exp.txn', initial: false },
    { kind: 'choice', id: 'crash', labelKey: 'exp.crash', options: [{ value: 'none', labelKey: 'exp.crash.none' }, { value: 'afterDebit', labelKey: 'exp.crash.afterDebit' }], initial: 'afterDebit' },
    { kind: 'toggle', id: 'low', labelKey: 'exp.low', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const low = x.low as boolean;
    const r = transfer(x.crash as Crash, x.txn as boolean, low);
    const before = (low ? 50 : 500) + 500;
    const total = r.a + r.b;
    const consistent = total === before;
    return {
      status: consistent ? 'ok' : 'overloaded',
      statusKey: `exp.status.${r.key}`,
      vars: { diff: Math.abs(total - before) },
      metrics: [
        { labelKey: 'exp.m.a', value: r.a },
        { labelKey: 'exp.m.b', value: r.b },
        { labelKey: 'exp.m.total', value: `${total} / ${before}`, tone: consistent ? 'ok' : 'bad' },
      ],
    };
  },
};

export type Level = 'rc' | 'rr' | 'ser';
export type Pattern = 'readWrite' | 'atomic' | 'forUpdate';

/**
 * Two buyers try to buy the last item (stock = 1) at the same moment.
 * readWrite: SELECT stock, then UPDATE stock = <value read> - 1. atomic: UPDATE ... SET stock = stock - 1 WHERE stock > 0.
 * forUpdate: SELECT ... FOR UPDATE, then UPDATE. Behaviour follows PostgreSQL.
 */
export function lastItem(level: Level, pattern: Pattern) {
  if (pattern === 'atomic') return { sold: 1, stock: 0, retry: false, key: 'atomic' };
  if (pattern === 'forUpdate') return level === 'rc' ? { sold: 1, stock: 0, retry: false, key: 'locked' } : { sold: 1, stock: 0, retry: true, key: 'lockedRetry' };
  if (level === 'rc') return { sold: 2, stock: 0, retry: false, key: 'lostUpdate' };
  return { sold: 1, stock: 0, retry: true, key: 'serialization' };
}

export const BREAK_IT: PanelModel = {
  testId: 'txn-break',
  controls: [
    { kind: 'choice', id: 'pattern', labelKey: 'break.pattern', options: (['readWrite', 'atomic', 'forUpdate'] as const).map((v) => ({ value: v, labelKey: `break.pattern.${v}` })), initial: 'readWrite' },
    { kind: 'choice', id: 'level', labelKey: 'break.level', options: (['rc', 'rr', 'ser'] as const).map((v) => ({ value: v, labelKey: `break.level.${v}` })), initial: 'rc' },
  ],
  evaluate(x: Inputs): Outcome {
    const r = lastItem(x.level as Level, x.pattern as Pattern);
    return {
      status: r.sold > 1 ? 'overloaded' : r.retry ? 'busy' : 'ok',
      statusKey: `break.status.${r.key}`,
      metrics: [
        { labelKey: 'break.m.sold', value: r.sold, tone: r.sold > 1 ? 'bad' : 'ok' },
        { labelKey: 'break.m.stock', value: r.stock },
        { labelKey: 'break.m.retry', value: r.retry ? '@break.yes' : '@break.no' },
      ],
    };
  },
};
