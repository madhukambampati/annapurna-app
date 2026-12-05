import { describe, expect, it } from 'vitest';
import {
  BATCH, buildTable, chainLengths, createBreakState, hashCode, hasLostEntry, insertBatch, linearSearchComparisons,
  lookup, MUTATED_KEY, mutateKey, NAMES, runLookup, START_SIZE,
} from './sim';

describe('hash functions', () => {
  it('are deterministic and match the worked examples', () => {
    expect(hashCode('Asha', 'letterSum')).toBe(29);
    expect(hashCode('Mira', 'letterSum')).toBe(41);
    expect(hashCode('Asha', 'letterSum') % 4).toBe(hashCode('Mira', 'letterSum') % 4);
    expect(hashCode('Asha', 'good')).toBe(hashCode('Asha', 'good'));
    expect(hashCode('Ravi', 'constant')).toBe(0);
  });

  it('a good hash spreads keys; a constant hash puts every key in one bucket', () => {
    const good = buildTable(NAMES, 32, 'good');
    const bad = buildTable(NAMES, 32, 'constant');
    expect(good.longestChain).toBeLessThanOrEqual(3);
    expect(good.avgComparisons).toBeLessThan(1.6);
    expect(bad.longestChain).toBe(NAMES.length);
    expect(bad.avgComparisons).toBe(linearSearchComparisons(NAMES.length));
    expect(good.loadFactor).toBe(0.75);
  });

  it('a length hash clusters keys into a few buckets', () => {
    const t = buildTable(NAMES, 32, 'length');
    expect(t.longestChain).toBeGreaterThanOrEqual(8);
    expect(t.emptyBuckets).toBeGreaterThan(buildTable(NAMES, 32, 'good').emptyBuckets);
  });
});

describe('break it', () => {
  it('resizing keeps the load factor at or below 0.75', () => {
    let s = createBreakState(true);
    for (let i = 0; i < 6; i++) s = insertBatch(s);
    expect(s.entries).toHaveLength(NAMES.length);
    expect(s.size).toBe(32);
    expect(s.events.some((e) => e.type === 'resized')).toBe(true);
    expect(s.events.at(-1)?.type).toBe('inserted');
  });

  it('without resizing, chains grow with every insert', () => {
    let s = createBreakState(false);
    for (let i = 0; i < 6; i++) s = insertBatch(s);
    expect(s.size).toBe(START_SIZE);
    expect(Math.max(...chainLengths(s))).toBeGreaterThanOrEqual(NAMES.length / START_SIZE);
    s = insertBatch(s);
    expect(s.events.at(-1)?.type).toBe('full');
  });

  it('a key changed after storing it can no longer be found', () => {
    let s = insertBatch(createBreakState(true));
    expect(s.entries).toHaveLength(BATCH);
    expect(lookup(s, 'Asha').found).toBe(true);
    s = mutateKey(s);
    expect(s.entries.some((e) => e.key === MUTATED_KEY)).toBe(true);
    expect(lookup(s, 'Asha').found).toBe(false);
    expect(lookup(s, MUTATED_KEY).found).toBe(false);
    expect(hasLostEntry(s)).toBe(true);
    s = runLookup(s, 'Asha');
    expect(s.events.at(-1)?.type).toBe('lost');
  });

  it('immutable keys block the change', () => {
    let s = mutateKey(insertBatch(createBreakState(true, true)));
    expect(s.events.at(-1)?.type).toBe('blocked');
    expect(hasLostEntry(s)).toBe(false);
    s = runLookup(s, 'Asha');
    expect(s.events.at(-1)).toMatchObject({ type: 'found', comparisons: 1 });
  });
});
