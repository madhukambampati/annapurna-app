/**
 * API testing lab: a simulated shop API with three seeded bugs. Learners send
 * requests with curl and write assertions with `expect`. A bug counts as found
 * when an assertion that states the correct behaviour fails on the request
 * that triggers it.
 */
import { parseArgs, unknownFlagLines } from '../../platform/terminal/terminal';
import type { LabSim, LabStep } from '../shared/labSim';

export const BASE = 'http://localhost:3000';
export const TOKEN = 'test-token';

type Json = null | boolean | number | string | Json[] | { [k: string]: Json };

export interface ApiResponse {
  status: number;
  headers: Record<string, string>;
  body: Json;
}

export interface Exchange {
  method: string;
  path: string;
  missingToken: boolean;
  /** Which seeded bug this request exercised, if any. */
  bug?: BugId;
  res: ApiResponse;
}

export type BugId = 'negative-quantity' | 'missing-product' | 'pagination';

export const BUGS: Record<BugId, string> = {
  'negative-quantity': 'POST /cart/items accepts a negative quantity (201 instead of 400).',
  'missing-product': 'GET /products/{id} returns 200 with null for an unknown id (instead of 404).',
  pagination: 'GET /products?page=2 returns the first page again (the page parameter is ignored).',
};

interface CartItem {
  productId: number;
  quantity: number;
  price_cents: number;
}

export interface ApiWorld {
  cart: CartItem[];
  orders: number[];
  nextOrder: number;
  last?: Exchange;
  /** Assertions run so far. */
  passes: { path: string; what: string }[];
  found: BugId[];
  authorizationVerified: boolean;
}

export const PRODUCTS = Array.from({ length: 25 }, (_, i) => ({
  id: i + 1,
  name: ['Notebook', 'Pen set', 'Desk lamp', 'Mug', 'Backpack'][i % 5]! + ` ${Math.floor(i / 5) + 1}`,
  price_cents: 499 + ((i * 371) % 4500),
  stock: i === 6 ? 0 : 5 + ((i * 7) % 40),
}));

export const initialApi = (): ApiWorld => ({ cart: [], orders: [1001, 1002], nextOrder: 1003, passes: [], found: [], authorizationVerified: false });

const REASON: Record<number, string> = { 200: 'OK', 201: 'Created', 204: 'No Content', 400: 'Bad Request', 401: 'Unauthorized', 404: 'Not Found', 405: 'Method Not Allowed', 409: 'Conflict', 415: 'Unsupported Media Type' };

const json = (status: number, body: Json, extra: Record<string, string> = {}): ApiResponse => ({
  status,
  headers: status === 204 ? { 'x-request-id': 'req-7f3a' } : { 'content-type': 'application/json; charset=utf-8', 'x-request-id': 'req-7f3a', ...extra },
  body: status === 204 ? null : body,
});

const err = (status: number, code: string, message: string) => json(status, { error: { code, message } });

function cartBody(cart: CartItem[]): Json {
  return { items: cart.map((c) => ({ productId: c.productId, quantity: c.quantity, price_cents: c.price_cents })), total_cents: cart.reduce((s, c) => s + c.quantity * c.price_cents, 0) };
}

interface Request {
  method: string;
  path: string;
  query: Record<string, string>;
  headers: Record<string, string>;
  body: string | undefined;
}

