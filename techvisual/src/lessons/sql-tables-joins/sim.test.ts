import { describe, expect, it } from 'vitest';
import { applyChange, integrity, join } from './sim';

describe('joins', () => {
  it('an inner join returns only customers with orders', () => {
    expect(join('inner', false).map((r) => `${r.name}:${r.total}`)).toEqual(['Asha:250', 'Asha:90', 'Ben:40']);
  });
  it('a left join keeps every customer, with NULL where there is no order', () => {
    const rows = join('left', false);
    expect(rows).toHaveLength(4);
    expect(rows.at(-1)).toEqual({ name: 'Chen', orderId: null, total: null });
  });
  it('forgetting ON pairs every customer with every order', () => {
    expect(join('cross', false)).toHaveLength(9);
  });
  it('a WHERE on the right table drops the NULL rows a left join added', () => {
    expect(join('left', true).map((r) => r.name)).toEqual(['Asha', 'Asha']);
  });
});

describe('keys protect the data', () => {
  it('with constraints, every risky change is rejected and the data stays consistent', () => {
    for (const c of ['orphan', 'deleteParent', 'dupKey'] as const) {
      const r = applyChange(c, true);
      expect(r.rejected).toBe(true);
      expect(integrity(r.customers, r.orders)).toEqual({ orphans: 0, duplicateIds: 0, tableTotal: 380, reportTotal: 380 });
    }
  });
  it('without constraints, reports silently disagree with the table', () => {
    const orphan = applyChange('orphan', false);
    expect(integrity(orphan.customers, orphan.orders)).toEqual({ orphans: 1, duplicateIds: 0, tableTotal: 440, reportTotal: 380 });
    const del = applyChange('deleteParent', false);
    expect(integrity(del.customers, del.orders)).toMatchObject({ orphans: 2, reportTotal: 40 });
    const dup = applyChange('dupKey', false);
    expect(integrity(dup.customers, dup.orders)).toMatchObject({ duplicateIds: 1, reportTotal: 420 });
  });
});
