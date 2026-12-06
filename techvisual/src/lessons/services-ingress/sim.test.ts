import { describe, expect, it } from 'vitest';
import { request, route } from './sim';

const ok = { selectorTypo: false, wrongTargetPort: false, wrongPath: false, readyPods: 3 };

describe('exposure', () => {
  it('a ClusterIP service is not reachable from the internet', () => {
    expect(route('clusterIP', 'internet').key).toBe('unreachable');
  });
  it('every type is reachable from inside the cluster', () => {
    expect(route('ingress', 'pod').key).toBe('internal');
  });
  it('ingress goes through the controller and a rule', () => {
    expect(route('ingress', 'internet').hops).toContain('rule');
  });
});

describe('misconfigurations', () => {
  it('healthy service returns 200', () => {
    expect(request(ok)).toMatchObject({ code: 200, key: 'healthy' });
  });
  it('a selector typo leaves no endpoints: 503', () => {
    expect(request({ ...ok, selectorTypo: true })).toMatchObject({ code: 503, endpoints: 0 });
  });
  it('a wrong targetPort is a 502', () => {
    expect(request({ ...ok, wrongTargetPort: true }).code).toBe(502);
  });
  it('an ingress path mismatch is a 404 before reaching the service', () => {
    expect(request({ ...ok, wrongPath: true, selectorTypo: true }).code).toBe(404);
  });
  it('fewer ready pods still serve, with less capacity', () => {
    expect(request({ ...ok, readyPods: 1 })).toMatchObject({ code: 200, key: 'degraded' });
  });
});