/** The API under test, bugs included. */
export function handle(w: ApiWorld, req: Request): { world: ApiWorld; res: ApiResponse; bug?: BugId } {
  const auth = req.headers['authorization'];
  const authed = auth === `Bearer ${TOKEN}`;
  const badToken = auth !== undefined && !authed;
  const seg = req.path.split('/').filter(Boolean);
  const m = req.method;

  if (seg.length > 2 || req.path.includes('//') || (seg[0] === 'cart' && seg.length === 2 && seg[1] !== 'items')) {
    return { world: w, res: err(404, 'not_found', 'Unknown route') };
  }
  if (seg[0] === 'health' && seg.length === 1) return m === 'GET' ? { world: w, res: json(200, { status: 'ok' }) } : { world: w, res: err(405, 'method_not_allowed', 'Use GET') };

  if (seg[0] === 'products') {
    if (m !== 'GET') return { world: w, res: err(405, 'method_not_allowed', 'Products are read-only') };
    if (seg.length === 1) {
      const page = Number(req.query.page ?? '1');
      const limit = Number(req.query.limit ?? '10');
      if (!Number.isSafeInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 50) return { world: w, res: err(400, 'invalid_paging', 'page must be ≥ 1 and limit between 1 and 50') };
      // BUG: the offset ignores the page number.
      const items = PRODUCTS.slice(0, limit);
      return { world: w, res: json(200, { page, limit, total: PRODUCTS.length, items }), ...(page > 1 ? { bug: 'pagination' as const } : {}) };
    }
    const id = Number(seg[1]);
    if (!/^\d+$/.test(seg[1]!) || !Number.isSafeInteger(id)) return { world: w, res: err(400, 'invalid_id', 'id must be a number') };
    const p = PRODUCTS.find((x) => x.id === id);
    // BUG: an unknown id returns 200 with null.
    if (!p) return { world: w, res: json(200, null), bug: 'missing-product' };
    return { world: w, res: json(200, p) };
  }

  if (seg[0] === 'cart') {
    if (seg.length === 1 && m === 'GET') return { world: w, res: json(200, cartBody(w.cart)) };
    if (seg[1] === 'items' && seg.length === 2 && m === 'POST') {
      if (req.headers['content-type'] && req.headers['content-type'].split(';')[0]!.trim().toLowerCase() !== 'application/json') return { world: w, res: err(415, 'unsupported_media_type', 'Send JSON') };
      let body: unknown;
      try {
        body = JSON.parse(req.body ?? '');
      } catch {
        return { world: w, res: err(400, 'invalid_json', 'Request body must be JSON') };
      }
      const b = body as { productId?: unknown; quantity?: unknown };
      if (typeof b?.productId !== 'number' || !Number.isSafeInteger(b.productId)) return { world: w, res: err(400, 'validation_error', 'productId is required and must be a number') };
      if (typeof b.quantity !== 'number' || !Number.isSafeInteger(b.quantity)) return { world: w, res: err(400, 'validation_error', 'quantity must be a whole number') };
      const p = PRODUCTS.find((x) => x.id === b.productId);
      if (!p) return { world: w, res: err(404, 'not_found', `Product ${b.productId} does not exist`) };
      // BUG: only zero is rejected; negative quantities slip through.
      if (b.quantity === 0) return { world: w, res: err(400, 'validation_error', 'quantity must be at least 1') };
      const quantity = b.quantity + (w.cart.find(c => c.productId === p.id)?.quantity ?? 0);
      if (!Number.isSafeInteger(quantity * p.price_cents)) return { world: w, res: err(400, 'validation_error', 'Quantity out of range') };
      if (quantity > p.stock || b.quantity > p.stock) return { world: w, res: err(409, 'out_of_stock', `Only ${p.stock} left`) };
      const cart = [...w.cart.filter((c) => c.productId !== p.id), { productId: p.id, quantity, price_cents: p.price_cents }];
      return { world: { ...w, cart }, res: json(201, cartBody(cart), { location: '/cart' }), ...(b.quantity < 0 ? { bug: 'negative-quantity' as const } : {}) };
    }
    return { world: w, res: err(405, 'method_not_allowed', 'Use GET /cart or POST /cart/items') };
  }

  if (seg[0] === 'orders') {
    if (!authed) return { world: w, res: err(401, 'unauthorized', badToken ? 'Invalid token' : 'Missing bearer token') };
    const id = seg[1] ? Number(seg[1]) : undefined;
    if (seg[1] && (!/^\d+$/.test(seg[1]) || !Number.isSafeInteger(id))) return { world: w, res: err(400, 'invalid_id', 'Use a numeric order ID') };
    if (m === 'DELETE' && id !== undefined) {
      if (!w.orders.includes(id)) return { world: w, res: err(404, 'not_found', `Order ${id} not found`) };
      return { world: { ...w, orders: w.orders.filter((o) => o !== id) }, res: json(204, null) };
    }
    if (m === 'GET' && id === undefined) return { world: w, res: json(200, { items: w.orders.map((o) => ({ id: o })) }) };
    if (m === 'GET' && id !== undefined) return w.orders.includes(id) ? { world: w, res: json(200, { id, status: id >= 1003 ? 'pending' : 'paid' }) } : { world: w, res: err(404, 'not_found', `Order ${id} not found`) };
    if (m === 'POST' && id === undefined) {
      if (w.cart.length === 0) return { world: w, res: err(409, 'empty_cart', 'Add items before ordering') };
      if (w.cart.some(item => item.quantity <= 0)) return { world: w, res: err(400, 'invalid_cart', 'Each item needs a positive quantity') };
      const next = w.nextOrder;
      return { world: { ...w, nextOrder: next + 1, orders: [...w.orders, next], cart: [] }, res: json(201, { id: next, status: 'pending', ...(cartBody(w.cart) as object) } as Json, { location: `/orders/${next}` }) };
    }
    return { world: w, res: err(405, 'method_not_allowed', 'Unsupported method') };
  }
  return { world: w, res: err(404, 'not_found', `No route for ${m} ${req.path}`) };
}

