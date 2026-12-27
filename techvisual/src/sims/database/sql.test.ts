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

  it.each(['SELECT FROM;', 'select from orders;', 'SELECT'])('explains a missing column list for %s', query => {
    expect(text([query])).toContain('Choose columns after SELECT and before FROM');
  });

  it('selects, filters, orders and limits', () => {
    const out = text(["SELECT id, status FROM orders WHERE customer_id = 42 AND status = 'pending' ORDER BY id DESC LIMIT 3;"]);
    expect(out).toMatch(/\(3 rows\)|\([0-3] rows?\)/);
    expect(text(['SELECT COUNT(*) FROM customers'])).toContain(' 2000');
  });

  it('resolves quoted decimal integers before filtering, explaining and grading', () => {
    const query = 'SELECT id FROM orders WHERE customer_id = ';
    expect(text([query + "'42'"])).toBe(text([query + '42']));
    const { out, world } = run(['CREATE INDEX cust ON orders (customer_id)', "EXPLAIN ANALYZE " + query + "' +042 '"]);
    expect(out).toContain('  Index Cond: (customer_id = 42)');
    expect(world.last?.query.where[0]?.val).toBe(42);
    expect(DB_SIM.checks.index!(world, [])).toBe(true);
    expect(text(["EXPLAIN SELECT * FROM orders WHERE status = '42'"])).toContain("'42'::text");
    expect(text([query + "'-1'"])).toBe(text([query + '-1']));
  });

  it.each(["''", "'4.2'", "'4e2'", "'bad'", "'2147483648'", "'-2147483649'"])('rejects %s as an integer without credit', value => {
    const start = initialDb();
    const result = DB_SIM.run(start, ['SELECT id FROM orders WHERE customer_id = ' + value]);
    expect(result.error).toBe(true);
    expect(result.lines[0]).toContain('type integer');
    expect(result.world).toEqual(start);
  });

  it('reports negative limits without running the query, but accepts zero', () => {
    for (const limit of ['-1', '- 2']) {
      const start = initialDb();
      const result = DB_SIM.run(start, ['SELECT * FROM orders WHERE customer_id = 42 LIMIT ' + limit]);
      expect(result.error).toBe(true);
      expect(result.lines).toEqual(['ERROR:  LIMIT must not be negative']);
      expect(result.world).toEqual(start);
    }
    expect(text(['SELECT * FROM orders LIMIT 0'])).toContain('(0 rows)');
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

describe('plan evidence and result counts', () => {
  it('requires execution evidence for the specified unindexed lookup', () => {
    for (const q of ['SELECT * FROM orders WHERE customer_id=42', 'EXPLAIN SELECT * FROM orders WHERE customer_id=42',
      'EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id=33', 'EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id=42 LIMIT 1']) {
      expect(DB_SIM.checks.slow!(run([q]).world, []), q).toBe(false);
    }
    expect(DB_SIM.checks.slow!(run(['EXPLAIN ANALYZE SELECT id FROM orders WHERE customer_id=42']).world, [])).toBe(true);
  });

  it('requires a new matching plan after adding each index', () => {
    const setup = ['CREATE INDEX by_customer ON orders (customer_id)', 'CREATE INDEX by_status ON orders (status)'];
    const queries = ["SELECT * FROM orders WHERE customer_id=42", "SELECT * FROM orders WHERE status='paid'"];
    const plain = run([...setup, ...queries]).world;
    expect(DB_SIM.checks.index!(plain, [])).toBe(false);
    expect(DB_SIM.checks.selectivity!(plain, [])).toBe(false);
    const plans = run([...setup, ...queries.map(q => 'EXPLAIN ' + q)]).world;
    expect(DB_SIM.checks.index!(plans, [])).toBe(true);
    expect(DB_SIM.checks.selectivity!(plans, [])).toBe(true);
    const composite = [...setup, 'CREATE INDEX both ON orders (customer_id,status)'];
    expect(DB_SIM.checks.composite!(run([...composite, "EXPLAIN SELECT * FROM orders WHERE customer_id=33 AND status='paid'"]).world, [])).toBe(false);
  });

  it('applies limits after aggregation or sorting and stops ordinary scans as soon as possible', () => {
    expect(run(['SELECT * FROM orders LIMIT 1']).world.last).toMatchObject({ examined: 1, matched: 20000, returned: 1 });
    expect(run(['SELECT * FROM orders ORDER BY id DESC LIMIT 1']).world.last).toMatchObject({ examined: 20000, returned: 1 });
    expect(run(['SELECT * FROM orders LIMIT 0']).world.last).toMatchObject({ examined: 0, returned: 0 });
    expect(text(['SELECT COUNT(*) FROM orders LIMIT 1'])).toContain(' 20000');
    expect(text(['SELECT COUNT(*) FROM orders LIMIT 0'])).toContain('(0 rows)');
    expect(text(['EXPLAIN ANALYZE SELECT * FROM orders LIMIT 1'])).toContain('Rows examined: 1');
  });

  it('rejects unsupported relation names in describe and index commands', () => {
    expect(text(['\\d constructor'])).toContain('Did not find');
    expect(text(['CREATE INDEX x ON constructor(id)'])).toContain('does not exist');
  });
});

describe('SQL console meta-commands', () => {
  it('lists tables with bare \\d without credit until the learner describes orders', () => {
    const list = run(['\\d']);
    expect(list.out).toEqual(run(['\\dt']).out);
    expect(list.out.join(' ')).toContain('orders');
    expect(list.out.join(' ')).toContain('customers');
    expect(DB_SIM.checks.explore!(list.world, [])).toBe(false);
    const described = run(['\\d\t orders;']);
    expect(described.out[0]).toContain('public.orders');
    expect(DB_SIM.checks.explore!(described.world, [])).toBe(true);
  });

  it.each(['\\d ""', "\\d ''", '\\d orders extra', '\\d orders; SELECT', '\\di extra', '\\dt junk'])(
    'rejects unsupported arguments in %s without recording work', command => {
      const start = initialDb();
      const result = DB_SIM.run(start, [command]);
      expect(result.error).toBe(true);
      expect(result.lines[0]).toContain('\\d');
      expect(result.world).toBe(start);
    },
  );

  it.each(['\\?', '\\h', '-h', '--help'])('shows the SQL lab help for %s', command => {
    const { world, out } = run([command]);
    expect(out).toEqual(run(['help']).out);
    expect(DB_SIM.run(world, [command]).help).toBe(true);
    expect(world).toEqual(initialDb());
  });
});
