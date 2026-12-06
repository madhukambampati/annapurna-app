import { describe, expect, it } from 'vitest';
import { hiddenCauses, runSuite } from './sim';

describe('timing and data flakiness', () => {
  it('a 1 s sleep passes locally but fails often on CI', () => {
    expect(runSuite({ env: 'local', wait: 'sleep1', workers: 1, sharedData: false }).passes).toBe(100);
    expect(runSuite({ env: 'ci', wait: 'sleep1', workers: 1, sharedData: false }).passes).toBeLessThan(70);
  });
  it('auto-waiting assertions pass everywhere and are faster than long sleeps', () => {
    const auto = runSuite({ env: 'slowCi', wait: 'auto', workers: 1, sharedData: false });
    expect(auto.passes).toBe(100);
    expect(auto.avgMs).toBeLessThan(runSuite({ env: 'slowCi', wait: 'sleep3', workers: 1, sharedData: false }).avgMs);
  });
  it('shared test data fails more with more parallel workers', () => {
    expect(runSuite({ env: 'local', wait: 'auto', workers: 8, sharedData: true }).passes).toBeLessThan(80);
    expect(runSuite({ env: 'local', wait: 'auto', workers: 8, sharedData: false }).passes).toBe(100);
  });
});

describe('hidden causes', () => {
  it('order dependence shows up only when tests are shuffled', () => {
    expect(hiddenCauses({ orderDependent: true, shuffle: false, clock: false, retries: 0 }).key).toBe('latent');
    expect(hiddenCauses({ orderDependent: true, shuffle: true, clock: false, retries: 0 }).key).toBe('failing');
  });
  it('retries mask a rare failure in the report', () => {
    expect(hiddenCauses({ orderDependent: false, shuffle: false, clock: true, retries: 1 })).toMatchObject({ key: 'masked', realPct: 98 });
  });
});
