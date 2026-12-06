import { useEffect, useState, type RefObject } from 'react';

export const SPEEDS = [0.5, 1, 1.5, 2] as const;
export const ZOOM_LEVELS = [1, 1.5, 2, 3] as const;

export interface ViewControlLabels {
  group: string;
  speed: string;
  zoomIn: string;
  zoomOut: string;
  zoomReset: string;
  zoomLevel: string;
  fullscreen: string;
  exitFullscreen: string;
  panHint: string;
}

/** Next zoom level up or down from the current one (clamped to the list). */
export function stepZoom(current: number, dir: 1 | -1): number {
  const i = ZOOM_LEVELS.findIndex((z) => z === current);
  const next = Math.min(ZOOM_LEVELS.length - 1, Math.max(0, (i < 0 ? 0 : i) + dir));
  return ZOOM_LEVELS[next]!;
}

/**
 * Playback speed, zoom (the zoomed diagram scrolls, which is how you pan) and
 * full screen for an animated diagram. Full screen is offered only where the
 * browser supports it.
 */
export function ViewControls({
  speed, onSpeed, zoom, onZoom, target, labels, speedDisabled,
}: {
  speed: number;
  onSpeed: (s: number) => void;
  zoom: number;
  onZoom: (z: number) => void;
  target: RefObject<HTMLElement | null>;
  labels: ViewControlLabels;
  /** While narration is on, steps advance when speech ends, so speed has no effect. */
  speedDisabled?: boolean;
}) {
  const [canFullscreen, setCanFullscreen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    setCanFullscreen(typeof document !== 'undefined' && document.fullscreenEnabled === true && typeof target.current?.requestFullscreen === 'function');
    const onChange = () => setIsFullscreen(document.fullscreenElement !== null && document.fullscreenElement === target.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, [target]);

  const toggleFullscreen = () => {
    if (isFullscreen) void document.exitFullscreen?.();
    else void target.current?.requestFullscreen?.().catch(() => undefined);
  };

  return (
    <div className="view-controls" role="group" aria-label={labels.group}>
      <label className="view-controls__speed">
        <span>{labels.speed}</span>
        <select value={speed} onChange={(e) => onSpeed(Number(e.target.value))} disabled={speedDisabled} data-testid="ctrl-speed">
          {SPEEDS.map((s) => (
            <option key={s} value={s}>
              {s}×
            </option>
          ))}
        </select>
      </label>
      <span className="view-controls__zoom">
        <button type="button" className="icon-btn" onClick={() => onZoom(stepZoom(zoom, -1))} disabled={zoom === ZOOM_LEVELS[0]} aria-label={labels.zoomOut} title={labels.zoomOut} data-testid="ctrl-zoom-out">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6" /><path d="M8 11h6M16 16l4 4" /></svg>
        </button>
        <button type="button" className="btn btn--small btn--quiet" onClick={() => onZoom(ZOOM_LEVELS[0])} title={labels.zoomReset} data-testid="ctrl-zoom-reset">
          <span className="visually-hidden">{labels.zoomReset}: </span>
          {Math.round(zoom * 100)}%
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={() => onZoom(stepZoom(zoom, 1))}
          disabled={zoom === ZOOM_LEVELS[ZOOM_LEVELS.length - 1]}
          aria-label={labels.zoomIn}
          title={labels.zoomIn}
          data-testid="ctrl-zoom-in"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6" /><path d="M8 11h6M11 8v6M16 16l4 4" /></svg>
        </button>
      </span>
      {canFullscreen && (
        <button
          type="button"
          className="icon-btn"
          onClick={toggleFullscreen}
          aria-pressed={isFullscreen}
          aria-label={isFullscreen ? labels.exitFullscreen : labels.fullscreen}
          title={isFullscreen ? labels.exitFullscreen : labels.fullscreen}
          data-testid="ctrl-fullscreen"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {isFullscreen ? <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /> : <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />}
          </svg>
        </button>
      )}
      {zoom > 1 && <span className="muted small view-controls__hint">{labels.panHint}</span>}
    </div>
  );
}
