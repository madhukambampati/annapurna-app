import { useState } from 'react';
import { clearLab } from '../../platform/progress/model';
import { useProgressUpdate } from '../../platform/progress/store';

/**
 * Reset buttons for a lab. "Reset" restarts the simulation and keeps the tasks
 * already done; "Start the lab over" also clears them, after a confirmation,
 * so a learner can practise the whole lab again (QA TV-028).
 */
export function LabResetControls({ labId, label, onReset, hasProgress }: { labId: string; label: string; onReset: () => void; hasProgress: boolean }) {
  const update = useProgressUpdate();
  const [confirming, setConfirming] = useState(false);
  return (
    <>
      <button type="button" className="btn btn--small btn--quiet" onClick={onReset} data-testid="sim-reset">
        {label}
      </button>
      {hasProgress && !confirming && (
        <button type="button" className="btn btn--small btn--quiet" onClick={() => setConfirming(true)} data-testid="lab-start-over">
          Start the lab over
        </button>
      )}
      {confirming && (
        <span className="lab__confirm" role="group" aria-label="Start the lab over?">
          <span className="small">Clear your finished tasks for this lab too?</span>{' '}
          <button
            type="button"
            className="btn btn--small"
            onClick={() => {
              onReset();
              update((p) => clearLab(p, labId));
              setConfirming(false);
            }}
            data-testid="lab-start-over-confirm"
          >
            Yes, clear them
          </button>{' '}
          <button type="button" className="btn btn--small btn--quiet" onClick={() => setConfirming(false)}>
            Cancel
          </button>
        </span>
      )}
      <p className="muted small lab__reset-note" data-testid="lab-reset-note">
        {label} restarts the simulation. Tasks you have finished stay done; use Start the lab over to clear them as well.
      </p>
    </>
  );
}
