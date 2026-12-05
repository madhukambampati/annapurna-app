import { isAtEnd, isAtStart, type TimelineAction, type TimelineState } from '../timeline';

export interface TimelineControlLabels {
  group: string;
  play: string;
  pause: string;
  next: string;
  prev: string;
  restart: string;
  progress: string;
  narrationOn: string;
  narrationOff: string;
}

export interface NarrationControl {
  on: boolean;
  speaking: boolean;
  toggle: () => void;
}

export function TimelineControls({
  state, dispatch, labels, narration,
}: {
  state: TimelineState;
  dispatch: (a: TimelineAction) => void;
  labels: TimelineControlLabels;
  /** Omitted when this browser has no voice for the page language. */
  narration?: NarrationControl;
}) {
  return (
    <div className="timeline-controls" role="group" aria-label={labels.group}>
      <button type="button" className="icon-btn" onClick={() => dispatch({ type: 'restart' })} aria-label={labels.restart} title={labels.restart} data-testid="ctrl-restart">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" /></svg>
      </button>
      <button type="button" className="icon-btn" onClick={() => dispatch({ type: 'prev' })} disabled={isAtStart(state)} aria-label={labels.prev} title={labels.prev} data-testid="ctrl-prev">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
      </button>
      <button
        type="button"
        className="icon-btn icon-btn--primary"
        onClick={() => dispatch({ type: 'toggle' })}
        aria-label={state.playing ? labels.pause : labels.play}
        title={state.playing ? labels.pause : labels.play}
        data-testid="ctrl-play"
        data-playing={state.playing}
      >
        {state.playing ? (
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5l12 7-12 7z" /></svg>
        )}
      </button>
      <button type="button" className="icon-btn" onClick={() => dispatch({ type: 'next' })} disabled={isAtEnd(state)} aria-label={labels.next} title={labels.next} data-testid="ctrl-next">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
      </button>
      {narration && (
        <button
          type="button"
          className={`icon-btn narration-btn${narration.on ? ' narration-btn--on' : ''}`}
          onClick={narration.toggle}
          aria-pressed={narration.on}
          aria-label={narration.on ? labels.narrationOff : labels.narrationOn}
          title={narration.on ? labels.narrationOff : labels.narrationOn}
          data-testid="ctrl-narration"
          data-speaking={narration.speaking}
        >
          {narration.on ? (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16 9l5 6M21 9l-5 6" /></svg>
          )}
        </button>
      )}
      <span className="timeline-controls__progress" data-testid="step-progress">{labels.progress}</span>
    </div>
  );
}
