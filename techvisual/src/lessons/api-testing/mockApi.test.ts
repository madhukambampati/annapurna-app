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

  it('rejects bad payloads with the right 4xx code', () => {
    const post = (body: string, headers: Record<string, string> = json) => handle(createStore(), req({ method: 'POST', path: '/users', headers, body })).response;
    expect(post('{"name":"Ravi"').status).toBe(400);
    expect(post('[1]').status).toBe(400);
    expect(post('{"name":"Ravi"}').status).toBe(422);
    expect(post('{"name":"Ravi","email":"nope"}').status).toBe(422);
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