// ---------- curl ----------

const ok = (world: ApiWorld, lines: string[]): LabStep<ApiWorld> => ({ world, lines });
const fail = (world: ApiWorld, lines: string[]): LabStep<ApiWorld> => ({ world, lines, error: true });

function curl(w: ApiWorld, argv: string[]): LabStep<ApiWorld> {
  const { positional, flags, unknown } = parseArgs(argv.slice(1), ['X', 'request', 'H', 'header', 'd', 'data'], ['i', 'include', 'v', 's', 'silent']);
  if (unknown.length) return fail(w, unknownFlagLines('curl', unknown, ['X', 'request', 'H', 'header', 'd', 'data', 'i', 'include', 'v', 's', 'silent']));
  // parseArgs keeps only the last -H; collect them all.
  const headers: Record<string, string> = {};
  for (let i = 1; i < argv.length; i++) {
    if ((argv[i] === '-H' || argv[i] === '--header') && argv[i + 1]) {
      const h = argv[++i]!;
      const c = h.indexOf(':');
      if (c > 0) headers[h.slice(0, c).trim().toLowerCase()] = h.slice(c + 1).trim();
    }
  }
  if (positional.length > 1) return fail(w, ['curl: use one URL per request']);
  const url = positional[0];
  if (!url) return fail(w, ['usage: curl [-i] [-X METHOD] [-H "Header: value"] [-d \'{"json":true}\'] http://localhost:3000/path']);
  const m = /^(?:http:\/\/)?(localhost|127\.0\.0\.1):3000(\/[^?\s]*)?(?:\?(.*))?$/.exec(url);
  if (!m) return fail(w, [`curl: (7) Failed to connect: this lab only has the shop API at ${BASE}`]);
  const body = typeof (flags.d ?? flags.data) === 'string' ? String(flags.d ?? flags.data) : undefined;
  const method = String(flags.X ?? flags.request ?? (body !== undefined ? 'POST' : 'GET')).toUpperCase();
  if (body !== undefined && !headers['content-type']) headers['content-type'] = 'application/json';
  const query: Record<string, string> = Object.create(null);
  for (const pair of (m[3] ?? '').split('&').filter(Boolean)) {
    const [k, v = ''] = pair.split('=');
    query[k!] = v;
  }
  const path = m[2] ?? '/';
  const r = handle(w, { method, path, query, headers, body });
  const exchange: Exchange = { method, path: path + (m[3] ? `?${m[3]}` : ''), res: r.res, missingToken: headers.authorization === undefined, ...(r.bug ? { bug: r.bug } : {}) };
  const world = { ...r.world, last: exchange };
  const showHeaders = flags.i === true || flags.include === true || flags.v === true;
  const lines = [
    ...(showHeaders ? [`HTTP/1.1 ${r.res.status} ${REASON[r.res.status] ?? ''}`.trim(), ...Object.entries(r.res.headers).map(([k, v]) => `${k}: ${v}`), ''] : []),
    ...(r.res.status === 204 ? [] : [JSON.stringify(r.res.body)]),
  ];
  return ok(world, lines);
}

// ---------- assertions ----------

/** Read a value with a jq-like path: .items[0].id */
export function readPath(value: Json, path: string): Json | undefined {
  if (path === '.' || path === '') return value;
  if (!/^\.(?:[\w-]+|\[\d+\])(?:\.[\w-]+|\[\d+\])*$/.test(path)) return undefined;
  const parts = path.slice(1).match(/[^.[\]]+|\[\d+\]/g) ?? [];
  let cur: Json | undefined = value;
  for (const p of parts) {
    if (cur === null || cur === undefined) return undefined;
    if (p.startsWith('[')) cur = Array.isArray(cur) ? cur[Number(p.slice(1, -1))] : undefined;
    else cur = typeof cur === 'object' && !Array.isArray(cur) && Object.hasOwn(cur, p) ? (cur as Record<string, Json>)[p] : undefined;
  }
  return cur;
}

const parseValue = (raw: string): Json => {
  try {
    return JSON.parse(raw) as Json;
  } catch {
    return raw;
  }
};

/** The correct behaviour for each bug, used to decide whether a failing assertion caught it. */
function catches(last: Exchange, kind: string, target: string, expected: Json): boolean {
  switch (last.bug) {
    case 'negative-quantity':
      return kind === 'status' && expected === 400;
    case 'missing-product':
      return kind === 'status' && expected === 404;
    case 'pagination': {
      if (kind !== 'json' || target !== '.items[0].id') return false;
      const { page, limit } = last.res.body as { page: number; limit: number };
      const first = (page - 1) * limit + 1;
      return first <= PRODUCTS.length && expected === first;
    }
    default:
      return false;
  }
}

