// Each visitor has one outcome: purchased, payment failed, or left.
// Replaying a seed keeps the same shoppers across all fault settings.
// Earlier checkpoints use the same prefix of the final sample.
export const SIZES = [200, 2000, 10000] as const;
export interface Setup {
  size: typeof SIZES[number];
  drop: boolean;
  fault: boolean;
}
export type Decision = 'wait' | 'tracking' | 'payments' | 'release';

export const START: Setup = { size: 200, drop: false, fault: false };
export const TARGET = 10000;
export const ERROR_LIMIT = 1;

function group(size: number, orders: number, errors: number, missing: number) {
  const recorded = size - missing;
  return { orders, errors, missing, recorded, rate: 100 * orders / recorded, errorRate: 100 * errors / size };
}

export function simulate({ size, drop, fault }: Setup) {
  if (!SIZES.includes(size)) throw new RangeError('Choose one of the three sample sizes.');
  let seed = 42;
  const draw = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };

  let ordersA = 0, ordersB = 0, errorsA = 0, errorsB = 0, missing = 0;
  for (let i = 0; i < size; i++) {
    // Generate equally sized groups of independent visitors. Draw all five
    // numbers even if a fault is off, so the underlying sample stays fixed.
    const orderA = draw(), orderB = draw(), errA = draw(), errB = draw(), loss = draw();
    if (errA < .01) errorsA++;
    else if (orderA < .20) ordersA++;
    if (errB < (fault ? .04 : .01)) errorsB++;
    else if (orderB < .24) ordersB++;
    else if (drop && loss < .25) missing++;
  }
  const a = group(size, ordersA, errorsA, 0);
  const b = group(size, ordersB, errorsB, missing);
  const difference = b.rate - a.rate;
  const errorGap = b.errorRate - a.errorRate;
  // Normal approximation to a fixed-sample, independent two-proportion
  // difference. Rates and the margin below are in percentage points.
  const margin = 1.96 * Math.sqrt((a.rate * (100 - a.rate) + b.rate * (100 - b.rate)) / size);
  const interval = missing ? null : { low: difference - margin, high: difference + margin };
  const decision: Decision = !interval ? 'tracking' : errorGap > ERROR_LIMIT ? 'payments'
    : size < TARGET || interval.low <= 0 ? 'wait' : 'release';
  return { a, b, difference, interval, errorGap, decision };
}

export type Report = ReturnType<typeof simulate>;

// An appropriate decision on another configuration should receive positive
// feedback without claiming evidence for a different exercise.
export function taskEvidence(setup: Setup, report: Report, choice: Decision) {
  if (choice !== report.decision) return;
  if (setup.size === START.size && !setup.fault && !setup.drop) return 'pilot';
  if (setup.size !== TARGET || (setup.fault && setup.drop)) return;
  return choice;
}
