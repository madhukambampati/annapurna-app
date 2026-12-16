import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { clearLab } from '../../platform/progress/model';
import { useProgress, useProgressUpdate } from '../../platform/progress/store';

// Keep the current run separate from the learner's saved task credit.
const ResetContext = createContext<((clear: boolean) => void) | null>(null);

export function LabResetScope({ onReset, children }: { onReset: (clear: boolean) => void; children: ReactNode }) {
  const parent = useContext(ResetContext);
  return <ResetContext.Provider value={clear => {
    onReset(clear);
    parent?.(clear);
  }}>{children}</ResetContext.Provider>;
}

/**
 * Reset buttons for a lab. "Reset" restarts the simulation and keeps the tasks
 * already done; "Start the lab over" also clears them, after a confirmation,
 * so a learner can practise the whole lab again (QA TV-028).
 */
export function LabResetControls({ labId, label, onReset, hasProgress }: { labId: string; label: string; onReset: () => void; hasProgress: boolean }) {
  const update = useProgressUpdate();
  const hasPractice = !!useProgress().labs[labId]?.practice?.length;
  const [confirming, setConfirming] = useState(false);
  const [notice, setNotice] = useState<{ text: string }>();
  const reportReset = useContext(ResetContext);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(undefined), 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function reset(clear: boolean) {
    onReset();
    if (clear) update(p => clearLab(p, labId));
    reportReset?.(clear);
    setConfirming(false);
    const message = clear ? 'Task progress cleared.' : hasProgress ? 'Your completed tasks still count.' : '';
    setNotice({ text: ['Simulation reset.', message].filter(Boolean).join(' ') });
  }

  return (
    <>
      <button type="button" className="btn btn--small btn--quiet" onClick={() => reset(false)} data-testid="sim-reset">
        {label}
      </button>
      {(hasProgress || hasPractice) && !confirming && (
        <button type="button" className="btn btn--small btn--quiet" onClick={() => setConfirming(true)} data-testid="lab-start-over">
          Start the lab over
        </button>
      )}
      {confirming && (
        <span className="lab__confirm" role="group" aria-label="Start the lab over?">
          <span className="small">Clear your finished tasks{hasPractice && ' and command practice results'} for this lab too?</span>{' '}
          <button
            type="button"
            className="btn btn--small"
            onClick={() => reset(true)}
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
        <span role="status" aria-atomic="true" data-testid="lab-reset-feedback">
          {notice && <strong className="ok-text">{notice.text} </strong>}
        </span>
        {label} restores the starting conditions. Finished tasks stay done. Choose Start the lab over to clear them too.
      </p>
    </>
  );
}
