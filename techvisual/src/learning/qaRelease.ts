import { EXPECTED_TOTAL, NO_FAULTS, ORDER_ITEMS, runSuite } from '../lessons/api-testing/sim';

export const diagnosisOptions = ['totalBug', 'dbDown', 'tokenExpired'] as const;
export type Diagnosis = (typeof diagnosisOptions)[number];
export type Repair = 'fix' | 'retry' | 'skipCheck';

export interface ReleaseState {
  diagnosis: Diagnosis | null;
  repair: Repair | null;
  verified: boolean;
}

export const initialRelease: ReleaseState = { diagnosis: null, repair: null, verified: false };

export function evaluateRelease(state: ReleaseState) {
  const suite = runSuite({ ...NO_FAULTS, totalBug: state.repair !== 'fix' });
  const tests = state.repair === 'skipCheck' ? suite.results.filter((item) => item.id !== 'total') : suite.results;
  return {
    tests,
    canRelease: state.diagnosis === 'totalBug' && state.verified && suite.deployAllowed,
  };
}

export const checkoutFixture = ORDER_ITEMS.map(({ price, qty }) => `${qty} × ${price}`).join(' + ');
export { EXPECTED_TOTAL };
