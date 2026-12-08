/** Two small tables, a real join, and what keys protect. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export interface Customer { id: number; name: string }
export interface Order { id: number; customerId: number; total: number }

export const CUSTOMERS: readonly Customer[] = [{ id: 1, name: 'Asha' }, { id: 2, name: 'Ben' }, { id: 3, name: 'Chen' }];
export const ORDERS: readonly Order[] = [{ id: 101, customerId: 1, total: 250 }, { id: 102, customerId: 1, total: 90 }, { id: 103, customerId: 2, total: 40 }];

export type JoinKind = 'inner' | 'left' | 'cross';
export interface Row { name: string; orderId: number | null; total: number | null }

/**
 * SELECT c.name, o.id, o.total FROM customers c <kind> JOIN orders o ON o.customer_id = c.id [WHERE o.total > 50].
 * 'cross' is the same query with the ON condition forgotten. A NULL total fails the WHERE test, as in SQL.
 */
export function join(kind: JoinKind, filter: boolean, customers: readonly Customer[] = CUSTOMERS, orders: readonly Order[] = ORDERS): Row[] {
  const rows: Row[] = [];
  for (const c of customers) {
    const matches = kind === 'cross' ? orders : orders.filter((o) => o.customerId === c.id);
    for (const o of matches) rows.push({ name: c.name, orderId: o.id, total: o.total });
    if (kind === 'left' && matches.length === 0) rows.push({ name: c.name, orderId: null, total: null });
  }
  return filter ? rows.filter((r) => r.total !== null && r.total > 50) : rows;
}

const nul = (v: number | null) => (v === null ? '@exp.null' : v);

export const EXPERIMENT: PanelModel = {
  testId: 'sql-exp',
  controls: [
    { kind: 'choice', id: 'kind', labelKey: 'exp.kind', options: (['inner', 'left', 'cross'] as const).map((v) => ({ value: v, labelKey: `exp.kind.${v}` })), initial: 'inner' },
    { kind: 'toggle', id: 'filter', labelKey: 'exp.filter', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const kind = x.kind as JoinKind;
    const filter = x.filter as boolean;
    const rows = join(kind, filter);
    const missing = CUSTOMERS.filter((c) => !rows.some((r) => r.name === c.name)).map((c) => c.name);
    const key = kind === 'cross' ? 'cross' : kind === 'left' && filter ? 'leftFiltered' : kind;
    return {
      status: kind === 'cross' ? 'overloaded' : key === 'leftFiltered' ? 'busy' : 'ok',
      statusKey: `exp.status.${key}`,
      vars: { n: rows.length },
      metrics: [
        { labelKey: 'exp.m.rows', value: rows.length, ...(kind === 'cross' ? { tone: 'bad' as const } : {}) },
        { labelKey: 'exp.m.missing', value: missing.length ? missing.join(', ') : '@exp.none' },
      ],
      table: {
        headKeys: ['exp.h.name', 'exp.h.order', 'exp.h.total'],
        rows: rows.map((r) => ({ cells: [r.name, nul(r.orderId), nul(r.total)], ...(r.total === null ? { tone: 'warn' as const } : {}) })),
      },
    };
  },
};

export type Change = 'orphan' | 'deleteParent' | 'dupKey';

/** Apply a risky change, with or without PRIMARY KEY / FOREIGN KEY constraints. */
export function applyChange(change: Change, constraints: boolean) {
  if (constraints) return { rejected: true, customers: CUSTOMERS, orders: ORDERS };
  if (change === 'orphan') return { rejected: false, customers: CUSTOMERS, orders: [...ORDERS, { id: 104, customerId: 9, total: 60 }] };
  if (change === 'deleteParent') return { rejected: false, customers: CUSTOMERS.filter((c) => c.id !== 1), orders: ORDERS };
  return { rejected: false, customers: [...CUSTOMERS, { id: 2, name: 'Bina' }], orders: ORDERS };
}

/** Orders without a customer, repeated ids, and revenue in the table versus in a joined report. */
export function integrity(customers: readonly Customer[], orders: readonly Order[]) {
  const ids = customers.map((c) => c.id);
  const sum = (xs: (number | null)[]) => xs.reduce<number>((a, b) => a + (b ?? 0), 0);
  return {
    orphans: orders.filter((o) => !ids.includes(o.customerId)).length,
    duplicateIds: ids.length - new Set(ids).size,
    tableTotal: sum(orders.map((o) => o.total)),
    reportTotal: sum(join('inner', false, customers, orders).map((r) => r.total)),
  };
}

export const BREAK_IT: PanelModel = {
  testId: 'sql-break',
  controls: [
    { kind: 'choice', id: 'change', labelKey: 'break.change', options: (['orphan', 'deleteParent', 'dupKey'] as const).map((v) => ({ value: v, labelKey: `break.change.${v}` })), initial: 'orphan' },
    { kind: 'toggle', id: 'constraints', labelKey: 'break.constraints', initial: false },
  ],
  evaluate(x: Inputs): Outcome {
    const change = x.change as Change;
    const r = applyChange(change, x.constraints as boolean);
    const i = integrity(r.customers, r.orders);
    const wrong = i.tableTotal !== i.reportTotal;
    return {
      status: r.rejected ? 'ok' : 'overloaded',
      statusKey: r.rejected ? `break.status.rejected.${change}` : `break.status.${change}`,
      vars: { table: i.tableTotal, report: i.reportTotal },
      metrics: [
        { labelKey: 'break.m.orphans', value: i.orphans, ...(i.orphans ? { tone: 'bad' as const } : {}) },
        { labelKey: 'break.m.dups', value: i.duplicateIds, ...(i.duplicateIds ? { tone: 'bad' as const } : {}) },
        { labelKey: 'break.m.table', value: i.tableTotal },
        { labelKey: 'break.m.report', value: i.reportTotal, ...(wrong ? { tone: 'bad' as const } : {}) },
      ],
    };
  },
};
