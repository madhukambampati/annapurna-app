import { useState } from 'react';
import { CUSTOMERS, join, ORDERS, type Row } from '../lessons/sql-tables-joins/sim';

type Match = 'inner' | 'left';
const example = 'JOIN orders ON customers.id = orders.customer_id';

function matchClause(clause: string): string {
  const sql = clause.trim().replace(/;$/, '').trim().toLowerCase().replace(/\s+/g, ' ').replace(/\s*\.\s*/g, '.');
  if (sql.startsWith('select ')) return 'The SELECT and FROM lines are already supplied. Enter only the JOIN line below them.';
  const parts = /^(?:(inner|left(?: outer)?) )?join orders on (.+)$/.exec(sql);
  if (!parts) return 'Use JOIN orders ON followed by the rule for matching customers to their orders. This exercise accepts INNER JOIN and LEFT JOIN.';
  const keys = parts[2]!.split('=').map(key => key.trim()).sort();
  if (keys.length !== 2 || keys[0] !== 'customers.id' || keys[1] !== 'orders.customer_id') {
    return 'An order ID identifies the purchase. To find its owner, compare customers.id with orders.customer_id using =.';
  }
  return parts[1]?.startsWith('left') ? 'left' : 'inner';
}

export default function JoinPractice({ onComplete }: { onComplete: () => void }) {
  const [clause, setClause] = useState('');
  const [tried, setTried] = useState<Match[]>([]);
  const [rows, setRows] = useState<Row[]>([]);
  const [message, setMessage] = useState('');
  function run() {
    const kind = matchClause(clause);
    if (kind !== 'inner' && kind !== 'left') {
      setRows([]);
      setMessage(kind);
      return;
    }
    const matches = join(kind, false);
    setRows(matches);
    const next: Match[] = tried.includes(kind) ? tried : [...tried, kind];
    setTried(next);
    const explanation = kind === 'left'
      ? 'LEFT JOIN keeps Chen even without an order. NULL means there is no matching order value.'
      : 'INNER JOIN shows only matches. Asha has two orders, Ben has one and Chen has none.';
    const hint = kind === 'left' ? 'Start the line with INNER JOIN to see only matches.' : 'Start the line with LEFT JOIN to keep every customer.';
    setMessage(matches.length + ' rows. ' + explanation + ' ' + (next.length === 2 ? 'Practice complete. Changing the join changed which customers appeared.' : hint));
    if (next.length === 2 && tried.length === 1) onComplete();
  }

  return <>
    <p>Find each customer’s orders, then include people who have never ordered. A JOIN pairs rows that meet a rule. Write the rule after <code>ON</code>.</p>
    <p>Customers (ID → name) · {CUSTOMERS.map(c => c.id + ' → ' + c.name).join(', ')}</p>
    <p>Orders (order ID → customer ID) · {ORDERS.map(o => o.id + ' → ' + o.customerId).join(', ')}</p>
    <p>The first two lines choose the columns and start with customers. The dot in <code>customers.id</code> means “the id column in the customers table”. Type <code>{example}</code> as the last line. Then try <code>LEFT JOIN</code> with the same rule.</p>
    <pre className="code-block">{'SELECT customers.name, orders.id, orders.total\nFROM customers'}</pre>
    <div className="field">
      <label htmlFor="sql-first-join">SQL JOIN clause</label>
      <textarea id="sql-first-join" cols={1} autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={240}
        value={clause} onChange={e => setClause(e.target.value)} />
    </div>
    <button type="button" className="btn btn--primary" disabled={!clause.trim()} onClick={run}>Run query</button>{' '}
    <button type="button" className="btn" onClick={() => { setClause(''); setRows([]); setTried([]); setMessage('Reset. Start with the matching orders.'); }}>Reset practice</button>
    <p role="status">{message}</p>
    {rows.length > 0 && <div className="table-scroll">
      <table className="model-table">
        <caption>Last query result</caption>
        <thead><tr><th scope="col">Customer</th><th scope="col">Order ID</th><th scope="col">Total</th></tr></thead>
        <tbody>{rows.map(row => <tr key={row.orderId ?? row.name}><td>{row.name}</td><td>{row.orderId ?? 'NULL'}</td><td>{row.total ?? 'NULL'}</td></tr>)}</tbody>
      </table>
    </div>}
  </>;
}
