import { describe, expect, it } from 'vitest';
import { checkoutLab } from '../../data/checkoutLab';
import { simulate, START, SIZES, TARGET, taskEvidence, type Setup } from './experiment';

const final: Setup = { ...START, size: TARGET };
const tracking = { ...final, drop: true };
const payments = { ...final, fault: true };

describe('seeded checkout experiment', () => {
  it('keeps the pilot reproducible and exposes uncertainty in the direction of the change', () => {
    const pilot = simulate(START);
    expect(pilot).toEqual(simulate(START));
    expect([pilot.a.orders, pilot.b.orders]).toEqual([43, 40]);
    expect(pilot.difference).toBeCloseTo(-1.5);
    expect(pilot.interval?.low).toBeCloseTo(-9.45);
    expect(pilot.interval?.high).toBeCloseTo(6.45);
    expect(pilot.decision).toBe('wait');
    const mid = simulate({ ...START, size: 2000 });
    expect(mid.difference).toBeCloseTo(2.05);
    expect(mid.decision).toBe('wait');
  });

  it('uses separate group variances and a percentage point difference at the planned sample', () => {
    const report = simulate(final);
    expect([report.a.orders, report.b.orders]).toEqual([1994, 2314]);
    expect(report.difference).toBeCloseTo(3.2);
    expect(report.interval?.low).toBeCloseTo(2.061354, 5);
    expect(report.interval?.high).toBeCloseTo(4.338646, 5);
    expect(report.errorGap).toEqual(0);
    expect(report.decision).toEqual('release');
  });

  it('losing exits changes only the denominator, making the raw comparison unreliable', () => {
    const report = simulate(tracking);
    expect(report.a).toEqual(simulate(final).a);
    expect(report.b).toMatchObject({ recorded: 8128, missing: 1872, orders: 2314, errors: 97 });
    expect(report.b.rate).toBeCloseTo(28.47);
    expect(report.interval).toBeNull();
    expect(report.decision).toBe('tracking');
    expect(simulate(final).b.recorded).toBe(10000);
  });

  it('lets the payment guardrail block a positive purchase result', () => {
    const fault = simulate(payments);
    expect(fault.b).toMatchObject({ orders: 2248, errors: 424 });
    expect(fault.errorGap).toBeCloseTo(3.27);
    expect(fault.interval?.low).toBeGreaterThan(0);
    expect(fault.decision).toEqual('payments');
    const combined = simulate({ ...payments, drop: true });
    expect(combined.errorGap).toEqual(fault.errorGap);
    expect(combined.decision).toBe('tracking');
  });

  it('bounds all inputs and chart scales, preserving assignment totals', () => {
    for (const size of SIZES) for (const drop of [true, false]) for (const fault of [true, false]) {
      const { a, b, interval } = simulate({ size, drop, fault });
      for (const group of [a, b]) {
        expect(group.recorded + group.missing).toBe(size);
        expect(group.orders + group.errors).toBeLessThanOrEqual(group.recorded);
        expect(group.rate).toBeLessThanOrEqual(30);
      }
      if (interval) {
        expect(interval.low).toBeGreaterThan(-10);
        expect(interval.high).toBeLessThan(10);
      }
    }
    expect(() => simulate({ ...START, size: Infinity } as Setup)).toThrow(RangeError);
  });

  it('only credits a matching choice on the four requested configurations', () => {
    const earned = [START, tracking, payments, final].map(setup => {
      const report = simulate(setup);
      return taskEvidence(setup, report, report.decision);
    });
    expect(earned).toEqual(checkoutLab.tasks.map(task => task.id));
    expect(taskEvidence(START, simulate(START), 'release')).toBeUndefined();
    const both = { ...payments, drop: true };
    expect(taskEvidence(both, simulate(both), 'tracking')).toBeUndefined();
  });
});
