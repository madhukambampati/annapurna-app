import { arrayOf, choice, nullable, shape, useSimState, where } from '../../lesson-kit/simDraft';
import { useState } from 'react';
import { markChecklistItem } from '../../platform/progress/model';
import { useProgress, useProgressUpdate } from '../../platform/progress/store';
import {
  advanceRollout, canAdvance, CANDIDATE_VERSION, freshObservation, initialRollout, isPromoted, MAX_ERRORS_PERCENT,
  observeWindow, openWindow, rollbackRollout, STABLE_VERSION, TRAFFIC_STAGES, WINDOW_REQUESTS, type Candidate, type RolloutState,
} from './rollout';

export const ROLLOUT_LIST_ID = 'lesson-canary-releases-rollout';
const pct = (n: number) => n.toFixed(2);

// Accept only observations that this fixed demonstration can produce.
const windows = (['healthy', 'regressed'] as const).flatMap((c) =>
  TRAFFIC_STAGES.filter((w) => w > 0).map((w) => JSON.stringify(observeWindow(c, w))));
const validWindow = (v: unknown): v is ReturnType<typeof observeWindow> => windows.includes(JSON.stringify(v));
const validRollout = where(shape<RolloutState>({
  candidate: choice('healthy', 'regressed'), weight: choice(...TRAFFIC_STAGES),
  observation: nullable(validWindow), history: arrayOf(validWindow, 6),
}), (s) => (s.candidate === 'healthy' || s.weight <= 5)
  && (!s.observation || freshObservation(s) !== null)
  && s.history.every((w) => w.version === CANDIDATE_VERSION[s.candidate]));

/**
 * Guided rollout: shift traffic in stages, collect a fresh version-labelled
 * observation at each stage, and promote or roll back on that evidence.
 * Goals: roll back the regressed candidate after a failing observation, and
 * promote the healthy one to 100% with a passing final observation.
 */
export function GuidedRollout() {
  const progress = useProgress();
  const update = useProgressUpdate();
  const done = progress.checklists[ROLLOUT_LIST_ID] ?? [];
  const [state, setState] = useSimState<RolloutState>('state', () => initialRollout('regressed'), validRollout);
  const [notice, setNotice] = useState<string | null>(null);
  const obs = freshObservation(state);
  const version = CANDIDATE_VERSION[state.candidate];
  const record = (id: 'hold' | 'promote') => update((p) => markChecklistItem(p, ROLLOUT_LIST_ID, id, new Date()));

  return (
    <div className="panel" data-testid="guided-rollout">
      <h3>Guided rollout: promote or roll back</h3>
      <p>
        Stable version <code>{STABLE_VERSION}</code> serves all traffic. Each observation window has {WINDOW_REQUESTS.toLocaleString('en')} requests split by traffic weight.
        A stage passes only when a <strong>fresh</strong> observation of the candidate&apos;s own errors, labelled with its version, is at or below {MAX_ERRORS_PERCENT}%.
        Advancing or rolling back discards the observation, so every stage needs new evidence.
      </p>
      <p className="small muted">Simulation with fixed synthetic counts. No real traffic changes.</p>
      <div className="field">
        <label htmlFor="rollout-candidate">Release candidate</label>
        <select
          id="rollout-candidate"
          value={state.candidate}
          disabled={state.weight > 0}
          onChange={(e) => {
            setState(initialRollout(e.target.value === 'healthy' ? 'healthy' : ('regressed' satisfies Candidate)));
            setNotice(null);
          }}
        >
          <option value="regressed">Candidate {CANDIDATE_VERSION.regressed}</option>
          <option value="healthy">Candidate {CANDIDATE_VERSION.healthy}</option>
        </select>
      </div>
      <p data-testid="rollout-traffic">
        Stable {STABLE_VERSION} receives {100 - state.weight}% · candidate {version} receives {state.weight}%
      </p>
      <meter aria-label="Percent of requests routed to the candidate" min={0} max={100} value={state.weight} />
      <p className="code-buttons">
        <button type="button" className="btn btn--primary" disabled={!canAdvance(state)} onClick={() => { setState(advanceRollout(state)); setNotice(null); }}>
          {state.weight === 0 ? 'Route 5% to candidate' : 'Advance to next stage'}
        </button>{' '}
        <button
          type="button"
          className="btn"
          disabled={state.weight === 0 || !!obs}
          onClick={() => {
            const next = openWindow(state);
            setState(next);
            if (isPromoted(next)) {
              record('promote');
              setNotice(`Promoted: ${version} passed a fresh observation at 100% traffic.`);
            }
          }}
        >
          Collect observation window
        </button>{' '}
        <button
          type="button"
          className="btn btn--danger"
          disabled={state.weight === 0}
          onClick={() => {
            if (obs && !obs.passes) record('hold');
            setState(rollbackRollout(state));
            setNotice(`Rolled back: all traffic returned to ${STABLE_VERSION}.`);
          }}
        >
          Roll back to stable
        </button>
      </p>
      <div aria-live="polite" data-testid="rollout-status">
        {state.weight > 0 && !obs && <p>Collect a fresh observation of {version} at {state.weight}% before advancing.</p>}
        {obs && (
          <p>
            <code>{`errors{version="${obs.version}"}`}</code>: {obs.canaryErrors} of {obs.canaryRequests} requests ({pct(obs.canaryRate ?? 0)}%) · overall {pct(obs.aggregateRate)}% ·{' '}
            <strong>{obs.passes ? 'stage gate passed' : 'promotion blocked'}</strong>
          </p>
        )}
        {notice && <p>{notice}</p>}
      </div>
      <ul data-testid="rollout-goals">
        <li>{done.includes('hold') ? '✓ ' : ''}Observe the {CANDIDATE_VERSION.regressed} regression and roll it back</li>
        <li>{done.includes('promote') ? '✓ ' : ''}Promote {CANDIDATE_VERSION.healthy} through every stage to 100%</li>
      </ul>
      {state.history.length > 0 && (
        <details>
          <summary>Observation history</summary>
          <ul>
            {state.history.map((w, i) => (
              <li key={i}>
                {w.version} at {w.weight}%: {w.canaryErrors} errors out of {w.canaryRequests} · stable {w.stableErrors} out of {w.stableRequests}
              </li>
            ))}
          </ul>
        </details>
      )}
      <p className="small">
        Notice that at 5% the overall error rate looks healthy while the candidate&apos;s own rate is 5%: only a metric labelled by version shows the regression.
        Real progressive delivery also checks latency and saturation, needs enough samples, and plans rollback for data and schema changes.
      </p>
    </div>
  );
}