function expectCmd(w: ApiWorld, argv: string[]): LabStep<ApiWorld> {
  const last = w.last;
  if (!last) return fail(w, ['No response yet: send a request with curl first.']);
  const kind = argv[1];
  let actual: Json | undefined;
  let expected: Json;
  let target = '';
  let what: string;
  if (kind === 'status' && argv[2] && argv.length === 3) {
    expected = Number(argv[2]);
    if (!Number.isInteger(expected)) return fail(w, ['usage: expect status <code>']);
    actual = last.res.status;
    what = `status is ${expected}`;
  } else if (kind === 'json' && argv[2] && argv[3] !== undefined) {
    target = argv[2];
    expected = parseValue(argv.slice(3).join(' '));
    actual = readPath(last.res.body, target);
    what = `${target} is ${JSON.stringify(expected)}`;
  } else if (kind === 'header' && argv[2] && argv[3]) {
    target = argv[2].toLowerCase();
    expected = argv.slice(3).join(' ');
    actual = Object.hasOwn(last.res.headers, target) ? last.res.headers[target] : undefined;
    what = `header ${target} contains "${expected}"`;
  } else {
    return fail(w, ['usage: expect status <code> | expect json <.path> <value> | expect header <name> <value>']);
  }
  const pass = kind === 'header' ? typeof actual === 'string' && actual.includes(String(expected)) : JSON.stringify(actual) === JSON.stringify(expected);
  if (pass) {
    const testedGuard = kind === 'status' && expected === 401 && last.missingToken
      && last.method === 'DELETE' && /^\/orders\/\d+\/?(?:\?|$)/.test(last.path);
    return ok({
      ...w, passes: [...w.passes, { path: last.path, what }], authorizationVerified: w.authorizationVerified || testedGuard,
    }, [`✔ PASS  ${last.method} ${last.path}: ${what}`]);
  }
  const caught = last.bug && catches(last, kind, target, expected) && !w.found.includes(last.bug) ? last.bug : undefined;
  const lines = [`✘ FAIL  ${last.method} ${last.path}: expected ${what}, got ${actual === undefined ? 'nothing' : JSON.stringify(actual)}`];
  if (caught) lines.push(`Bug recorded: ${BUGS[caught]}`);
  return { world: caught ? { ...w, found: [...w.found, caught] } : w, lines, error: true };
}

const HELP = [
  `The shop API runs at ${BASE} (simulated). Endpoints:`,
  '  GET  /health',
  '  GET  /products?page=1&limit=10        GET /products/{id}',
  '  GET  /cart                            POST /cart/items  {"productId":1,"quantity":2}',
  '  GET  /orders   GET /orders/{id}   POST /orders   DELETE /orders/{id}   (need -H "Authorization: Bearer test-token")',
  'Requests:   curl [-i] [-X METHOD] [-H "Header: value"] [-d \'json\'] <url>',
  'Assertions on the last response:',
  '  expect status 201',
  '  expect json .items[0].id 11',
  '  expect header content-type application/json',
];

export function runApi(w: ApiWorld, argv: string[]): LabStep<ApiWorld> {
  switch (argv[0]) {
    case undefined:
      return ok(w, []);
    case 'help':
      return ok(w, HELP);
    case 'curl':
      return curl(w, argv);
    case 'expect':
      return expectCmd(w, argv);
    case 'http':
    case 'wget':
      return fail(w, ['Use curl in this lab.']);
    default:
      return fail(w, [`${argv[0]}: command not found in this simulation. Type help for the supported commands.`]);
  }
}

export const API_SIM: LabSim<ApiWorld> = {
  initial: initialApi,
  run: runApi,
  prompt: () => '$',
  suggestions: () => ['help', `curl -i ${BASE}/health`, 'expect status 200'],
  terminalLabel: 'Simulated API testing terminal',
  banner: [`Shop API (simulated) at ${BASE}. A release candidate has three bugs. Type help to see the endpoints.`],
  simplifications: [
    'The API is a deterministic function, not a server: there is no network latency, concurrency or flakiness.',
    'expect is a stand-in for the assertions of a test framework such as REST Assured, Playwright request or pytest with requests.',
    'Only one valid token exists and it never expires.',
  ],
  checks: {
    smoke: (w) => w.passes.some((p) => p.path === '/health' && p.what === 'status is 200'),
    'negative-quantity': (w) => w.found.includes('negative-quantity'),
    'missing-product': (w) => w.found.includes('missing-product'),
    'delete-without-auth': (w) => w.authorizationVerified,
    pagination: (w) => w.found.includes('pagination'),
  },
};
