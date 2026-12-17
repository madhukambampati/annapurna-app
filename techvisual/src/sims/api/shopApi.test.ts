import { describe, expect, it } from 'vitest';
import { storage, STORAGE_KEYS } from '../../lib/storage';
import { emptyTerminal } from '../../platform/terminal/terminal';
import { apiSession } from './session';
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
    expect(readPath({}, '.toString')).toBeUndefined();
    expect(readPath({ status: 'ok' }, '.status..')).toBeUndefined();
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

  it.each([42, 1001])('rejects an unauthenticated DELETE for order %i before lookup or mutation', (id) => {
    const request = `curl -i -X DELETE http://localhost:3000/orders/${id}`;
    const { world, out } = run([request, 'expect status 401']);
    expect(out.join('\n')).toContain('✔ PASS');
    expect(world.orders).toEqual(initialApi().orders);
    expect(world.found).toEqual([]);
    expect(API_SIM.checks['delete-without-auth']!(run([request]).world, [])).toBe(false);
    expect(API_SIM.checks['delete-without-auth']!(world, [])).toBe(true);
  });
  it('a rejected GET or an invalid token does not complete the no-token DELETE exercise', () => {
    const { world } = run([
      'curl -i http://localhost:3000/orders/1001', 'expect status 401',
      'curl -i -X DELETE -H "Authorization: Bearer wrong" http://localhost:3000/orders/1001', 'expect status 401',
    ]);
    expect(API_SIM.checks['delete-without-auth']!(world, [])).toBe(false);
    expect(world.orders).toContain(1001);
  });
  it('a valid token can delete an existing order', () => {
    const { world } = run(['curl -i -X DELETE -H "Authorization: Bearer test-token" http://localhost:3000/orders/1001']);
    expect(world.last?.res.status).toBe(204);
    expect(world.orders).not.toContain(1001);
  });
  it('with a valid token, a missing order is a correct 404 and records no bug', () => {
    const { world } = run(['curl -i -X DELETE -H "Authorization: Bearer test-token" http://localhost:3000/orders/42', 'expect status 401']);
    expect(world.found).toEqual([]);
  });
});

it('keeps the seeded faults separate from strict routing and cumulative stock limits', () => {
  const add = 'curl -d \'{"productId":1,"quantity":3}\' http://localhost:3000/cart/items';
  const { world } = run([add, add]);
  expect(world.last?.res.status).toBe(409);
  expect(world.cart[0]?.quantity).toBe(3);
  for (const path of ['products/1/details', 'orders/1002/extra', 'cart/other']) {
    expect(run(['curl http://localhost:3000/' + path]).world.last?.res.status).toBe(404);
  }
  const page = 'curl "http://localhost:3000/products?page=3&limit=3"';
  expect(run([page,'expect json .items[0].id 11']).world.found).toEqual([]);
  expect(run([page,'expect json .items[0].id 7']).world.found).toEqual(['pagination']);
});

it('keeps new orders pending and never hands out a deleted ID again', () => {
  const auth = 'curl -H "Authorization: Bearer test-token" ';
  const add = 'curl -d \'{"productId":1,"quantity":1}\' http://localhost:3000/cart/items';
  const buy = auth + '-X POST http://localhost:3000/orders';
  const steps = [add, buy, auth + 'http://localhost:3000/orders/1003'];
  expect(run(steps).world.last?.res.body).toMatchObject({id:1003, status:'pending'});
  expect(run([...steps, auth + '-X DELETE http://localhost:3000/orders/1003', add, buy]).world.orders).toEqual([1001,1002,1004]);
});

it('restores the cart, a seeded negative quantity and a response awaiting an assertion', () => {
  const { world } = run([`curl -d '{"productId":2,"quantity":-1}' localhost:3000/cart/items`, 'expect status 400',
    'curl "localhost:3000/products?page=2&limit=10"']);
  const term = emptyTerminal(['Test response']);
  expect(apiSession.save(world, term)).toBe(true);
  const restored = apiSession.restore();
  expect(restored).toEqual({ world, term });
  if (!restored || restored === 'invalid') throw new Error('Expected an API session');
  const next = API_SIM.run(restored.world, ['expect', 'json', '.items[0].id', '11']);
  expect(next.world.found).toEqual(['negative-quantity', 'pagination']);
  expect(apiSession.clear()).toBe(true);
  expect(apiSession.restore()).toBeUndefined();
});

it('omits private headers from the disk transcript and history but preserves the demo request', () => {
  const history = ['Authorization: Bearer test-token', 'Authorization: Bearer private-marker', 'Cookie: private-marker', 'X-API-Key: private-marker']
    .map(header => `curl -H "${header}" localhost:3000/orders`);
  const { world } = run(history);
  const term = { history, lines: history.map(text => ({ kind: 'input' as const, text })) };
  expect(apiSession.save(world, term)).toBe(true);
  expect(storage.get(STORAGE_KEYS.api)).not.toContain('private-marker');
  expect(apiSession.restore()).toMatchObject({ world, term: { history: [history[0]] } });
  apiSession.clear();
});

it('rejects forged product IDs, unsafe response bodies and malformed bug reports', () => {
  const { world } = run(['curl "localhost:3000/products?page=2"']);
  for (const patch of [{ cart: [{ productId: 99, price_cents: 1, quantity: 1 }] }, { orders: [1003] },
    { found: ['constructor'] }, { found: ['pagination', 'pagination'] }, { passes: [{}] }, { last: { ...world.last, res: { ...world.last!.res, body: null } } },
    { last: { ...world.last, bug: undefined, res: { ...world.last!.res, body: { nested: [[[[1]]]] } } } }]) {
    storage.set(STORAGE_KEYS.api, JSON.stringify({ version: 1, world: { ...world, ...patch }, term: emptyTerminal() }));
    expect(apiSession.restore()).toBe('invalid');
  }
  apiSession.clear();
});
