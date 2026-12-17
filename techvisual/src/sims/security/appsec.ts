/**
 * Web security lab: a test copy of the shop API that the learner owns. It has
 * four planted flaws: an IDOR on orders, SQL injection in search, an admin
 * endpoint with no access check and a live API key in the source. The learner
 * proves each flaw with curl or grep, applies the prepared fix and re-tests.
 */
import { fail, has, note, ok, unknownCommand } from '../shared/kit';
import type { LabSim, LabStep } from '../shared/labSim';

export const ALICE_TOKEN = 'tok_alice_7f3a';
export const PATCHES = {
  'ownership-check': 'orders: return an order only if it belongs to the caller (404 otherwise)',
  'parameterised-query': 'search: pass the search text as a bound parameter, never inside the SQL string',
  'require-admin-role': 'admin: require a valid token (401) with the admin role (403)',
  'move-secret-to-env': 'payments: read the payment key from an environment variable instead of the source',
} as const;
export type PatchName = keyof typeof PATCHES;

export interface SecWorld {
  patched: PatchName[];
  rotated: boolean;
  events: string[];
}

export const initialSec = (): SecWorld => ({ patched: [], rotated: false, events: [] });
const isPatched = (w: SecWorld, p: PatchName) => w.patched.includes(p);

interface Res {
  status: number;
  body: unknown;
}

const PRODUCTS = [
  { id: 1, name: 'Desk lamp', price: 24.0, hidden: false },
  { id: 2, name: 'Lamp shade', price: 9.5, hidden: false },
  { id: 3, name: 'Office chair', price: 149.0, hidden: false },
  { id: 4, name: 'INTERNAL prototype lamp (cost 3.10, supplier Acme)', price: 0, hidden: true },
];
const ORDERS: Record<string, { owner: string; items: string[]; total: number; address: string }> = {
  '1001': { owner: 'alice', items: ['Desk lamp'], total: 24.0, address: '1 Lamp Lane, Leeds' },
  '1002': { owner: 'bob', items: ['Office chair'], total: 149.0, address: '22 Chair Street, York' },
};
const publicProduct = (p: (typeof PRODUCTS)[number]) => ({ id: p.id, name: p.name, price: p.price });
const STATUS_TEXT: Record<number, string> = { 200: 'OK', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 500: 'Internal Server Error' };

/** Looks like a SQL injection payload: a quote that breaks out, a tautology or a comment. */
const injection = (s: string) => /'/.test(s) && /(\bor\b|--|;|\bunion\b)/i.test(s);

function handle(w: SecWorld, method: string, path: string, query: URLSearchParams, token: string | null, data: string): { res: Res; world: SecWorld } {
  let world = w;
  const user = token === ALICE_TOKEN ? 'alice' : null;
  const r = (status: number, body: unknown) => ({ res: { status, body }, world });
  if (path === '/api/login') {
    if (method !== 'POST') return r(405, { error: 'use POST' });
    if (/alice/.test(data) && /wonderland/.test(data)) {
      world = note(world, 'login');
      return r(200, { token: ALICE_TOKEN, user: 'alice', role: 'customer' });
    }
    return r(401, { error: 'invalid username or password' });
  }
  if (path === '/api/me') return user ? r(200, { user: 'alice', role: 'customer' }) : r(401, { error: 'missing or invalid token' });
  const order = /^\/api\/orders\/(\d+)$/.exec(path);
  if (order) {
    if (!user) return r(401, { error: 'missing or invalid token' });
    const o = ORDERS[order[1]!];
    if (!o) return r(404, { error: 'not found' });
    if (o.owner === 'alice') {
      world = note(world, 'own-order');
      return r(200, { id: Number(order[1]), ...o });
    }
    if (isPatched(w, 'ownership-check')) {
      world = note(world, 'idor-retest');
      return r(404, { error: 'not found' });
    }
    world = note(world, 'idor-found');
    return r(200, { id: Number(order[1]), ...o });
  }
  if (path === '/api/products') {
    const q = query.get('search') ?? '';
    if (isPatched(w, 'parameterised-query')) {
      if (q.includes("'")) world = note(world, 'sqli-retest');
      return r(200, PRODUCTS.filter((p) => !p.hidden && p.name.toLowerCase().includes(q.toLowerCase())).map(publicProduct));
    }
    if (injection(q)) {
      world = note(world, 'sqli-found');
      return r(200, PRODUCTS.map(publicProduct));
    }
    if (q.includes("'")) {
      world = note(world, 'sqli-probe');
      return r(500, { error: `syntax error at or near "${q.slice(q.indexOf("'"))}'"`, query: `SELECT id, name, price FROM products WHERE hidden = false AND name ILIKE '%${q}%'` });
    }
    return r(200, PRODUCTS.filter((p) => !p.hidden && p.name.toLowerCase().includes(q.toLowerCase())).map(publicProduct));
  }
  if (path === '/api/admin/users') {
    if (isPatched(w, 'require-admin-role')) {
      world = note(world, 'admin-retest');
      return user ? r(403, { error: 'admin role required' }) : r(401, { error: 'missing or invalid token' });
    }
    world = note(world, 'admin-found');
    return r(200, [{ id: 1, user: 'admin', email: 'admin@shop.test', role: 'admin' }, { id: 17, user: 'alice', email: 'alice@example.test', role: 'customer' }, { id: 18, user: 'bob', email: 'bob@example.test', role: 'customer' }]);
  }
  return r(404, { error: 'not found' });
}

