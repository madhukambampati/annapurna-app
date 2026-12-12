export type Order = { method: 'POST' | 'GET'; actor: 'guest' | 'reader' | 'clerk'; quantity: string; protect: boolean; validate: boolean; online: boolean };
export interface Receipt { id: number; quantity: string }
export function handleOrder(req: Order, saved: Receipt | null) {
  const result = (status: number, body: string, receipt = saved) => ({ status, body, receipt });
  if (req.protect && req.actor === 'guest') return result(401, 'Sign in to access orders.');
  if (req.protect && req.actor !== 'clerk' && req.method === 'POST') return result(403, 'Read access only.');
  if (req.method === 'POST' && req.validate && !/^[1-9]$/.test(req.quantity)) return result(400, 'Quantity must be an integer from 1 to 9.');
  if (!req.online) return result(503, 'Storage temporarily unavailable.');
  if (req.method === 'GET') return saved ? result(200, JSON.stringify(saved)) : result(404, 'No receipt yet.');
  const receipt = { id: (saved?.id ?? 0) + 1, quantity: req.quantity };
  return result(201, JSON.stringify(receipt), receipt);
}

export const orders = [
  { id: 'A', customer: 1, amount: 30 }, { id: 'B', customer: 2, amount: 40 },
  { id: 'C', customer: 1, amount: 30 }, { id: 'C', customer: 1, amount: 30 },
  { id: 'D', customer: 2, amount: null },
];
const customers = [{ id: 1, region: 'East' }, { id: 2, region: 'West' }];

export function cleanSales(unique: boolean, known: boolean) {
  return orders.filter((r, i) => (!known || r.amount !== null) && (!unique || orders.findIndex(o => o.id === r.id) === i));
}

export const salesQuery = 'SELECT region, SUM(amount) FROM orders JOIN customers ON orders.customer = customers.id GROUP BY region';
/** One table pair and two aggregates. Parse the entire input before touching the example data. */
export function groupSales(rows: typeof orders, sql: string) {
  const match = /^select region, (sum\(amount\)|count\(\*\)) from orders (?:inner )?join customers on orders\.customer = customers\.id group by region;?$/i
    .exec(sql.trim().replace(/\s+/g, ' '));
  if (!match) return null;
  const revenue = match[1]!.toUpperCase() === 'SUM(AMOUNT)';
  const groups = new Map<string, number | null>();
  for (const row of rows) {
    for (const c of customers.filter(c => c.id === row.customer)) {
      const value = revenue ? row.amount : 1;
      groups.set(c.region, value === null ? groups.get(c.region) ?? null : (groups.get(c.region) ?? 0) + value);
    }
  }
  return { revenue, groups: Array.from(groups, ([name, value]) => ({ name, value })) };
}

export function sample(fault: string) {
  const spans = [['Gateway', 20], ['Checkout', 40], ['Database', fault === 'slow' ? 620 : 20]] as const;
  // Fixed ten-second window. Two requests have a failed write in the error example.
  const events = Array.from({ length: 10 }, (_, i) => ({
    status: fault === 'errors' && i < 2 ? 503 : 200,
    duration: spans.reduce((sum, [, ms]) => sum + ms, 0),
  }));
  return { spans, rate: events.length / 10, errors: events.filter(e => e.status >= 500).length / events.length * 100,
    latency: events.reduce((sum, e) => sum + e.duration, 0) / events.length, first: events[0]! };
}
