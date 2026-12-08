export const TRAFFIC_STAGES = [0, 5, 25, 100] as const;
export const WINDOW_REQUESTS = 10_000;
export const MAX_ERRORS_PERCENT = 1;

export type Candidate = 'healthy' | 'regressed';
export type TrafficWeight = (typeof TRAFFIC_STAGES)[number];

export function observeWindow(candidate: Candidate, weight: TrafficWeight) {
  const canaryRequests = WINDOW_REQUESTS * weight / 100;
  const stableRequests = WINDOW_REQUESTS - canaryRequests;
  // Fixed fixture counts at 0.2% and 5%. Every stage's sample size divides evenly.
  const stableErrors = stableRequests / 500;
  const canaryErrors = canaryRequests / (candidate === 'healthy' ? 500 : 20);
  const aggregateRate = (stableErrors + canaryErrors) / WINDOW_REQUESTS * 100;
  const canaryRate = canaryRequests === 0 ? null : canaryErrors / canaryRequests * 100;
  return {
    weight, stableRequests, stableErrors, canaryRequests, canaryErrors, aggregateRate, canaryRate,
    passes: canaryRate !== null && canaryRate <= MAX_ERRORS_PERCENT,
  };
}

type Window = ReturnType<typeof observeWindow>;

export interface RolloutState {
  candidate: Candidate;
  weight: TrafficWeight;
  observation: Window | null;
  history: readonly Window[];
}

export const initialRollout = (candidate: Candidate): RolloutState => ({
  candidate, weight: 0, observation: null, history: [],
});

export function openWindow(state: RolloutState): RolloutState {
  if (state.weight === 0 || state.observation) return state;
  const observation = observeWindow(state.candidate, state.weight);
  return { ...state, observation, history: [...state.history, observation].slice(-6) };
}

export function canAdvance(state: RolloutState) {
  return state.weight < 100 && (state.weight === 0 || state.observation?.passes === true);
}

export function advanceRollout(state: RolloutState): RolloutState {
  if (!canAdvance(state)) return state;
  const index = TRAFFIC_STAGES.indexOf(state.weight);
  const weight = TRAFFIC_STAGES[index + 1]!;
  return { ...state, weight, observation: null };
}

export function rollbackRollout(state: RolloutState): RolloutState {
  return { ...state, weight: 0, observation: null };
}