function curl(w: SecWorld, argv: string[]): LabStep<SecWorld> {
  let method: string | undefined;
  let data = '';
  let url: string | undefined;
  let include = false;
  const headers: string[] = [];
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === '-X' || a === '--request') method = (argv[++i] ?? '').toUpperCase();
    else if (a === '-H' || a === '--header') headers.push(argv[++i] ?? '');
    else if (a === '-d' || a === '--data' || a === '--data-raw') data = argv[++i] ?? '';
    else if (a === '-i' || a === '--include' || a === '-v') include = true;
    else if (a === '-s' || a === '-S' || a === '-sS' || a === '--silent' || a === '-G') continue;
    else if (a.startsWith('-')) return fail(w, [`curl: option ${a} is not supported in this lab (supported: -X, -H, -d, -i, -s)`]);
    else if (url) return fail(w, ['curl: use one URL per request']);
    else url = a;
  }
  if (!url) return fail(w, ['usage: curl [-i] [-X METHOD] [-H "Authorization: Bearer <token>"] [-d data] "http://shop.local/api/..."']);
  let parsed: URL;
  try {
    parsed = new URL(url.startsWith('http') ? url : `http://${url}`);
  } catch {
    return fail(w, [`curl: (3) URL using bad/illegal format: ${url}`]);
  }
  if (parsed.hostname !== 'shop.local') return fail(w, [`curl: (6) Could not resolve host: ${parsed.hostname}. Only test against http://shop.local, the copy you own.`]);
  const auth = headers.map((h) => /^authorization:\s*bearer\s+(\S+)$/i.exec(h.trim())?.[1]).find(Boolean) ?? null;
  const m = method ?? (data ? 'POST' : 'GET');
  const { res, world } = handle(w, m, decodeURIComponent(parsed.pathname), parsed.searchParams, auth, data);
  const body = JSON.stringify(res.body);
  const lines = include ? [`HTTP/1.1 ${res.status} ${STATUS_TEXT[res.status] ?? ''}`, 'Content-Type: application/json', '', body] : [body];
  return { world, lines, ...(res.status >= 400 ? { error: true } : {}) };
}

const SOURCE: Record<string, string[]> = {
  'src/payments.js': ['import Stripe from "stripe";', '', 'const STRIPE_KEY = "sk_live_51HxQe2LkPz8aB3dF0gH7jK";', 'export const payments = new Stripe(STRIPE_KEY);'],
  'src/orders.js': ['router.get("/api/orders/:id", auth, async (req, res) => {', '  const order = await db.orders.find(req.params.id);', '  if (!order) return res.status(404).json({ error: "not found" });', '  res.json(order); // never checks order.owner === req.user', '});'],
  'src/products.js': ['router.get("/api/products", async (req, res) => {', '  const q = req.query.search ?? "";', '  const rows = await db.raw(`SELECT id, name, price FROM products WHERE hidden = false AND name ILIKE \'%${q}%\'`);', '  res.json(rows);', '});'],
  'src/admin.js': ['router.get("/api/admin/users", async (req, res) => {', '  // TODO: protect before launch', '  res.json(await db.users.all());', '});'],
};

function grep(w: SecWorld, argv: string[]): LabStep<SecWorld> {
  const args = argv.slice(1).filter((a) => !a.startsWith('-'));
  const [pattern, dir] = args;
  if (!pattern || !dir || !dir.startsWith('src')) return fail(w, ['usage: grep -rn "<text>" src/']);
  let re: RegExp;
  try {
    re = new RegExp(pattern, argv.includes('-i') || argv.includes('-rni') || argv.includes('-rin') ? 'i' : '');
  } catch {
    return fail(w, ['grep: invalid pattern']);
  }
  const hits: string[] = [];
  for (const [file, lines] of Object.entries(SOURCE)) {
    const src = file === 'src/payments.js' && isPatched(w, 'move-secret-to-env') ? ['import Stripe from "stripe";', '', 'const STRIPE_KEY = process.env.STRIPE_KEY;', 'export const payments = new Stripe(STRIPE_KEY);'] : lines;
    src.forEach((l, i) => re.test(l) && hits.push(`${file}:${i + 1}:${l}`));
  }
  let world = w;
  if (hits.some((h) => h.includes('sk_live_'))) world = note(world, 'secret-found');
  return ok(world, hits.length ? hits : ['(no matches)']);
}

