import { describe, expect, it } from 'vitest';
import { delivery, subnet } from './sim';

describe('subnet sizes', () => {
  it('a /24 has 256 addresses and 254 usable', () => {
    expect(subnet(24, 200)).toMatchObject({ total: 256, usable: 254, mask: '255.255.255.0', range: '10.0.0.0 – 10.0.0.255', fits: true });
  });
  it('each extra prefix bit halves the size', () => {
    expect(subnet(26, 100)).toMatchObject({ total: 64, usable: 62, mask: '255.255.255.192', fits: false });
    expect(subnet(16, 1000)).toMatchObject({ total: 65536, mask: '255.255.0.0' });
    expect(subnet(30, 2).usable).toBe(2);
  });
});

describe('direct or via the gateway', () => {
  it('same subnet goes direct; another subnet goes via the gateway', () => {
    expect(delivery('sameLan', '24', true).key).toBe('direct');
    expect(delivery('otherLan', '24', true).key).toBe('routed');
  });
  it('a missing gateway or a wrong mask breaks it', () => {
    expect(delivery('otherLan', '24', false)).toMatchObject({ reached: false, key: 'noGateway' });
    expect(delivery('otherLan', '16', true)).toMatchObject({ reached: false, key: 'wrongMask' });
  });
});
