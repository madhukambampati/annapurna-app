import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { resolveFrame } from '../frame';
import { sceneForLayout } from '../layout';
import type { DiagramConfig } from '../types';
import { useI18n } from '../../i18n/useI18n';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { COMPACT_QUERY, useMediaQuery } from '../../lib/useMediaQuery';
import { DiagramCanvas } from './DiagramCanvas';
import { stepFacts } from '../explain';
import { TimelineControls } from './TimelineControls';
import { readingTimeMs, useTimeline } from './useTimeline';
import { ReadAloudToggle } from './ReadAloud';
import { useSpeakStep, useStepReadAloud } from './useReadAloud';
import { ViewControls } from './ViewControls';
import { ZOOM_LEVELS } from './viewZoom';

export interface AnimatedDiagramProps {
  config: DiagramConfig;
  /** Lesson strings for the active language. */
  strings: Record<string, string>;
  title: string;
  onFinished?: () => void;
}

/**
 * The complete step-by-step diagram: SVG, playback controls and a live text
 * description of the current step (the accessible alternative to the animation).
 */
export function AnimatedDiagram({ config, strings, title, onFinished }: AnimatedDiagramProps) {
  const { t } = useI18n();
  const reducedMotion = useReducedMotion();
  const compact = useMediaQuery(COMPACT_QUERY);
  const scene = useMemo(() => sceneForLayout(config.scene, compact), [config.scene, compact]);
  const [speed, setSpeed] = useState(1);
  const [zoom, setZoom] = useState<number>(ZOOM_LEVELS[0]);
  const figureRef = useRef<HTMLElement>(null);
  const text = (key: string) => strings[key] ?? key;
  // Reading time comes from the step's own caption so Play never moves on before it can be read.
  const [index, setIndexForTiming] = useState(0);
  const timingFrame = useMemo(() => resolveFrame(config, index), [config, index]);
  const captionFor = (f: typeof timingFrame) => text(f.step.descriptionKey);
  const readAloud = useStepReadAloud();
  const [state, dispatch] = useTimeline(config.steps.length, readingTimeMs(captionFor(timingFrame), speed), readAloud.holding);
  if (index !== state.index) setIndexForTiming(state.index);
  const frame = useMemo(() => resolveFrame(config, state.index), [config, state.index]);
  const descriptionId = useId();
  const nodeById = useMemo(() => new Map(config.scene.nodes.map((n) => [n.id, n])), [config.scene.nodes]);
  const facts = stepFacts(config, frame, text, {
    state: (id, s) => {
      const key = nodeById.get(id)?.stateLabelKeys?.[s];
      return key ? text(key) : t(`nodeState.${s}`);
    },
    appears: t('step.appears'),
    removed: t('step.removed'),
  });

  const caption = captionFor(frame);
  useSpeakStep(readAloud, state.index, facts.why ? `${caption} ${facts.why}` : caption);

  const atEnd = state.index === state.total - 1;
  useEffect(() => {
    if (atEnd) onFinished?.();
  }, [atEnd, onFinished]);

  return (
    <figure className="animated-diagram" aria-describedby={descriptionId} ref={figureRef}>
      <div className="animated-diagram__now">
        <span className="animated-diagram__now-step" aria-hidden="true">{state.index + 1}/{state.total}</span>
        <p id={descriptionId} aria-live="polite" aria-atomic="true" data-testid="step-description">{caption}</p>
      </div>
      <div className={`animated-diagram__canvas${zoom > 1 ? ' animated-diagram__canvas--zoomed' : ''}`} data-testid="diagram-viewport" data-zoom={zoom}>
        <div className="animated-diagram__zoom" style={zoom > 1 ? { width: `${zoom * 100}%` } : undefined}>
        <DiagramCanvas
          scene={scene}
          frame={frame}
          text={text}
          stateLabel={(s) => t(`nodeState.${s}`)}
          title={t('diagram.label', { title })}
          reducedMotion={reducedMotion}
        />
        </div>
      </div>
      <TimelineControls
        state={state}
        dispatch={dispatch}
        labels={{
          group: t('controls.label'),
          play: t('controls.play'),
          pause: t('controls.pause'),
          next: t('controls.next'),
          prev: t('controls.prev'),
          restart: t('controls.restart'),
          progress: t('controls.stepOf', { current: state.index + 1, total: state.total }),
        }}
      />
      <ViewControls
        speed={speed}
        onSpeed={setSpeed}
        zoom={zoom}
        onZoom={setZoom}
        target={figureRef}
        labels={{
          group: t('controls.view'),
          speed: t('controls.speed'),
          zoomIn: t('controls.zoomIn'),
          zoomOut: t('controls.zoomOut'),
          zoomReset: t('controls.zoomReset'),
          zoomLevel: t('controls.zoomLevel', { level: Math.round(zoom * 100) }),
          fullscreen: t('controls.fullscreen'),
          exitFullscreen: t('controls.exitFullscreen'),
          panHint: t('controls.panHint'),
        }}
      >
        <ReadAloudToggle control={readAloud} label={t('controls.readAloud')} hint={t('controls.readAloudHint')} />
      </ViewControls>
      <figcaption className="animated-diagram__caption">
        <span className="visually-hidden">{t('diagram.stepsHeading')}</span>
        <dl className="step-facts" data-testid="step-facts">
          {facts.actors.length > 0 && (
            <div className="step-facts__row">
              <dt>{t('step.who')}</dt>
              <dd>{facts.actors.join(', ')}</dd>
            </div>
          )}
          <div className="step-facts__row">
            <dt>{t('step.moving')}</dt>
            <dd data-testid="step-moving">
              {facts.moving.length ? (
                <ul>{facts.moving.map((m, i) => <li key={i}>{m}</li>)}</ul>
              ) : (
                t('step.nothingMoves')
              )}
            </dd>
          </div>
          {facts.changes.length > 0 && (
            <div className="step-facts__row step-facts__row--change">
              <dt>{t('step.changes')}</dt>
              <dd data-testid="step-changes">{facts.changes.join('; ')}</dd>
            </div>
          )}
          {facts.why && (
            <div className="step-facts__row">
              <dt>{t('step.why')}</dt>
              <dd data-testid="step-why">{facts.why}</dd>
            </div>
          )}
          <div className="step-facts__row step-facts__row--next">
            <dt>{t('step.next')}</dt>
            <dd data-testid="step-next">{facts.next ?? t('step.lastStep')}</dd>
          </div>
        </dl>
      </figcaption>
    </figure>
  );
}
