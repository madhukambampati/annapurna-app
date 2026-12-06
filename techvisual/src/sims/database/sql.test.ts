import { describe, expect, it } from 'vitest';
import { LABS } from '../../data/labs';
import { script } from '../shared/labSim';
import { DB_SIM, initialDb, tables } from './sql';

const lab = LABS.find((l) => l.id === 'database')!;
const run = (lines: string[]) => script(DB_SIM, lines);
const text = (lines: string[]) => run(lines).out.join('\n');

describe('sql engine', () => {
  it('generates the same data every time', () => {
    expect(tables().orders!.rows.length).toBe(20000);
    expect(tables().orders!.rows[0]).toEqual(tables().orders!.rows[0]);
    const n42 = tables().orders!.rows.filter((r) => r.customer_id === 42).length;
    expect(n42).toBeGreaterThan(30);
    expect(n42).toBeLessThan(80);
  });

  it('selects, filters, orders and limits', () => {
    const out = text(["SELECT id, status FROM orders WHERE customer_id = 42 AND status = 'pending' ORDER BY id DESC LIMIT 3;"]);
    expect(out).toMatch(/\(3 rows\)|\([0-3] rows?\)/);
    expect(text(['SELECT COUNT(*) FROM customers'])).toContain(' 2000');
  });

  it('reports errors like a database would', () => {
    expect(text(['SELECT * FROM order'])).toContain('relation "order" does not exist');
    expect(text(['SELECT nope FROM orders'])).toContain('column "nope" does not exist');
    expect(text(['SELECT * FROM orders WHERE status = paid'])).toContain('ERROR');
    expect(text(['SELECT * FROM orders WHERE customer_id = 42 OR id = 1'])).toContain('OR is not supported');
    expect(text(['DELETE FROM orders'])).toContain('read-only');
    expect(text(['DROP INDEX orders_pkey'])).toContain('cannot drop');
  });

  it('uses a sequential scan without an index and an index scan with one', () => {
    const q = 'EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 42;';
    expect(text([q])).toContain('Seq Scan on orders');
    const after = text(['CREATE INDEX orders_customer_idx ON orders (customer_id);', q]);
    expect(after).toContain('Index Scan using orders_customer_idx on orders');
    expect(after).not.toContain('Rows examined: 20000');
  });

  it('ignores an index on a low-selectivity column', () => {
    const out = text(['CREATE INDEX orders_status_idx ON orders (status);', "EXPLAIN SELECT * FROM orders WHERE status = 'paid';", "EXPLAIN SELECT * FROM orders WHERE status = 'cancelled';"]);
    expect(out).toContain("Seq Scan on orders");
    expect(out.split('\n').filter((l) => l.startsWith('Seq Scan')).length).toBeGreaterThanOrEqual(1);
  });

  it('a composite index answers both conditions without a filter', () => {
    const out = text(['CREATE INDEX orders_customer_status_idx ON orders (customer_id, status);', "EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 42 AND status = 'pending';"]);
    expect(out).toContain("Index Cond: (customer_id = 42) AND (status = 'pending'::text)");
    expect(out).not.toContain('Filter:');
  });

  it('a composite index in the wrong order does not help the leading-column query', () => {
    const out = text(['CREATE INDEX wrong_idx ON orders (status, customer_id);', 'EXPLAIN SELECT * FROM orders WHERE customer_id = 42;']);
    expect(out).toContain('Seq Scan');
  });
});

describe('database lab tasks', () => {
  it('none pass at the start', () => {
    for (const t of lab.tasks) expect(DB_SIM.checks[t.id]!(initialDb(), []), t.id).toBe(false);
  });

  it('the hinted commands complete every task', () => {
    const { world } = run([
      '\\d orders',
      'EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 42;',
      'CREATE INDEX orders_customer_idx ON orders (customer_id);',
      'EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 42;',
      'CREATE INDEX orders_status_idx ON orders (status);',
      "EXPLAIN SELECT * FROM orders WHERE status = 'paid';",
      'CREATE INDEX orders_customer_status_idx ON orders (customer_id, status);',
      "EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 42 AND status = 'pending';",
    ]);
    for (const t of lab.tasks) expect(DB_SIM.checks[t.id]!(world, []), t.id).toBe(true);
  });
});
