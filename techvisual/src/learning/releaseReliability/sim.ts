import { checkoutTotal, UNIT_PRICE } from '../browserCheckout';

export const CHECKPOINT_MS = 300;
export const QUOTE_BUDGET_MS = 900;
export const PROFILES = {
  desktop: [160, 210],
  narrow: [240, 480],
  slowCi: [620, 730],
} as const;

export type Profile = keyof typeof PROFILES;
export const PROFILE_IDS = ['desktop', 'narrow', 'slowCi'] as const satisfies readonly Profile[];
export type Candidate = 'fixed' | 'seeded';
export type Assertion = 'checkpoint' | 'ready';
export type Result = 'pass' | 'pending' | 'timeout' | 'incorrect';

interface PlanningOptions {
  assertion: Assertion;
  profiles: readonly Profile[];
  quantityCoverage: boolean;
  overloaded: boolean;
}

export function checkQuote(candidate: Candidate, assertion: Assertion, readyMs: number, quantity: number) {
  const limit = assertion === 'checkpoint' ? CHECKPOINT_MS : QUOTE_BUDGET_MS;
  const expected = UNIT_PRICE * quantity;
  const observed = readyMs > limit ? null : checkoutTotal(quantity, candidate);
  const outcome: Result = observed === null ? (assertion === 'ready' ? 'timeout' : 'pending')
    : observed === expected ? 'pass' : 'incorrect';
  return { readyMs, expected, observed, outcome };
}

function runRows(options: PlanningOptions, candidate: Candidate) {
  const quantities = options.quantityCoverage ? [1, 2] : [1];
  return options.profiles.flatMap((profile) => PROFILES[profile].flatMap((sample, index) =>
    quantities.map((quantity) => ({
      profile,
      attempt: index + 1,
      quantity,
      ...checkQuote(candidate, options.assertion, options.overloaded && profile === 'slowCi' ? sample + 400 : sample, quantity),
    })),
  ));
}

export const DIAGNOSES = ['pricing', 'timing', 'outage'] as const;
export type Diagnosis = (typeof DIAGNOSES)[number];

export function runIncident(candidate: Candidate, assertion: Assertion) {
  return runRows({ assertion, profiles: PROFILE_IDS, quantityCoverage: true, overloaded: false }, candidate)
    .filter((row) => row.quantity === 2);
}

export function evaluatePlan(options: PlanningOptions) {
  const knownGood = runRows(options, 'fixed');
  const candidate = runRows(options, 'seeded');
  const covered = PROFILE_IDS.every((profile) => options.profiles.includes(profile)) && options.quantityCoverage;
  const healthy = knownGood.length > 0 && knownGood.every((row) => row.outcome === 'pass');
  const detectsRegression = candidate.some((row) => row.outcome === 'incorrect');
  return { knownGood, candidate, covered, healthy, detectsRegression, canPromoteFixed: covered && healthy && detectsRegression };
}
