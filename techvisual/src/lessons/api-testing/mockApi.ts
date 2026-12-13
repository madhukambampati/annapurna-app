/**
 * A tiny in-browser mock of a users API, so learners can send real requests
 * (method, headers, JSON body) and read real responses without a server.
 * Pure: every call takes the store and returns a new one.
 */

export type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';
export const METHODS: readonly Method[] = ['GET', 'POST', 'PUT', 'DELETE'];
export const VALID_TOKEN = 'test-token';

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Store {
  users: User[];
  nextId: number;
}

export interface MockRequest {
  method: Method;
  path: string;
  headers: Record<string, string>;
  body: string;
}

export interface MockResponse {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  /** JSON text, or '' for an empty body. */
  body: string;
}

export const createStore = (): Store => ({ users: [{ id: 42, name: 'Asha', email: 'asha@example.com' }], nextId: 43 });

const STATUS_TEXT: Record<number, string> = {
  200: 'OK', 201: 'Created', 204: 'No Content', 400: 'Bad Request', 401: 'Unauthorized', 404: 'Not Found',
  405: 'Method Not Allowed', 409: 'Conflict', 415: 'Unsupported Media Type', 422: 'Unprocessable Entity',
};

function res(status: number, body?: unknown, extra: Record<string, string> = {}): MockResponse {
  const headers: Record<string, string> = { ...extra };
  if (body !== undefined) headers['content-type'] = 'application/json';
  return { status, statusText: STATUS_TEXT[status] ?? '', headers, body: body === undefined ? '' : JSON.stringify(body, null, 2) };
}

const header = (h: Record<string, string>, name: string) => {
  const key = Object.keys(h).find((k) => k.toLowerCase() === name);
  return key === undefined ? undefined : h[key]!.trim();
};

type Parsed = { ok: true; value: Record<string, unknown> } | { ok: false; response: MockResponse };

function parseBody(req: MockRequest): Parsed {
  if (!(header(req.headers, 'content-type') ?? '').startsWith('application/json')) {
    return { ok: false, response: res(415, { error: 'Content-Type must be application/json' }) };
  }
  try {
    const value: unknown = JSON.parse(req.body);
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      return { ok: false, response: res(400, { error: 'body must be a JSON object' }) };
    }
    return { ok: true, value: value as Record<string, unknown> };
  } catch (e) {
    return { ok: false, response: res(400, { error: `invalid JSON: ${(e as Error).message}` }) };
  }
}

function validate(v: Record<string, unknown>, partial: boolean): string | null {
  for (const field of ['name', 'email'] as const) {
    if (v[field] === undefined) {
      if (!partial) return `${field} is required`;
    } else if (typeof v[field] !== 'string' || (v[field] as string).trim() === '') {
      return `${field} must be a non-empty string`;
    }
  }
  if (typeof v.email === 'string' && !/^[^\s@]+@[^\s@]+$/.test(v.email.trim())) return 'email needs a name and domain separated by @';
  return null;
}

/** This demo treats case variants as the same account. Real services choose their own policy. */
function emailConflict(store: Store, email: string, currentId?: number) {
  const key = email.trim().toLowerCase();
  const taken = store.users.some((u) => u.id !== currentId && u.email.trim().toLowerCase() === key);
  return taken ? res(409, { error: 'Email already in use. Choose a different email.' }) : null;
}

export function handle(store: Store, req: MockRequest): { store: Store; response: MockResponse } {
  const keep = (response: MockResponse) => ({ store, response });
  const path = req.path.trim().replace(/\/+$/, '') || '/';
  const item = /^\/users\/(\d+)$/.exec(path);
  if (path !== '/users' && !item) return keep(res(404, { error: `no route for ${path}` }));

  const auth = header(req.headers, 'authorization');
  if (auth === undefined || auth === '') return keep(res(401, { error: 'missing Authorization header' }));
  if (auth !== `Bearer ${VALID_TOKEN}`) return keep(res(401, { error: 'invalid token' }));

  if (!item) {
    if (req.method === 'GET') return keep(res(200, store.users));
    if (req.method !== 'POST') return keep(res(405, { error: `${req.method} not allowed on /users` }, { allow: 'GET, POST' }));
    const parsed = parseBody(req);
    if (!parsed.ok) return keep(parsed.response);
    const problem = validate(parsed.value, false);
    if (problem) return keep(res(422, { error: problem }));
    const email = String(parsed.value.email).trim();
    const conflict = emailConflict(store, email);
    if (conflict) return keep(conflict);
    const user: User = { id: store.nextId, name: String(parsed.value.name), email };
    return { store: { users: [...store.users, user], nextId: store.nextId + 1 }, response: res(201, user, { location: `/users/${user.id}` }) };
  }

  const id = Number(item[1]);
  const user = store.users.find((u) => u.id === id);
  if (req.method === 'POST') return keep(res(405, { error: `POST not allowed on /users/${id}` }, { allow: 'GET, PUT, DELETE' }));
  if (!user) return keep(res(404, { error: `user ${id} not found` }));
  if (req.method === 'GET') return keep(res(200, user));
  if (req.method === 'DELETE') return { store: { ...store, users: store.users.filter((u) => u.id !== id) }, response: res(204) };
  const parsed = parseBody(req);
  if (!parsed.ok) return keep(parsed.response);
  const problem = validate(parsed.value, true);
  if (problem) return keep(res(422, { error: problem }));
  const email = typeof parsed.value.email === 'string' ? parsed.value.email.trim() : user.email;
  const conflict = emailConflict(store, email, id);
  if (conflict) return keep(conflict);
  const updated: User = { ...user, ...(parsed.value.name !== undefined ? { name: String(parsed.value.name) } : {}), email };
  return { store: { ...store, users: store.users.map((u) => (u.id === id ? updated : u)) }, response: res(200, updated) };
}

/** Status class, for colour plus text: 2xx success, 4xx client error, 5xx server error. */
export const statusTone = (status: number) => (status < 300 ? 'ok' : status < 500 ? 'warn' : 'bad');
