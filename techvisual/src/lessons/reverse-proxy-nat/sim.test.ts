import { describe, expect, it } from 'vitest';
import { clientIp, natPorts } from './sim';

describe('NAT port use', () => {
  it('each connection uses one source port on a public IP', () => {
    expect(natPorts(100, 300, 1)).toMatchObject({ mappings: 30000, available: 64512, usage: 47, key: 'fine' });
  });
  it('too many connections exhaust the ports; more public IPs add ports', () => {
    expect(natPorts(500, 200, 1)).toMatchObject({ failed: 35488, key: 'exhausted' });
    expect(natPorts(500, 200, 2).key).toBe('high');
  });
});

describe('client IP behind a proxy', () => {
  it('without a header the app sees the proxy', () => {
    expect(clientIp('none', 'rightmost', false)).toEqual({ seen: '10.0.0.5', key: 'proxyIp' });
  });
  it('trusting the entry the proxy added gives the real IP', () => {
    expect(clientIp('xff', 'rightmost', true).key).toBe('real');
  });
  it('trusting the first entry can be spoofed', () => {
    expect(clientIp('xff', 'leftmost', true)).toEqual({ seen: '1.2.3.4', key: 'spoofed' });
    expect(clientIp('xff', 'leftmost', false).key).toBe('fragile');
  });
});
