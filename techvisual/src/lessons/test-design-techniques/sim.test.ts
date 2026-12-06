import { describe, expect, it } from 'vitest';
import { actual, casesFor, expected, negativeTesting } from './sim';

const finds = (cases: number[]) => cases.some((a) => expected(a) !== actual(a));

describe('test design techniques', () => {
  it('the seeded bug is exactly at the upper boundary', () => {
    expect(expected(65)).toBe(true);
    expect(actual(65)).toBe(false);
  });
  it('equivalence partitions alone miss a boundary bug', () => {
    expect(finds(casesFor('partitions', 0))).toBe(false);
  });
  it('boundary values find it with four tests', () => {
    expect(finds(casesFor('boundaries', 0))).toBe(true);
  });
  it('five random tests miss it', () => {
    expect(finds(casesFor('random', 5))).toBe(false);
  });
});

describe('negative testing', () => {
  it('finds nothing if only valid input is tried', () => {
    expect(negativeTesting({ empty: false, text: false, decimal: false, negative: false }).found).toEqual([]);
  });
  it('each invalid class can reveal its own bug', () => {
    expect(negativeTesting({ empty: true, text: true, decimal: true, negative: true }).found).toHaveLength(3);
  });
});

describe('random testing is luck', () => {
  it('ten random tests happen to include 65 with this seed', () => {
    expect(casesFor('random', 10)).toContain(65);
  });
});
