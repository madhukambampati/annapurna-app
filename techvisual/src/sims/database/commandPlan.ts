import type { CommandPlan, Goal, Observation } from '../commands/plan';
import { grammars } from '../shared/commandHelp';
import { DB_SIM, type DbWorld } from './sql';

type Lookup = { customer: number; paidOnly: boolean };
type Stage = 'list' | 'baseline' | 'verify';

// Grade what the SQL engine parsed and measured, including alternatives such
// as SELECT *, a different index name or reversed equality conditions.
function lookupResult({ before, after }: Observation<DbWorld>, target: Lookup, stage: Stage): true | string {
  const scan = after.last;
  if (!scan || before.last === scan) return 'That action did not run a new lookup. The last scan stays on screen until you query the table again.';
  const { query } = scan;
  if (query.table !== 'orders') return 'The customers table describes people. Their purchases are in orders.';
  if (!query.where.some(c => c.col === 'customer_id' && c.op === '=' && c.val === target.customer)) {
    return `Look for customer ${target.customer}. The id field identifies an order, while customer_id identifies its buyer.`;
  }
  if (target.paidOnly && !query.where.some(c => c.col === 'status' && c.op === '=' && c.val === 'paid')) {
    return 'This report needs only orders with status exactly “paid”. Keep the customer condition too.';
  }
  if (query.where.length !== (target.paidOnly ? 2 : 1)) return 'Remove the extra conditions so the report covers every requested order.';
  if (query.cols === 'count') return 'A total hides the individual order IDs. The support team needs the IDs themselves.';
  if (query.cols !== '*' && !query.cols.includes('id')) return 'Include the id field so support can identify each order.';
  if (scan.returned < scan.matched) return 'The row limit cuts off matching orders. Include every match.';
  if (stage === 'list') return scan.mode === 'select' || 'That shows how the database searches. Ask it for the records themselves first.';
  if (scan.mode !== 'analyze') return scan.mode === 'explain'
    ? 'That plan is only an estimate. Ask for the simulated execution as well, including rows examined.'
    : 'You have the records. Measure the work behind the lookup to see how many rows the database examines.';
  if (stage === 'baseline') return scan.kind === 'seq' || 'An index is already helping this search. Undo its creation or restart to measure the original scan.';
  if (scan.kind !== 'index') return 'This still scans the whole table. Check that the index starts with the search fields.';
  return scan.examined === scan.returned || 'The index narrowed the search, but the database still checked extra rows. Cover both conditions in one index.';
}

function steps(target: Lookup): Goal<DbWorld>[] {
  const { customer, paidOnly } = target;
  const report = `${paidOnly ? 'paid ' : ''}orders for customer ${customer}`;
  const lookup = `SELECT id FROM orders WHERE customer_id = ${customer}${paidOnly ? " AND status = 'paid'" : ''};`;
  const measure = `EXPLAIN ANALYZE ${lookup}`;
  const fields = paidOnly ? ['customer_id', 'status'] : ['customer_id'];
  return [
    {
      goal: `List the IDs of all ${report}.`,
      example: lookup,
      why: 'SELECT chooses the fields to show. FROM names the table. WHERE keeps just the rows that match your request.',
      effect: 'Each ID belongs to one purchase. Compare the matching orders with the number of rows examined.',
      check: result => lookupResult(result, target, 'list'),
    },
    {
      goal: `Measure how many rows the database examines to find the ${report}.`,
      example: measure,
      why: 'EXPLAIN shows the search plan. Adding ANALYZE runs it in the simulation and reports how much work it took.',
      effect: 'The database checked every order to find a few matches. This is a sequential scan.',
      check: result => lookupResult(result, target, 'baseline'),
    },
    {
      goal: paidOnly
        ? 'Create one index on orders starting with both search fields, in either order.'
        : 'Create an index on orders starting with the buyer’s ID.',
      example: `CREATE INDEX by_customer ON orders (${fields.join(', ')});`,
      why: 'Give the index a name of your choice. Put the search fields in parentheses so the database can locate matching rows quickly.',
      effect: 'The index is ready. The chart still shows your previous lookup until you run another one.',
      check: ({ before, after }) => {
        const added = after.indexes.find(ix => !before.indexes.some(old => old.name === ix.name));
        if (!added) return 'That action did not add an index. Choose a new name and the fields you search by.';
        if (added.table !== 'orders') return 'You indexed a different table. The report reads orders.';
        const leading = added.columns.slice(0, fields.length);
        return fields.every(field => leading.includes(field)) || (paidOnly
          ? 'The first two fields must cover both the buyer and the payment status. Try another name or undo this index.'
          : 'The first field must identify the buyer. Other fields group orders differently.');
      },
    },
    {
      goal: `Measure the lookup for ${report} again. Verify that the index skips every nonmatching row.`,
      example: measure,
      why: 'Repeat the same measurement so you can compare rows examined before and after the change.',
      effect: 'The index points to the matching orders. This simulation now examines just those rows.',
      check: result => lookupResult(result, target, 'verify'),
    },
  ];
}

export const plan: CommandPlan<DbWorld> = {
  completions: [...grammars.sql.commands, 'EXPLAIN ANALYZE', 'CREATE INDEX', 'DROP INDEX'],
  sim: DB_SIM,
  concept: 'SQL is a language for asking a database questions. Each row in the orders table represents one purchase. Like the index in a book, a database index points to where you can find a particular entry.',
  guided: {
    title: 'Speed up an order lookup',
    brief: 'Support needs the order IDs for customer 42. In orders, id identifies the purchase and customer_id identifies the buyer.',
    steps: steps({ customer: 42, paidOnly: false }),
    takeaway: 'The same orders came back with fewer rows examined. For two conditions, combine them with AND. You can put both fields in one index, separated by a comma.',
  },
  challenge: {
    title: 'Investigate a payment enquiry',
    brief: 'Support now needs customer 33’s paid orders. Use the orders table and its id, customer_id and status fields. Text values such as paid go in single quotes.',
    steps: steps({ customer: 33, paidOnly: true }),
    takeaway: 'Both conditions use exact matches, so either field can come first here. For searches by customer alone, putting the customer first also helps those lookups.',
  },
};
