import { describe, expect, it } from 'vitest';
import { autoscalerProblems, desiredReplicas } from './sim';

describe('desired replicas', () => {
  it('follows the HPA formula', () => {
    expect(desiredReplicas(450, 60, 10)).toMatchObject({ ideal: 8, replicas: 8 });
  });
  it('never goes below the minimum', () => {
    expect(desiredReplicas(100, 60, 10).replicas).toBe(2);
  });
  it('is capped at the maximum, which overloads the pods', () => {
    const r = desiredReplicas(2000, 60, 10);
    expect(r.replicas).toBe(10);
    expect(r.utilPct).toBe(200);
  });
});

describe('autoscaler problems', () => {
  const base = { requestsSet: true, metricsServer: true, pattern: 'steady' as const, startupS: 20, stabilization: true };
  it('without CPU requests the HPA cannot compute utilisation', () => {
    expect(autoscalerProblems({ ...base, requestsSet: false }).key).toBe('noMetrics');
  });
  it('slow-starting pods cannot absorb a spike', () => {
    expect(autoscalerProblems({ ...base, pattern: 'spike', startupS: 90 }).key).toBe('spikeErrors');
    expect(autoscalerProblems({ ...base, pattern: 'spike', startupS: 20 }).key).toBe('ok');
  });
  it('no stabilisation window makes replicas flap', () => {
    expect(autoscalerProblems({ ...base, pattern: 'oscillating', stabilization: false }).key).toBe('flapping');
  });
});
