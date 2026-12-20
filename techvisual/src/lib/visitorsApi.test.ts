import { webcrypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { onRequest } from '../../functions/api/visitors';

// Load SQLite through Node. Vite's browser module list on Node 22 does not
// include this built-in, even when the runtime has SQLite enabled.
const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite') as typeof import('node:sqlite');
const origin = 'https://techvisual.pages.dev';
const endpoint = origin + '/api/visitors';
const schema = readFileSync('migrations/0001_visitors.sql', 'utf8');
const id = '87ecc84c-8406-4ff9-b63e-a08fd2b34e91';
const other = '787b6f26-4d9c-41b0-a2cc-d40867bdb257';
const start = Date.UTC(2026, 11, 20);
const month = 30 * 86_400_000;
let sql: InstanceType<typeof DatabaseSync>;

// Run the actual migration, triggers and Function SQL against in-memory SQLite.
class Bound {
  constructor(readonly query: string, readonly args: (number | string)[] = []) {}
  bind(...args: (number | string)[]): Bound { return new Bound(this.query, args); }
}
const db = {
  prepare: (query: string) => new Bound(query),
  async batch(statements: Bound[]) {
    return statements.map(({ query, args }) => ({
      results: sql.prepare(query).all(...args) as Record<string, number>[],
    }));
  },
};
function request(visitor?: string, headers: Record<string, string> = {}, url = endpoint) {
  return new Request(url, { method: visitor ? 'POST' : 'GET', headers: {
    ...(visitor && { Origin: origin, 'X-TechVisual-Visitor': visitor, 'X-TechVisual-Idle-Ms': '0' }),
    ...headers,
  } });
}
function send(req: Request) {
  return onRequest({ request: req, env: { VISITOR_DB: db } });
}
async function totals(visitor?: string, headers?: Record<string, string>) {
  const response = await send(request(visitor, headers));
  expect(response.status).toBe(200);
  expect(response.headers.get('cache-control')).toContain('no-store');
  expect(response.headers.has('set-cookie')).toBe(false);
  return response.json();
}
beforeEach(() => {
  vi.stubGlobal('crypto', webcrypto);
  vi.spyOn(Date, 'now').mockReturnValue(start);
  sql = new DatabaseSync(':memory:');
  sql.exec(schema);
});
afterEach(() => {
  sql.close();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('reports a genuine empty DB, deduplicates visits, and retains only digest and time', async () => {
  expect(await totals()).toEqual({ monthly: 0, live: 0 });
  await Promise.all([totals(id), totals(id), totals(id)]);
  expect(await totals(id)).toEqual({ monthly: 1, live: 1 });
  expect(sql.prepare('SELECT * FROM visitors').all()).toEqual([
    { digest: expect.stringMatching(/^[a-f0-9]{64}$/), seen_ms: start },
  ]);
  expect(await totals(other)).toEqual({ monthly: 2, live: 2 });
  sql.exec(schema);
  expect(await totals()).toEqual({ monthly: 2, live: 2 });
});

it('read-only polls never postpone the exact five-minute and rolling 30-day cutoffs', async () => {
  await totals(id);
  vi.mocked(Date.now).mockReturnValue(start + 299_999);
  expect(await totals(other)).toEqual({ monthly: 2, live: 2 });
  vi.mocked(Date.now).mockReturnValue(start + 300_000);
  expect(await totals()).toEqual({ monthly: 2, live: 1 });
  vi.mocked(Date.now).mockReturnValue(start + month - 1);
  expect(await totals()).toEqual({ monthly: 2, live: 0 });
  vi.mocked(Date.now).mockReturnValue(start + month);
  expect(await totals()).toEqual({ monthly: 1, live: 0 });
  expect(await totals(other)).toEqual({ monthly: 1, live: 1 });
  expect(sql.prepare('SELECT COUNT(*) n FROM visitors').get()).toEqual({ n: 1 });
});

it('excludes the entire expired backlog while pruning at most 256 rows per visit', async () => {
  const insert = sql.prepare('INSERT INTO visitors VALUES (?, ?)');
  for (let i = 0; i < 300; ++i) insert.run(i.toString(16).padStart(64, '0'), start - month);
  expect(await totals(id)).toEqual({ monthly: 1, live: 1 });
  expect(sql.prepare('SELECT COUNT(*) n FROM visitors').get()).toEqual({ n: 45 });
  expect(await totals()).toEqual({ monthly: 1, live: 1 });
});

it('uses last interaction, ignores older reports and reactivates the same browser', async () => {
  await totals(id);
  vi.mocked(Date.now).mockReturnValue(start + 60_000);
  await totals(id, { 'X-TechVisual-Idle-Ms': '10000' });
  await totals(id, { 'X-TechVisual-Idle-Ms': '20000' });
  vi.mocked(Date.now).mockReturnValue(start + 350_000);
  expect(await totals()).toEqual({ monthly: 1, live: 0 });
  expect(await totals(id)).toEqual({ monthly: 1, live: 1 });
});

it('rejects cross-site, preview, query, invalid id, stale and oversized submissions', async () => {
  for (const req of [
    request(id, { Origin: 'https://other.example' }), request(id, { 'Sec-Fetch-Site': 'cross-site' }),
    request(id, {}, endpoint + '?private'), request(id, {}, endpoint.replace('techvisual.', 'deploy.techvisual.')),
    request('invalid'), request(id, { 'X-TechVisual-Idle-Ms': '-1' }),
    request(id, { 'X-TechVisual-Idle-Ms': '300000' }), request(id, { 'Content-Length': '999' }),
    new Request(endpoint, { method: 'DELETE' }),
  ]) expect((await send(req)).status).toBeGreaterThanOrEqual(400);
  for (const header of ['DNT', 'Sec-GPC', 'User-Agent']) {
    await totals(id, { [header]: header === 'User-Agent' ? 'ExampleBot' : '1' });
  }
  expect(await totals()).toEqual({ monthly: 0, live: 0 });
});

it('fails closed if the binding or schema is unavailable', async () => {
  expect((await onRequest({ request: request(), env: {} })).status).toBe(503);
  sql.exec('DROP TABLE visitors');
  const result = await send(request(id));
  expect(result.status).toBe(503);
  expect(await result.text()).toBe('');
});
