import { describe, expect, it } from 'vitest';
import { LABS } from '../../data/labs';
import { script } from '../shared/labSim';
import { API_SIM, initialApi, readPath } from './shopApi';

const lab = LABS.find((l) => l.id === 'api-testing')!;
const run = (lines: string[]) => script(API_SIM, lines);

describe('shop API simulation', () => {
  it('happy paths work', () => {
    const { out, world } = run([
      'curl -i http://localhost:3000/health',
      'expect status 200',
      'expect header content-type application/json',
      `curl -d '{"productId":2,"quantity":2}' http://localhost:3000/cart/items`,
      'expect status 201',
      'expect json .items[0].quantity 2',
      'curl -X POST -H "Authorization: Bearer test-token" http://localhost:3000/orders',
      'expect status 201',
    ]);
    expect(out.filter((l) => l.startsWith('✔ PASS'))).toHaveLength(5);
    expect(world.orders).toContain(1003);
    expect(world.found).toEqual([]);
  });

  it('a passing assertion on buggy behaviour does not record a bug', () => {
    const { world } = run([`curl -d '{"productId":1,"quantity":-1}' http://localhost:3000/cart/items`, 'expect status 201']);
    expect(world.found).toEqual([]);
  });

  it('a failing assertion with the wrong expectation does not record a bug', () => {
    const { world } = run(['curl http://localhost:3000/products/999', 'expect status 500']);
    expect(world.found).toEqual([]);
  });

  it('correct behaviour is not reported as a bug', () => {
    const { world, out } = run(['curl -i http://localhost:3000/orders', 'expect status 401', 'curl -d \'{"productId":1,"quantity":0}\' http://localhost:3000/cart/items', 'expect status 400']);
    expect(out.filter((l) => l.startsWith('✔ PASS'))).toHaveLength(2);
    expect(world.found).toEqual([]);
  });

  it('validates input', () => {
    const r = (body: string) => API_SIM.run(initialApi(), ['curl', '-d', body, 'http://localhost:3000/cart/items']).world.last!.res.status;
    expect(r('not json')).toBe(400);
    expect(r('{"quantity":1}')).toBe(400);
    expect(r('{"productId":99,"quantity":1}')).toBe(404);
    expect(r('{"productId":7,"quantity":1}')).toBe(409);
  });

  it('reads json paths', () => {
    expect(readPath({ items: [{ id: 3 }] }, '.items[0].id')).toBe(3);
    expect(readPath({ a: null }, '.a.b')).toBeUndefined();
  });

  it('rejects other hosts and unknown commands', () => {
    expect(API_SIM.run(initialApi(), ['curl', 'https://example.com']).error).toBe(true);
    expect(API_SIM.run(initialApi(), ['expect', 'status', '200']).error).toBe(true);
  });
});

describe('api lab tasks', () => {
  it('none pass at the start', () => {
    for (const t of lab.tasks) expect(API_SIM.checks[t.id]!(initialApi(), []), t.id).toBe(false);
  });

  it('the hinted commands complete every task', () => {
    const { world } = run([
      'curl -i http://localhost:3000/health',
      'expect status 200',
      `curl -d '{"productId":1,"quantity":-1}' http://localhost:3000/cart/items`,
      'expect status 400',
      'curl -i http://localhost:3000/products/999',
      'expect status 404',
      'curl -i -X DELETE http://localhost:3000/orders/1001',
      'expect status 401',
      'curl "http://localhost:3000/products?page=2&limit=10"',
      'expect json .items[0].id 11',
    ]);
    for (const t of lab.tasks) expect(API_SIM.checks[t.id]!(world, []), t.id).toBe(true);
  });

  it('the authorization bug can be found without knowing a real order id (QA TV-025)', () => {
    const { world, out } = run(['curl -i -X DELETE http://localhost:3000/orders/42', 'expect status 401']);
    expect(out.join('\n')).toContain('Bug recorded');
    expect(API_SIM.checks['delete-without-auth']!(world, [])).toBe(true);
  });
  it('with a valid token, a missing order is a correct 404 and records no bug', () => {
    const { world } = run(['curl -i -X DELETE -H "Authorization: Bearer test-token" http://localhost:3000/orders/42', 'expect status 401']);
    expect(world.found).toEqual([]);
  });
});