function patch(w: SecWorld, argv: string[]): LabStep<SecWorld> {
  if (argv.length > (argv[1] === 'apply' ? 3 : 2)) return fail(w, ['usage: patch list | patch apply <name>']);
  if (argv[1] === 'list' || !argv[1]) return ok(w, ['Prepared fixes (apply one with patch apply <name>):', ...Object.entries(PATCHES).map(([k, v]) => `  ${k.padEnd(22)} ${v}${isPatched(w, k as PatchName) ? '   [applied]' : ''}`)]);
  if (argv[1] !== 'apply') return fail(w, ['usage: patch list | patch apply <name>']);
  const name = argv[2] as PatchName;
  if (!Object.hasOwn(PATCHES, name)) return fail(w, [`patch: unknown fix '${argv[2] ?? ''}'. Run patch list.`]);
  if (isPatched(w, name)) return ok(w, [`${name} is already applied.`]);
  const lines = [`Applied ${name} and redeployed the test API.`, 'Now re-run the request that proved the flaw: a fix is not done until a test shows it.'];
  if (name === 'move-secret-to-env' && !w.rotated) lines.push('Note: the old key is still in git history and may have been copied. Rotate it: secrets rotate payments-key');
  return ok(note({ ...w, patched: [...w.patched, name] }, `patched:${name}`), lines);
}

const HELP = [
  'Supported commands (simulated). Target: http://shop.local, a test copy of the shop that you own.',
  '  curl [-i] [-X METHOD] [-H "Authorization: Bearer <token>"] [-d data] "http://shop.local/api/..."',
  '     POST /api/login  (alice / wonderland),  GET /api/me,  GET /api/orders/<id>',
  '     GET /api/products?search=<text>,  GET /api/admin/users',
  '  grep -rn "<text>" src/          search the source code',
  '  cat src/<file>.js               read a source file (orders, products, admin, payments)',
  '  patch list | patch apply <name> apply a prepared fix and redeploy',
  '  secrets rotate payments-key     issue a new key and revoke the old one',
];

export function runSec(w: SecWorld, argv: string[]): LabStep<SecWorld> {
  const cmd = argv[0];
  switch (cmd) {
    case undefined:
      return ok(w, []);
    case 'help':
      return ok(w, HELP);
    case 'curl':
      return curl(w, argv);
    case 'grep':
      return grep(w, argv);
    case 'cat': {
      const f = argv[1] ?? '';
      if (argv.length !== 2 || !Object.hasOwn(SOURCE, f)) return fail(w, [`cat: ${f}: files are ${Object.keys(SOURCE).join(', ')}`]);
      return ok(note(w, `cat:${f}`), f === 'src/payments.js' && isPatched(w, 'move-secret-to-env') ? ['const STRIPE_KEY = process.env.STRIPE_KEY;'] : SOURCE[f]!);
    }
    case 'patch':
      return patch(w, argv);
    case 'secrets':
      if (argv.length === 3 && argv[1] === 'rotate' && argv[2] === 'payments-key') return ok(note({ ...w, rotated: true }, 'rotated'), ['New payments key issued and stored in the secret manager as STRIPE_KEY. The old key sk_live_51Hx… is revoked.']);
      return fail(w, ['usage: secrets rotate payments-key']);
    case 'sqlmap':
    case 'nmap':
    case 'hydra':
      return fail(w, [`${cmd} is not simulated. This lab practises manual checks with curl, which is how you confirm a finding before reporting it.`]);
    default:
      return fail(w, unknownCommand(cmd));
  }
}

export const SEC_SIM: LabSim<SecWorld> = {
  initial: initialSec,
  run: runSec,
  prompt: () => 'tester@lab:~$',
  suggestions: () => ['curl -d "user=alice&password=wonderland" http://shop.local/api/login', `curl -H "Authorization: Bearer ${ALICE_TOKEN}" http://shop.local/api/orders/1001`, 'grep -rn "sk_live" src/', 'patch list'],
  terminalLabel: 'Simulated security testing terminal',
  banner: ['Test environment: http://shop.local is a copy of the shop that your team owns and has asked you to test. Never test systems without written permission.', 'Type help for the commands.'],
  simplifications: [
    'The API is a small model with four planted flaws. Real applications hide flaws behind more code and more endpoints.',
    'Fixes are prepared patches. In real work you write the fix, add a regression test and get it reviewed.',
    'The SQL injection check looks for a quote plus OR, a comment or a semicolon. Real databases and filters behave in more varied ways.',
    'Only http://shop.local can be reached, and scanners such as sqlmap are not simulated.',
  ],
  checks: {
    recon: (w) => has(w, 'login') && has(w, 'own-order'),
    idor: (w) => has(w, 'idor-found') && has(w, 'idor-retest'),
    sqli: (w) => (has(w, 'sqli-found') || has(w, 'sqli-probe')) && has(w, 'sqli-retest'),
    admin: (w) => has(w, 'admin-found') && has(w, 'admin-retest'),
    secret: (w) => has(w, 'secret-found') && isPatched(w, 'move-secret-to-env') && w.rotated,
  },
};
