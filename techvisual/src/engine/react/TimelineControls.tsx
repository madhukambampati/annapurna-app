import { RangeEndpoints } from '../../components/RangeEndpoints';
import { isAtEnd, isAtStart, type TimelineAction, type TimelineState } from '../timeline';

export interface TimelineControlLabels {
  group: string;
  play: string;
  pause: string;
  next: string;
  prev: string;
  restart: string;
  progress: string;
  seek: string;
}

export function TimelineControls({
  state, dispatch, labels,
}: {
  state: TimelineState;
  dispatch: (a: TimelineAction) => void;
  labels: TimelineControlLabels;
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
        onKeyDown={event => {
          if (event.repeat && event.key === 'Enter') event.preventDefault();
        }}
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
      {state.total > 1 && (
        <div className="timeline-seek">
          <div aria-hidden="true" className="timeline-seek__ticks">
            {Array.from({ length: state.total }, (_, i) => (
              <span key={i} className={i <= state.index ? 'is-filled' : ''}/>
            ))}
          </div>
          <input type="range" aria-label={labels.seek} aria-valuetext={labels.progress}
            min="1" max={state.total} step="1" value={state.index + 1} data-testid="ctrl-seek"
            onChange={e => dispatch({ type: 'goto', index: e.currentTarget.valueAsNumber - 1 })}/>
          <RangeEndpoints min={1} max={state.total} />
        </div>
      )}
      <span className="timeline-controls__progress" data-testid="step-progress">{labels.progress}</span>
    </div>
  );
}
