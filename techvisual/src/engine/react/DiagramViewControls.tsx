import type { RefObject } from 'react';
import { useEffect, useState } from 'react';
import { useI18n } from '../../i18n/useI18n';

import { FIT_VIEW, type DiagramView } from '../geometry';
const PAN_STEP = 0.25;
const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function DiagramViewControls({ view, setView, speed, setSpeed, figure }: {
  view: DiagramView;
  setView: (view: DiagramView) => void;
  speed: number;
  setSpeed: (speed: number) => void;
  figure: RefObject<HTMLElement | null>;
}) {
  const { t } = useI18n();
  const [full, setFull] = useState(false);
  const [fullError, setFullError] = useState(false);

  useEffect(() => {
    const synchronize = () => setFull(document.fullscreenElement === figure.current);
    document.addEventListener('fullscreenchange', synchronize);
    return () => document.removeEventListener('fullscreenchange', synchronize);
  }, [figure]);

  async function toggleFullscreen() {
    setFullError(false);
    try {
      if (full) await document.exitFullscreen();
      else await figure.current?.requestFullscreen();
    } catch {
      setFullError(true);
    }
  }

  const directions = [
    { id: 'left', axis: 'x', delta: -PAN_STEP, label: '←' },
    { id: 'right', axis: 'x', delta: PAN_STEP, label: '→' },
    { id: 'up', axis: 'y', delta: -PAN_STEP, label: '↑' },
    { id: 'down', axis: 'y', delta: PAN_STEP, label: '↓' },
  ] as const;

  return <details className="diagram-view-controls">
    <summary>{t('view.title')}</summary>
    <div className="platform-nav">
      <label>{t('view.speed')} <select value={speed} onChange={(event) => setSpeed(Number(event.target.value))}>
        <option value={0.5}>0.5×</option><option value={1}>1×</option><option value={2}>2×</option>
      </select></label>
      <label>{t('view.zoom')} <select value={view.zoom} onChange={(event) => {
        const zoom = Number(event.target.value);
        setView(zoom === 1 ? FIT_VIEW : { ...view, zoom });
      }}>
        <option value={1}>{t('view.fit')}</option><option value={1.5}>150%</option><option value={2}>200%</option>
      </select></label>
    </div>
    <div className="platform-nav" role="group" aria-label={t('view.pan')}>
      {directions.map(({ id, axis, delta, label }) => <button
        key={id}
        type="button"
        className="icon-btn"
        aria-label={t(`view.${id}`)}
        disabled={view.zoom === 1 || clamp(view[axis] + delta) === view[axis]}
        onClick={() => setView({ ...view, [axis]: clamp(view[axis] + delta) })}
      >{label}</button>)}
      {document.fullscreenEnabled && <button className="platform-button" type="button" onClick={() => { void toggleFullscreen(); }}>
        {t(full ? 'view.exit' : 'view.full')}
      </button>}
    </div>
    {fullError && <p role="status">{t('view.unavailable')}</p>}
  </details>;
}
