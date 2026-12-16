import { applyChange, CUSTOMERS, integrity, join, ORDERS } from '../../../lessons/sql-tables-joins/sim';
import { check, part } from '../guideParts';
import type { Activity } from '../types';

const guide: Activity = {
  heading: 'Match a customer to an order',
  layout: 'tables',
  see: 'A shop stores people and their purchases on two lists. A receipt carries the customer number. The number tells you whose receipt it is, even when names look alike.',
  predict: check('Asha has two receipts with customer number 1. How many matched rows should include Asha?', ['One', 'Two', 'Three'], 1, 'Each matching receipt gets its own result row. Two matches mean two rows.', ["One person can appear once per matching receipt. Count the receipts.", "", "The customer row supplies details for each match. It is not an extra receipt."]),
  interact: 'Run the match. Compare the numbers on the two lists and see which rows appear together.',
  understand: 'A join pairs rows by matching values. A foreign key checks whether stored references are valid. The join works even without that check.',
  practise: 'Turn on Keep customers without orders. Confirm that Chen appears with no receipt number.',
  break: 'Add a receipt for customer 9 when there is no customer 9. Look at the order list and matched results.',
  fix: 'Select Apply the customer number rule. The simulation removes the unmatched receipt before enabling the rule. Retry receipt #104 and check whether the database accepts it.',
  validate: check('What should a left join show for a customer who has never ordered?', ['A made-up receipt', 'No customer row', 'Their customer row with no receipt values'], 2, 'A left join keeps each row from the customer table even when no receipt matches.', ["There is no receipt to supply a value. What should the empty side contain?", "The customer table is on the left. Its row is retained.", ""]),
  terms: [['Table', 'Rows of records with named columns.'], ['Key', 'A value that identifies a record.'], ['Join', 'A way to put related records together.']],
  choices: ['Only customers with orders', 'Keep customers without orders'], run: 'Match rows', faultLabel: 'Add unmatched receipt', fixLabel: 'Apply the customer number rule', retryLabel: 'Retry receipt #104', positions: 2,
  frame: ({ input, position, fault, fixed }) => {
    const ran = position > 0;
    const data = fault || (fixed && ran)
      ? applyChange('orphan', fixed)
      : { customers: CUSTOMERS, orders: ORDERS, rejected: false };
    const rows = join(input ? 'left' : 'inner', false, data.customers, data.orders);
    const checkData = integrity(data.customers, data.orders);
    let result = ran ? `${rows.length} result rows` : 'Ready to match';
    let caption = 'The match compares customer numbers. A receipt is never matched by name.';
    if (data.rejected) {
      result = 'Receipt #104 rejected';
      caption = `Customer 9 is missing. The rule blocked the new receipt. The table still has ${data.orders.length} receipts and ${checkData.orphans} unmatched receipts.`;
    } else if (checkData.orphans) {
      result = `${checkData.orphans} unmatched receipt`;
      caption = 'Receipt #104 points to customer 9. It appears in Receipts and has no match in the customer list.';
    } else if (fixed) {
      result = 'Customer number rule on';
      caption = 'The original receipts are back. Retry receipt #104 to test the rule with customer 9.';
    }
    return {
      parts: [
        part('customers', 'table', 'Customers', 'Customer number · name', undefined, data.customers.map((r) => `${r.id} · ${r.name}`)),
        part('orders', 'table', 'Receipts', 'Receipt number · customer number', fault ? 'bad' : undefined, data.orders.map((r) => `#${r.id} · customer ${r.customerId}`)),
        part('join', 'table', 'Matched results', ran ? `${rows.length} rows` : 'Run the match to see the results', ran ? 'good' : undefined, ran ? rows.map((r) => `${r.name} · ${r.orderId === null ? 'no receipt' : `#${r.orderId}`}`) : []),
      ],
      result, caption, recovered: data.rejected && checkData.orphans === 0,
    };
  },
};

export default guide;
