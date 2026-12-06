import { describe, expect, it } from 'vitest';
import { hiddenSpof, placement, survive } from './sim';

describe('placement and failures', () => {
  it('one zone loses everything when the zone fails', () => {
    expect(survive({ zones: 1, regions: 1, spare: false, failure: 'zone' }).capacityPct).toBe(0);
  });
  it('three zones keep two thirds; spare capacity keeps everything', () => {
    expect(survive({ zones: 3, regions: 1, spare: false, failure: 'zone' }).capacityPct).toBe(67);
    expect(survive({ zones: 3, regions: 1, spare: true, failure: 'zone' }).capacityPct).toBe(100);
  });
  it('surviving a zone costs extra instances', () => {
    expect(placement({ zones: 3, regions: 1, spare: true }).total).toBe(9);
    expect(placement({ zones: 3, regions: 1, spare: false }).total).toBe(6);
  });
  it('only a second region survives a region failure', () => {
    expect(survive({ zones: 3, regions: 1, spare: true, failure: 'region' }).capacityPct).toBe(0);
    expect(survive({ zones: 3, regions: 2, spare: false, failure: 'region' }).capacityPct).toBe(100);
  });
});

describe('hidden single points of failure', () => {
  it('a single-zone database takes the app down with its zone', () => {
    expect(hiddenSpof({ zoneFails: true, dbMultiAz: false, natPerAz: true, lbAllZones: true }).key).toBe('dbDown');
  });
  it('everything multi-zone survives', () => {
    expect(hiddenSpof({ zoneFails: true, dbMultiAz: true, natPerAz: true, lbAllZones: true }).key).toBe('survived');
  });
});
