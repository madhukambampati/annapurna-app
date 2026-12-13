import { describe, expect, it } from 'vitest';
import { createStore, handle, statusTone, VALID_TOKEN, type MockRequest } from './mockApi';

const auth = { Authorization: `Bearer ${VALID_TOKEN}` };
const json = { ...auth, 'Content-Type': 'application/json' };
const req = (r: Partial<MockRequest>): MockRequest => ({ method: 'GET', path: '/users/42', headers: auth, body: '', ...r });

describe('mock users API', () => {
  it('GET returns the user as JSON', () => {
    const { response } = handle(createStore(), req({}));
    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toBe('application/json');
    expect(JSON.parse(response.body)).toEqual({ id: 42, name: 'Asha', email: 'asha@example.com' });
  });

  it('requires a valid bearer token (header names are case-insensitive)', () => {
    expect(handle(createStore(), req({ headers: {} })).response.status).toBe(401);
    expect(handle(createStore(), req({ headers: { authorization: 'Bearer wrong' } })).response.status).toBe(401);
    expect(handle(createStore(), req({ headers: { authorization: `Bearer ${VALID_TOKEN}` } })).response.status).toBe(200);
  });

  it('POST creates a user with 201 and a Location header', () => {
    const { store, response } = handle(createStore(), req({ method: 'POST', path: '/users', headers: json, body: '{"name":"Ravi","email":"ravi@example.com"}' }));
    expect(response.status).toBe(201);
    expect(response.headers.location).toBe('/users/43');
    expect(handle(store, req({ path: '/users/43' })).response.status).toBe(200);
  });

  it('returns 409 without changing records or consuming an ID when an email is reused', () => {
    const post = (email: string) => req({ method: 'POST', path: '/users', headers: json, body: JSON.stringify({ name: 'Ravi', email }) });
    const { store } = handle(createStore(), post('ravi@example.com'));
    for (const email of ['ravi@example.com', ' RAVI@example.com ', 'asha@example.com']) {
      const result = handle(store, post(email));
      expect(result.response).toMatchObject({ status: 409, statusText: 'Conflict', headers: { 'content-type': 'application/json' } });
      expect(result.response.headers.location).toBeUndefined();
      expect(JSON.parse(result.response.body)).toEqual({ error: expect.stringMatching(/email already in use/i) });
      expect(result.store).toBe(store);
    }
    expect(store.users).toHaveLength(2);
    expect(handle(store, post('different@example.com')).response.headers.location).toBe('/users/44');
  });

  it('allows a user to keep their email on PUT, but prevents taking another user’s address', () => {
    const { store } = handle(createStore(), req({ method: 'POST', path: '/users', headers: json, body: '{"name":"Ravi","email":"ravi@example.com"}' }));
    const put = (email: string) => handle(store, req({ method: 'PUT', headers: json, body: JSON.stringify({ email }) }));
    expect(put('asha@example.com').response.status).toBe(200);
    expect(put(' Ravi@example.com ')).toMatchObject({ store, response: { status: 409 } });
    expect(put(' anita@example.com ').store.users[0]?.email).toBe('anita@example.com');
    expect(store.users[0]?.email).toBe('asha@example.com');
  });

  it('rejects bad payloads with the right 4xx code', () => {
    const post = (body: string, headers: Record<string, string> = json) => handle(createStore(), req({ method: 'POST', path: '/users', headers, body })).response;
    expect(post('{"name":"Ravi"').status).toBe(400);
    expect(post('[1]').status).toBe(400);
    expect(post('{"name":"Ravi"}').status).toBe(422);
    expect(post('{"name":"Ravi","email":"nope"}').status).toBe(422);
    expect(post('{"name":"Ravi","email":"@example.com"}').status).toBe(422);
    expect(post('{"name":"Ravi","email":"ravi@@example.com"}').status).toBe(422);
    expect(post('{"email":"asha@example.com"}').status).toBe(422);
    expect(post('{"name":"Ravi","email":"r@x"}', auth).status).toBe(415);
  });

  it('PUT updates, DELETE removes, wrong method is 405, unknown id is 404', () => {
    let s = createStore();
    const put = handle(s, req({ method: 'PUT', headers: json, body: '{"name":"Asha K"}' }));
    expect(put.response.status).toBe(200);
    expect(JSON.parse(put.response.body).name).toBe('Asha K');
    s = handle(put.store, req({ method: 'DELETE' })).store;
    expect(handle(s, req({})).response.status).toBe(404);
    expect(handle(s, req({ method: 'DELETE' })).response.body).toContain('not found');
    expect(handle(createStore(), req({ method: 'POST' })).response.status).toBe(405);
    expect(handle(createStore(), req({ path: '/orders' })).response.status).toBe(404);
  });

  it('DELETE answers 204 with an empty body', () => {
    const { response } = handle(createStore(), req({ method: 'DELETE' }));
    expect(response).toMatchObject({ status: 204, body: '' });
    expect(statusTone(204)).toBe('ok');
    expect(statusTone(404)).toBe('warn');
    expect(statusTone(500)).toBe('bad');
  });
});
