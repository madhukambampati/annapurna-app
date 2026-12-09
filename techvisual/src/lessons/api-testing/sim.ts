/**
 * Simplified, deterministic models for the API testing lesson.
 * No real HTTP happens: each "API version" returns a fixed response.
 */

// ---------- Experiment: which assertions catch which bugs ----------

export const API_VERSIONS = ['correct', 'missingEmail', 'serverError', 'slow', 'idAsString'] as const;
export type ApiVersion = (typeof API_VERSIONS)[number];

export const ASSERTIONS = ['status', 'email', 'idType', 'name', 'time'] as const;
export type AssertionId = (typeof ASSERTIONS)[number];

export interface ApiResponse {
  status: number;
  body: Record<string, unknown>;
  ms: number;
}

const GOOD_BODY = { id: 42, name: 'Asha', email: 'asha@example.com' };
const FAST_MS = 120;
export const SLOW_MS = 2500;

export const TIME_LIMITS = { min: 100, max: 3000, step: 100, initial: 1000 };

/** GET /users/42 as returned by each API version. */
export function respond(version: ApiVersion): ApiResponse {
  switch (version) {
    case 'correct':
      return { status: 200, body: { ...GOOD_BODY }, ms: FAST_MS };
    case 'missingEmail':
      return { status: 200, body: { id: 42, name: 'Asha' }, ms: FAST_MS };
    case 'serverError':
      return { status: 500, body: { error: 'Internal Server Error' }, ms: FAST_MS };
    case 'slow':
      return { status: 200, body: { ...GOOD_BODY }, ms: SLOW_MS };
    case 'idAsString':
      return { status: 200, body: { ...GOOD_BODY, id: '42' }, ms: FAST_MS };
  }
}

export function checkAssertion(id: AssertionId, r: ApiResponse, timeLimitMs: number): boolean {
  switch (id) {
    case 'status':
      return r.status === 200;
    case 'email':
      return typeof r.body.email === 'string' && r.body.email.length > 0;
    case 'idType':
      return typeof r.body.id === 'number';
    case 'name':
      return r.body.name === 'Asha';
    case 'time':
      return r.ms < timeLimitMs;
  }
}

export interface MatrixRow {
  version: ApiVersion;
  /** Result per selected assertion. */
  results: Partial<Record<AssertionId, boolean>>;
  /** True when every selected assertion passes. */
  passes: boolean;
}

export interface MatrixResult {
  rows: MatrixRow[];
  /** Buggy versions that at least one selected assertion catches. */
  caught: ApiVersion[];
  missed: ApiVersion[];
  /** The correct version fails a selected assertion: a false alarm. */
  falseAlarm: boolean;
}

export function assertionMatrix(selected: readonly AssertionId[], timeLimitMs: number): MatrixResult {
  const rows = API_VERSIONS.map((version) => {
    const r = respond(version);
    const results: Partial<Record<AssertionId, boolean>> = {};
    for (const a of ASSERTIONS) if (selected.includes(a)) results[a] = checkAssertion(a, r, timeLimitMs);
    return { version, results, passes: Object.values(results).every(Boolean) };
  });
  const buggy = rows.filter((r) => r.version !== 'correct');
  return {
    rows,
    caught: buggy.filter((r) => !r.passes).map((r) => r.version),
    missed: buggy.filter((r) => r.passes).map((r) => r.version),
    falseAlarm: !rows[0]!.passes,
  };
}

// ---------- Break the system: an orders API test suite ----------

export const SUITE_TESTS = ['health', 'create', 'get', 'total', 'speed'] as const;
export type SuiteTestId = (typeof SUITE_TESTS)[number];

export const FAULTS = ['dbDown', 'totalBug', 'slow', 'tokenExpired'] as const;
export type Fault = (typeof FAULTS)[number];
export type Faults = Record<Fault, boolean>;
export const NO_FAULTS: Faults = { dbDown: false, totalBug: false, slow: false, tokenExpired: false };

/** Speed limit the suite checks, and the simulated response times. */
export const SPEED_LIMIT_MS = 500;
const NORMAL_MS = 90;
const SLOW_SUITE_MS = 1800;

/** The order the create test sends: 2 × 150 + 1 × 200 = 500. */
export const ORDER_ITEMS = [
  { price: 150, qty: 2 },
  { price: 200, qty: 1 },
];
/** Seeded release drops the quantity multiplier. Prices are integer cents. */
export function subtotal(items: readonly { price: number; qty: number }[], hasQuantityBug = false) {
  return items.reduce((sum, { price, qty }) => sum + price * (hasQuantityBug ? 1 : qty), 0);
}

export const EXPECTED_TOTAL = subtotal(ORDER_ITEMS);
/** The bug forgets to multiply by quantity. */
const BUGGY_TOTAL = subtotal(ORDER_ITEMS, true);

export type FailReason = 'unauthorized' | 'unavailable' | 'wrongStatus' | 'wrongTotal' | 'tooSlow' | 'noOrder';

export interface TestResult {
  id: SuiteTestId;
  passed: boolean;
  reason?: FailReason;
  expected?: string;
  actual?: string;
}

export interface SuiteRun {
  results: TestResult[];
  passed: number;
  total: number;
  /** A deploy gate lets the change through only if every test passes. */
  deployAllowed: boolean;
}

const pass = (id: SuiteTestId): TestResult => ({ id, passed: true });
const fail = (id: SuiteTestId, reason: FailReason, expected: string, actual: string): TestResult => ({
  id, passed: false, reason, expected, actual,
});

/** Status the API returns for a request that needs a login token and the database. */
function protectedStatus(f: Faults, ok: number): number {
  if (f.tokenExpired) return 401;
  if (f.dbDown) return 503;
  return ok;
}

function failForStatus(id: SuiteTestId, expected: number, actual: number): TestResult {
  const reason: FailReason = actual === 401 ? 'unauthorized' : actual === 503 ? 'unavailable' : 'wrongStatus';
  return fail(id, reason, String(expected), String(actual));
}

export function runSuite(f: Faults): SuiteRun {
  const ms = f.slow ? SLOW_SUITE_MS : NORMAL_MS;
  const results: TestResult[] = [];

  // GET /health: no login needed, but reports the database.
  results.push(f.dbDown ? failForStatus('health', 200, 503) : pass('health'));

  // POST /orders → 201.
  const createStatus = protectedStatus(f, 201);
  const created = createStatus === 201;
  results.push(created ? pass('create') : failForStatus('create', 201, createStatus));

  // GET /orders/{id} → 200 with the same items.
  if (!created) results.push(fail('get', 'noOrder', '200', '—'));
  else results.push(pass('get'));

  // The total must equal the sum of price × quantity.
  if (!created) results.push(fail('total', 'noOrder', String(EXPECTED_TOTAL), '—'));
  else if (f.totalBug) results.push(fail('total', 'wrongTotal', String(EXPECTED_TOTAL), String(BUGGY_TOTAL)));
  else results.push(pass('total'));

  // GET /orders/{id} must answer 200 within the limit.
  const getStatus = protectedStatus(f, 200);
  if (getStatus !== 200) results.push(failForStatus('speed', 200, getStatus));
  else if (ms >= SPEED_LIMIT_MS) results.push(fail('speed', 'tooSlow', `< ${SPEED_LIMIT_MS} ms`, `${ms} ms`));
  else results.push(pass('speed'));

  const passed = results.filter((r) => r.passed).length;
  return { results, passed, total: results.length, deployAllowed: passed === results.length };
}
