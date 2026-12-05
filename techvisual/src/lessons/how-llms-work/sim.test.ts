import { describe, expect, it } from 'vitest';
import {
  askName, CANDIDATES, contextView, countTokens, createContextState, FILLERS, pick, probabilities, remembersName, sampleReplies,
  sendMessage, setWindow, temperatureStatus,
} from './sim';

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

describe('next-token probabilities', () => {
  it('always add up to 1 and keep the order of the scores', () => {
    for (const t of [0.1, 0.7, 1, 2]) {
      const p = probabilities(t);
      expect(sum(p)).toBeCloseTo(1, 10);
      for (let i = 1; i < p.length; i++) expect(p[i]!).toBeLessThanOrEqual(p[i - 1]!);
    }
  });

  it('temperature 0 is greedy; low temperature sharpens, high temperature flattens', () => {
    expect(probabilities(0)).toEqual([1, 0, 0, 0, 0, 0, 0, 0]);
    expect(probabilities(0.3)[0]).toBeGreaterThan(0.95);
    expect(probabilities(1)[0]).toBeCloseTo(0.6, 2);
    expect(probabilities(2)[0]).toBeLessThan(0.4);
    expect(probabilities(2).at(-1)!).toBeGreaterThan(probabilities(1).at(-1)!);
  });

  it('pick walks the cumulative distribution', () => {
    expect(pick([0.5, 0.3, 0.2], 0)).toBe(0);
    expect(pick([0.5, 0.3, 0.2], 0.6)).toBe(1);
    expect(pick([0.5, 0.3, 0.2], 0.99)).toBe(2);
  });

  it('sampling is deterministic per seed and gets more varied as temperature rises', () => {
    expect(sampleReplies(1, 1)).toEqual(sampleReplies(1, 1));
    expect(new Set(sampleReplies(0, 1))).toEqual(new Set(['blue']));
    expect(new Set(sampleReplies(0.7, 1)).size).toBe(3);
    expect(new Set(sampleReplies(1, 1)).size).toBe(5);
    expect(new Set(sampleReplies(2, 1)).size).toBe(6);
    expect(sampleReplies(2, 1).every((t) => CANDIDATES.some((c) => c.token === t))).toBe(true);
  });

  it('labels temperature ranges', () => {
    expect([0, 0.5, 1, 1.6].map(temperatureStatus)).toEqual(['greedy', 'focused', 'creative', 'chaotic']);
  });
});

describe('context window', () => {
  it('counts one token per word in this simulation', () => {
    expect(countTokens('What is my name?')).toBe(4);
  });

  it('a tiny window forgets the name after one more message', () => {
    let s = createContextState('small');
    expect(remembersName(s)).toBe(true);
    s = sendMessage(s);
    expect(contextView(s).dropped.map((m) => m.id)).toEqual(['u0']);
    expect(remembersName(s)).toBe(false);
    expect(s.events.map((e) => e.type)).toEqual(['sent', 'dropped']);
    expect(askName(s).events.at(-1)!.type).toBe('forgot');
  });

  it('never goes over the window, leaving room for the question', () => {
    let s = createContextState('small');
    for (let i = 0; i < FILLERS.length; i++) {
      s = sendMessage(s);
      const v = contextView(s);
      expect(v.used + countTokens('What is my name?')).toBeLessThanOrEqual(v.limit);
    }
    expect(sendMessage(s).events.at(-1)!.type).toBe('full');
  });

  it('a summary keeps the name even in a tiny window', () => {
    let s = createContextState('small', true);
    for (let i = 0; i < FILLERS.length; i++) s = sendMessage(s);
    expect(contextView(s).summary).toContain('Asha');
    expect(remembersName(s)).toBe(true);
    expect(s.events.filter((e) => e.type === 'summarised')).toHaveLength(1);
  });

  it('a larger window keeps the whole demo chat', () => {
    let s = createContextState('small');
    for (let i = 0; i < FILLERS.length; i++) s = sendMessage(s);
    expect(remembersName(s)).toBe(false);
    s = setWindow(s, 'large');
    expect(contextView(s).dropped).toEqual([]);
    expect(remembersName(s)).toBe(true);
  });
});
