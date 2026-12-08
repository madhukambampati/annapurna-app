import { describe, expect, it } from 'vitest';
import { script } from '../shared/labSim';
import { ALICE_TOKEN, SEC_SIM } from './appsec';

const run = (lines: string[]) => script(SEC_SIM, lines);
const AUTH = `-H "Authorization: Bearer ${ALICE_TOKEN}"`;

describe('web security simulation', () => {
  it('alice can read bob\'s order until the ownership check is applied', () => {
    expect(run([`curl ${AUTH} http://shop.local/api/orders/1002`]).out.join('')).toContain('Chair Street');
    expect(run(['patch apply ownership-check', `curl ${AUTH} http://shop.local/api/orders/1002`]).out.join('')).toContain('not found');
  });

  it('a quote breaks the search query; a tautology dumps hidden rows', () => {
    expect(run([`curl "http://shop.local/api/products?search=lamp'"`]).out.join('')).toContain('syntax error');
    expect(run([`curl "http://shop.local/api/products?search=' OR '1'='1"`]).out.join('')).toContain('INTERNAL');
    expect(run(['patch apply parameterised-query', `curl "http://shop.local/api/products?search=' OR '1'='1"`]).out.at(-1)).toBe('[]');
  });

  it('admin users needs 401 without a token and 403 for a customer after the fix', () => {
    expect(run(['curl -i http://shop.local/api/admin/users']).out[0]).toContain('200');
    expect(run(['patch apply require-admin-role', 'curl -i http://shop.local/api/admin/users']).out.join('\n')).toContain('HTTP/1.1 401');
    expect(run(['patch apply require-admin-role', `curl -i ${AUTH} http://shop.local/api/admin/users`]).out.join('\n')).toContain('HTTP/1.1 403');
  });

  it('only the owned test host can be reached', () => {
    expect(run(['curl https://example.com/']).out.join('')).toContain('Could not resolve host');
  });

  it('a full walkthrough completes every task', () => {
    const lines = [
      'curl -d "user=alice&password=wonderland" http://shop.local/api/login', `curl ${AUTH} http://shop.local/api/orders/1001`,
      `curl ${AUTH} http://shop.local/api/orders/1002`, 'patch apply ownership-check', `curl ${AUTH} http://shop.local/api/orders/1002`,
      `curl "http://shop.local/api/products?search=lamp'"`, 'patch apply parameterised-query', `curl "http://shop.local/api/products?search=lamp'"`,
      'curl http://shop.local/api/admin/users', 'patch apply require-admin-role', 'curl -i http://shop.local/api/admin/users',
      'grep -rn "sk_live" src/', 'patch apply move-secret-to-env', 'secrets rotate payments-key',
    ];
    const { world } = run(lines);
    expect(Object.entries(SEC_SIM.checks).filter(([, c]) => c(world, lines)).map(([k]) => k).sort()).toEqual(Object.keys(SEC_SIM.checks).sort());
  });
});
