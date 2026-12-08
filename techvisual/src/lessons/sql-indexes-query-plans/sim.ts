/** A toy query planner: when an index is used, what it saves, and what it costs. Times are illustrative. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type Index = 'none' | 'customer' | 'customerDate';
export type Query = 'eq' | 'top' | 'big';
export type Plan = 'seq' | 'idx' | 'idxSort' | 'idxOrdered';

/** Each customer has about 20 orders. */
export const ORDERS_PER_CUSTOMER = 20;
const SEQ_MS_PER_ROW = 0.0001; // reading rows in order, page by page
const IDX_MS_PER_ROW = 0.01; // one random lookup per matching row
const IDX_DESCENT_MS = 0.05; // walking down the B-tree

export function plan(rows: number, index: Index, query: Query) {
  const matches = query === 'big' ? rows : ORDERS_PER_CUSTOMER;
  const returned = query === 'top' ? 10 : matches;
  const seqMs = rows * SEQ_MS_PER_ROW;
  let p: Plan = 'seq';
  let read = rows;
  if (index !== 'none') {
    const want: Plan = query === 'top' && index === 'customerDate' ? 'idxOrdered' : query === 'top' ? 'idxSort' : 'idx';
    const idxRead = want === 'idxOrdered' ? returned : matches;
    // Like a real planner: pick the index only when it is estimated to be cheaper than reading everything.
    if (IDX_DESCENT_MS + idxRead * IDX_MS_PER_ROW < seqMs) { p = want; read = idxRead; }
  }
  const ms = p === 'seq' ? seqMs : IDX_DESCENT_MS + read * IDX_MS_PER_ROW;
  return { plan: p, read, returned, ms: Math.round(ms * 100) / 100 };
}

const speed = (ms: number) => (ms < 10 ? 'ok' : ms < 100 ? 'busy' : 'overloaded') as 'ok' | 'busy' | 'overloaded';

export const EXPERIMENT: PanelModel = {
  testId: 'idx-exp',
  controls: [
    { kind: 'slider', id: 'rows', labelKey: 'exp.rows', min: 10_000, max: 10_000_000, step: 10_000, initial: 1_000_000, unitKey: 'exp.rowsUnit' },
    { kind: 'choice', id: 'index', labelKey: 'exp.index', options: (['none', 'customer', 'customerDate'] as const).map((v) => ({ value: v, labelKey: `exp.index.${v}` })), initial: 'none' },
    { kind: 'choice', id: 'query', labelKey: 'exp.query', options: (['eq', 'top', 'big'] as const).map((v) => ({ value: v, labelKey: `exp.query.${v}` })), initial: 'eq' },
  ],
  evaluate(x: Inputs): Outcome {
    const index = x.index as Index;
    const r = plan(x.rows as number, index, x.query as Query);
    const key = r.plan === 'seq' && index !== 'none' ? 'seqChosen' : r.plan;
    return {
      status: speed(r.ms),
      statusKey: `exp.status.${key}`,
      metrics: [
        { labelKey: 'exp.m.plan', value: `@exp.plan.${r.plan}` },
        { labelKey: 'exp.m.read', value: r.read },
        { labelKey: 'exp.m.returned', value: r.returned },
        { labelKey: 'exp.m.ms', value: r.ms, tone: speed(r.ms) === 'ok' ? 'ok' : speed(r.ms) === 'busy' ? 'warn' : 'bad' },
      ],
    };
  },
};

export type Where = 'plain' | 'cast' | 'func' | 'or';

/** orders has 1,000,000 rows and an index on customer_id. Which WHERE forms can use it? */
export function sargable(where: Where): boolean {
  return where === 'plain';
}

export const BREAK_IT: PanelModel = {
  testId: 'idx-break',
  controls: [
    { kind: 'choice', id: 'where', labelKey: 'break.where', options: (['plain', 'cast', 'func', 'or'] as const).map((v) => ({ value: v, labelKey: `break.where.${v}` })), initial: 'cast' },
    { kind: 'slider', id: 'indexes', labelKey: 'break.indexes', min: 1, max: 8, step: 1, initial: 2 },
  ],
  evaluate(x: Inputs): Outcome {
    const where = x.where as Where;
    const n = x.indexes as number;
    const r = sargable(where) ? plan(1_000_000, 'customer', 'eq') : plan(1_000_000, 'none', 'eq');
    const key = r.plan === 'seq' ? where : n >= 6 ? 'manyIndexes' : 'fine';
    return {
      status: r.plan === 'seq' ? 'overloaded' : n >= 6 ? 'busy' : 'ok',
      statusKey: `break.status.${key}`,
      vars: { n },
      metrics: [
        { labelKey: 'break.m.plan', value: `@exp.plan.${r.plan}` },
        { labelKey: 'break.m.read', value: r.read, tone: r.plan === 'seq' ? 'bad' : 'ok' },
        { labelKey: 'break.m.ms', value: r.ms },
        { labelKey: 'break.m.writes', value: 1 + n, ...(n >= 6 ? { tone: 'warn' as const } : {}) },
      ],
    };
  },
};
