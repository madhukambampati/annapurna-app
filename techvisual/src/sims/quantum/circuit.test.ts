import { describe, expect, it } from 'vitest';
import { quantumLab } from '../../data/quantumLab';
import { basis, formatAmplitude, MAX_GATES, measure, SHOTS, simulate, taskEvidence, type Gate, type GateName, type Wire } from './circuit';

const gate = (name: GateName, wire: Wire = 0): Gate => ({ name, wire });
const h = gate('H'), x = gate('X'), z = gate('Z'), s = gate('S'), cx = gate('CNOT');
const pair = simulate(2, [h, cx]);

describe('quantum circuit simulation', () => {
  it('starts at zero and consistently labels q0 on the left', () => {
    expect(simulate(1, []).probabilities).toEqual([1, 0]);
    expect(simulate(2, []).probabilities).toEqual([1, 0, 0, 0]);
    expect(simulate(2, [x]).probabilities).toEqual([0, 0, 1, 0]);
    expect(basis(2, 2)).toBe('10');
    expect(simulate(2, [gate('X', 1)]).probabilities).toEqual([0, 1, 0, 0]);
  });

  it('combines amplitudes rather than adding probabilities', () => {
    const plus = simulate(1, [h]), minus = simulate(1, [h, z]);
    expect(plus.probabilities).toEqual([0.5, 0.5]);
    expect(minus.probabilities).toEqual(plus.probabilities);
    expect(minus.amplitudes[1]!.re).toBeCloseTo(-Math.SQRT1_2);
    expect(minus.vectors[0]!.x).toBeCloseTo(-1);
    expect(simulate(1, [h, h]).probabilities).toEqual([1, 0]);
    expect(simulate(1, [h, z, h]).probabilities).toEqual([0, 1]);
  });

  it('accounts for imaginary phase and the y component of a Bloch vector', () => {
    const rotated = simulate(1, [h, s]);
    expect(rotated.vectors[0]!.y).toBeCloseTo(1);
    expect(formatAmplitude(rotated.amplitudes[1]!)).toBe('0.707i');
    expect(simulate(1, [h, s, s, h]).probabilities).toEqual([0, 1]);
    expect(simulate(1, [h, s, s, s, s, h]).probabilities).toEqual([1, 0]);
  });

  it('uses the selected control, detects entanglement and recovers after a second controlled flip', () => {
    expect(simulate(2, [cx]).entangled).toBe(false);
    expect(simulate(2, [h, gate('CNOT', 1)]).probabilities).toEqual([0.5, 0, 0.5, 0]);
    expect(pair.probabilities).toEqual([0.5, 0, 0, 0.5]);
    expect(pair.entangled).toBe(true);
    expect(pair.vectors).toEqual([{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }]);
    expect(simulate(2, [gate('H', 1), gate('CNOT', 1)]).probabilities).toEqual(pair.probabilities);
    expect(simulate(2, [h, cx, cx]).entangled).toBe(false);
    expect(simulate(2, [h, cx, x]).probabilities).toEqual([0, 0.5, 0.5, 0]);
    expect(simulate(2, [h, gate('H', 1)]).entangled).toBe(false);
  });

  it('preserves the total probability for complex states on both wires', () => {
    const sequence = [h, s, gate('H', 1), cx, z, gate('S', 1), h, gate('CNOT', 1)];
    for (let i = 0; i <= sequence.length; i++) {
      const state = simulate(2, sequence.slice(0, i));
      expect(state.probabilities.reduce((a, b) => a + b, 0)).toBeCloseTo(1);
      for (const v of state.vectors) expect(Math.hypot(v.x, v.y, v.z)).toBeLessThanOrEqual(1 + 1e-12);
    }
  });

  it('reproduces samples for a seed and flips each digit independently at readout', () => {
    const clean = measure(pair, 0, 42);
    expect(clean.counts[0]! + clean.counts[3]!).toBe(SHOTS);
    expect(clean.mismatches).toBe(0);
    expect(measure(pair, 0, 42)).toEqual(clean);
    expect(measure(pair, 0, 43).counts).not.toEqual(clean.counts);
    const noisy = measure(pair, 10, 42);
    expect(noisy.counts.reduce((a, b) => a + b, 0)).toBe(SHOTS);
    expect(noisy.mismatches / SHOTS).toBeCloseTo(2 * 0.1 * 0.9, 1);
    expect(pair.probabilities).toEqual([0.5, 0, 0, 0.5]);
    expect(measure(simulate(1, [x]), 0, 42).counts).toEqual([0, SHOTS]);
  });

  it('awards the four tasks for measured evidence and requires the clean comparison before noise', () => {
    const one = simulate(1, [h]), interfere = simulate(1, [h, z, h]);
    const matches = [one, interfere, pair, pair].map((c, i) => taskEvidence(c, measure(c, i === 3 ? 10 : 0, 42), i === 3));
    expect(matches).toEqual(quantumLab.tasks.map(t => t.id));
    expect(taskEvidence(pair, measure(pair, 10, 42), false)).toBeNull();
    const flipped = simulate(1, [x]);
    expect(taskEvidence(flipped, measure(flipped, 0, 42), false)).toBeNull();
    expect(taskEvidence(pair, measure(pair, 5, 42), true)).toBeNull();
  });

  it('rejects impossible circuits, oversized circuits and invalid measurement settings', () => {
    expect(() => simulate(1, [cx])).toThrow();
    expect(() => simulate(1, [gate('X', 1)])).toThrow();
    expect(() => simulate(2, Array.from({ length: MAX_GATES + 1 }, () => h))).toThrow();
    for (const error of [-1, 26, NaN]) expect(() => measure(pair, error, 1)).toThrow();
    expect(() => measure(pair, 0, Infinity)).toThrow();
  });
});
