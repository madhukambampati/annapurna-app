import { createRng } from '../../engine/random';

export const MAX_GATES = 8;
export const SHOTS = 1_000;
export const MAX_ERROR = 25;
export type Width = 1 | 2;
export type Wire = 0 | 1;
export type GateName = 'H' | 'X' | 'Z' | 'S' | 'CNOT';
/** For CNOT, wire identifies the control. The other wire is the target. */
export interface Gate { name: GateName; wire: Wire }
export function describeGate(g: Gate) {
  return g.name === 'CNOT' ? 'CNOT from q' + g.wire + ' to q' + (1 - g.wire) : g.name + ' on q' + g.wire;
}

export interface Complex { re: number; im: number }
export interface Vector { x: number; y: number; z: number }
export interface Circuit {
  width: Width;
  gates: readonly Gate[];
  amplitudes: Complex[];
  probabilities: number[];
  vectors: Vector[];
  entangled: boolean;
}

const norm2 = ({ re, im }: Complex) => re * re + im * im;
const clean = (v: number) => Math.abs(v) < 1e-12 ? 0 : v;
const combine = (a: Complex, b: Complex, sign: 1 | -1): Complex => ({
  re: (a.re + sign * b.re) * Math.SQRT1_2,
  im: (a.im + sign * b.im) * Math.SQRT1_2,
});

// q0 is the left digit in both the circuit's basis labels and the histogram.
const mask = (width: Width, wire: Wire) => 1 << (width - 1 - wire);
export const basis = (index: number, width: Width) => index.toString(2).padStart(width, '0');

function apply(state: Complex[], width: Width, { name, wire }: Gate) {
  if ((wire !== 0 && wire !== 1) || wire >= width || (name === 'CNOT' && width !== 2)) {
    throw new RangeError('This gate needs a different wire configuration.');
  }
  const target = name === 'CNOT' ? mask(width, wire === 0 ? 1 : 0) : mask(width, wire);
  // Each pair differs only in the target bit. Visit the zero side once.
  for (let i = 0; i < state.length; i++) {
    if (i & target) continue;
    const j = i | target;
    const a = state[i]!;
    const b = state[j]!;
    switch (name) {
      case 'H':
        state[i] = combine(a, b, 1);
        state[j] = combine(a, b, -1);
        break;
      case 'Z':
        state[j] = { re: -b.re, im: -b.im };
        break;
      case 'S':
        state[j] = { re: -b.im, im: b.re };
        break;
      case 'X':
      case 'CNOT':
        if (name === 'X' || (i & mask(width, wire))) {
          state[i] = b;
          state[j] = a;
        }
        break;
      default:
        throw new RangeError('Unknown gate.');
    }
  }
}

/** Reduced single-qubit state. Sum over the *same* value of the other bit. */
function bloch(state: Complex[], bit: number): Vector {
  let x = 0, y = 0, z = 0;
  state.forEach((a, i) => {
    if (i & bit) return;
    const b = state[i | bit]!;
    x += 2 * (a.re * b.re + a.im * b.im);
    y += 2 * (a.re * b.im - a.im * b.re);
    z += norm2(a) - norm2(b);
  });
  return { x: clean(x), y: clean(y), z: clean(z) };
}

export function simulate(width: Width, gates: readonly Gate[]): Circuit {
  if (width !== 1 && width !== 2) throw new RangeError('Choose one or two qubits.');
  if (gates.length > MAX_GATES) throw new RangeError('Circuit is full.');
  const state = Array.from({ length: 1 << width }, (_, i) => ({ re: i === 0 ? 1 : 0, im: 0 }));
  for (const gate of gates) apply(state, width, gate);
  const amplitudes = state.map(({ re, im }) => ({ re: clean(re), im: clean(im) }));
  const probabilities = amplitudes.map(a => Number(norm2(a).toFixed(12)));
  const vectors = [bloch(amplitudes, mask(width, 0))];
  if (width === 2) vectors.push(bloch(amplitudes, mask(width, 1)));
  // The joint state is pure here. A mixed local state therefore certifies entanglement.
  const { x, y, z } = vectors[0]!;
  const entangled = width === 2 && Math.hypot(x, y, z) < 1 - 1e-10;
  return { width, gates, amplitudes, probabilities, vectors, entangled };
}

export interface Observation {
  counts: number[];
  error: number;
  seed: number;
  mismatches: number;
}

/** One shot prepares the state afresh and reads all bits in the computational basis.
 * Two separate streams keep the underlying draws fixed as readout error changes. */
export function measure(circuit: Circuit, error: number, seed: number): Observation {
  if (!Number.isFinite(error) || error < 0 || error > MAX_ERROR) throw new RangeError('Invalid readout error.');
  if (!Number.isSafeInteger(seed)) throw new RangeError('Invalid sample seed.');
  const draw = createRng(seed);
  const flip = createRng(seed ^ 0x51ed270b);
  const counts = circuit.probabilities.map(() => 0);
  for (let shot = 0; shot < SHOTS; shot++) {
    let index = 0;
    let threshold = draw();
    while (index < counts.length - 1 && threshold >= circuit.probabilities[index]!) {
      threshold -= circuit.probabilities[index]!;
      index++;
    }
    for (let bit = 0; bit < circuit.width; bit++) {
      if (flip() < error / 100) index ^= 1 << bit;
    }
    counts[index] = counts[index]! + 1;
  }
  return { counts, error, seed, mismatches: circuit.width === 2 ? counts[1]! + counts[2]! : 0 };
}

export function isMatchedPair(circuit: Circuit) {
  return circuit.entangled && circuit.probabilities[0] === 0.5 && circuit.probabilities[3] === 0.5;
}

/** Evaluate only an actual run, never a gate click or a change to the noise control. */
export function taskEvidence(circuit: Circuit, sample: Observation, cleanPairMeasured: boolean) {
  const { gates, probabilities, width } = circuit;
  const { counts, error, mismatches } = sample;
  const sequence = gates.map(g => g.name).join(' ');
  if (width === 1 && error === 0) {
    if (sequence === 'H' && probabilities[0] === 0.5 && counts.every(n => n > 0)) return 'split';
    if (sequence === 'H Z H' && probabilities[1] === 1 && counts[1] === SHOTS) return 'interfere';
  }
  if (isMatchedPair(circuit) && sequence === 'H CNOT') {
    if (error === 0 && mismatches === 0 && counts[0]! > 0 && counts[3]! > 0) return 'entangle';
    if (cleanPairMeasured && error === 10 && mismatches > 0) return 'readout';
  }
  return null;
}

export function formatAmplitude({ re, im }: Complex): string {
  const show = (v: number) => Number(v.toFixed(3)).toString().replace('-', '−');
  if (!im) return show(re);
  if (!re) return show(im) + 'i';
  return `${show(re)} ${im > 0 ? '+' : '−'} ${show(Math.abs(im))}i`;
}
