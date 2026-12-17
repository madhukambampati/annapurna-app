import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import CommandScene from './CommandScene';
import { plan } from './commandPlan';
import { type DbWorld, ORDER_COUNT } from './sql';

function attempt(world: DbWorld, exercise: 'guided' | 'challenge', step: number, sql?: string) {
  const goal = plan[exercise].steps[step]!;
  const argv = [sql ?? goal.example];
  const result = plan.sim.run(world, argv);
  expect(result.error, result.lines.join(' ')).toBeFalsy();
  const verdict = goal.check({ before: world, after: result.world, lines: result.lines, argv });
  return { world: result.world, verdict };
}

const scene = (world: DbWorld) => renderToStaticMarkup(createElement(CommandScene, { world }));

describe('SQL command practice', () => {
  it.each([['guided', 47], ['challenge', 4]] as const)('runs the %s sequence with a fresh measurement after indexing', (exercise, matches) => {
    expect(plan.sim.raw).toBe(true);
    let world = plan.sim.initial();
    expect(scene(world)).toContain('No query yet');
    for (const [i] of plan[exercise].steps.entries()) {
      const passed = attempt(world, exercise, i);
      expect(passed.verdict).toBe(true);
      world = passed.world;
      expect(world.last?.returned).toBe(matches);
      expect(world.last?.examined).toBe(i < 3 ? ORDER_COUNT : matches);
      expect(scene(world)).toContain(i < 3 ? 'Full scan' : 'Index scan');
    }
    expect(scene(world)).toContain(`<dd>${matches}</dd>`);
    expect(world.indexes.filter(ix => !ix.builtIn)).toHaveLength(1);
  });

  it('accepts equivalent fields, predicate ordering, whitespace, case and custom index names', () => {
    const sql = "select status, ID from orders where status='paid' and CUSTOMER_ID = 33 order BY id";
    let world = plan.sim.initial();
    for (const [i, line] of [
      sql,
      'explain analyze ' + sql,
      'create INDEX mine on Orders(status, customer_id);',
      "EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id=33 AND status='paid'",
    ].entries()) {
      const result = attempt(world, 'challenge', i, line);
      expect(result.verdict).toBe(true);
      world = result.world;
    }
    expect(world.last?.index).toBe('mine');
  });

  it.each([
    ['SELECT id FROM customers', /people/],
    ['SELECT id FROM orders WHERE id = 42', /buyer/],
    ['SELECT id FROM orders WHERE customer_id = 43', /customer 42/],
    ['SELECT COUNT(*) FROM orders WHERE customer_id = 42', /total/],
    ['SELECT status FROM orders WHERE customer_id = 42', /id field/],
    ['SELECT * FROM orders WHERE customer_id = 42 LIMIT 5', /limit/],
    ['EXPLAIN ANALYZE SELECT id FROM orders WHERE customer_id = 42', /records/],
  ] as const)('rejects a valid but off-target lookup, %s', (query, expected) => {
    expect(attempt(plan.sim.initial(), 'guided', 0, query).verdict).toMatch(expected);
  });

  it('shows rows actually returned for a limited query and still rejects incomplete work', () => {
    const result = attempt(plan.sim.initial(), 'guided', 0, 'SELECT id FROM orders WHERE customer_id = 42 LIMIT 1');
    expect(result.verdict).toMatch(/limit/);
    expect(scene(result.world)).toContain('<dt>Rows returned</dt><dd>1</dd>');
  });

  it('cannot reuse an old scan, a plain result or an estimate as a new measurement', () => {
    const before = attempt(plan.sim.initial(), 'guided', 1).world;
    expect(attempt(before, 'guided', 1, 'help').verdict).toMatch(/new lookup/);
    expect(attempt(before, 'guided', 1, 'SELECT * FROM orders WHERE customer_id = 42').verdict).toMatch(/Measure/);
    expect(attempt(before, 'guided', 1, 'EXPLAIN SELECT * FROM orders WHERE customer_id = 42').verdict).toMatch(/estimate/);
    expect(attempt(before, 'guided', 3).verdict).toMatch(/whole table/);
    const withIndex = attempt(before, 'guided', 2).world;
    expect(attempt(withIndex, 'guided', 1).verdict).toMatch(/already/);
    expect(attempt(withIndex, 'guided', 2, '\\di').verdict).toMatch(/did not add/);
  });

  it('requires paid orders, a matching composite index and proof that no extra rows were checked', () => {
    const world = plan.sim.initial();
    expect(attempt(world, 'challenge', 0, 'SELECT id FROM orders WHERE customer_id = 33').verdict).toMatch(/paid/);
    expect(attempt(world, 'challenge', 2, 'CREATE INDEX wrong ON customers (id)').verdict).toMatch(/different table/);
    const partial = attempt(world, 'challenge', 2, 'CREATE INDEX narrow ON orders (customer_id)');
    expect(partial.verdict).toMatch(/two fields/);
    expect(attempt(partial.world, 'challenge', 3).verdict).toMatch(/extra rows/);
    const combined = attempt(partial.world, 'challenge', 2).world;
    expect(attempt(combined, 'challenge', 3).verdict).toBe(true);
  });
});
