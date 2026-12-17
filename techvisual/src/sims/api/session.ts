import { storage, STORAGE_KEYS } from '../../lib/storage';
import type { TerminalState } from '../../platform/terminal/terminal';
import { count, labSession, list, record, text } from '../shared/session';
import { BUGS, PRODUCTS, type ApiWorld } from './shopApi';

const knownBug = (value: unknown) => text(value) && Object.hasOwn(BUGS, value);

// Mock responses have at most three levels (response, items, item). Keep
// malformed nested JSON away from the response viewer and assertion engine.
function validBody(value: unknown, depth = 0): boolean {
  if (value === null || typeof value === 'boolean' || text(value, 1024) || Number.isFinite(value)) return true;
  if (depth >= 3) return false;
  if (Array.isArray(value)) return list(value, 512, item => validBody(item, depth + 1));
  return record(value) && Object.keys(value).length <= 12 && Object.entries(value).every(([key, item]) =>
    text(key, 32) && !Object.hasOwn(Object.prototype, key) && validBody(item, depth + 1));
}

function validExchange(last: unknown): boolean {
  if (!record(last) || !text(last.method) || !text(last.path) || !last.path.startsWith('/') ||
    typeof last.missingToken !== 'boolean' || (last.bug !== undefined && !knownBug(last.bug))) return false;
  const res = last.res;
  if (!record(res) || !count(res.status) || ![200, 201, 204, 400, 401, 404, 405, 409, 415].includes(res.status) ||
    !record(res.headers) || !Object.entries(res.headers).every(([key, value]) =>
      ['x-request-id', 'content-type', 'location'].includes(key) && text(value))) return false;
  const body = res.body;
  if (res.status === 204 && body !== null) return false;
  // The seeded pagination fault uses both fields to check an assertion.
  if (last.bug === 'pagination' && !(record(body) && count(body.page) && body.page > 1 &&
    count(body.limit) && body.limit > 0 && body.limit <= 50 && Array.isArray(body.items))) return false;
  return (body === null || record(body)) && validBody(body);
}

function validApi(w: unknown): w is ApiWorld {
  if (!record(w) || typeof w.authorizationVerified !== 'boolean' || !count(w.nextOrder) || w.nextOrder < 1003 ||
    (w.last !== undefined && !validExchange(w.last))) return false;
  const next = w.nextOrder;
  const ids = new Set<number>();
  const orders = new Set<number>();
  return list(w.cart, PRODUCTS.length, item => {
    if (!record(item) || !count(item.productId) || ids.has(item.productId)) return false;
    ids.add(item.productId);
    const product = PRODUCTS[item.productId - 1];
    // The seeded bug permits negative quantities. Restore them for testing.
    return !!product && item.price_cents === product.price_cents && typeof item.quantity === 'number' &&
      Number.isSafeInteger(item.quantity) && item.quantity <= product.stock && Number.isSafeInteger(item.quantity * product.price_cents);
  }) && list(w.orders, 512, id => {
    if (!count(id) || id < 1001 || id >= next || orders.has(id)) return false;
    orders.add(id);
    return true;
  }) && Array.isArray(w.found) && list(w.found, Object.keys(BUGS).length, knownBug) &&
    new Set(w.found).size === w.found.length &&
    list(w.passes, 1024, p => record(p) && text(p.path) && p.path.startsWith('/') && text(p.what, 1024));
}

const session = labSession(STORAGE_KEYS.api, validApi, storage, { events: false });

// Don't persist a pasted authorization header, cookie or API key. The simulated
// bearer token is public lesson text and safe to recall with the Up arrow.
function sensitive(line: string): boolean {
  const withoutSample = line.replace(/authorization:\s*Bearer test-token(?=["']|$)/gi, '');
  return /(?:authorization|cookie|x-api-key)\s*:/i.test(withoutSample);
}

export const apiSession = {
  ...session,
  save(world: ApiWorld, term: TerminalState) {
    return session.save(world, {
      history: term.history.filter(cmd => !sensitive(cmd)),
      lines: term.lines.map(line => line.kind === 'input' && sensitive(line.text)
        ? { ...line, text: '[Command with a private header omitted]' } : line),
    });
  },
};
