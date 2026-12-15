import { useEffect, useId, useMemo, useRef, useState, type PointerEvent, type CSSProperties } from 'react';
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
import type { TimelineAction } from '../timeline';
import './diagram.css';

// Ignore an accidental extra activation immediately after a pause.
const RESUME_GUARD_MS = 200;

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
  // Keep labels and icons anchored when a later step adds notes or states.
  const illustration = useMemo(() => !!config.scene.tallNodes &&
    config.scene.nodes.every(n => n.quiet && !n.noteKey && (!n.state || n.state === 'healthy')) &&
    config.steps.every(s => !s.nodeNotes && !s.nodeStates), [config]);
  const [speed, setSpeed] = useState(1);
  const [frozen, setFrozen] = useState(false);
  const [zoom, setZoom] = useState<number>(ZOOM_LEVELS[0]);
  const [dragging, setDragging] = useState(false);
  const figureRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ pointerId: number; x: number; y: number; left: number; top: number } | null>(null);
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
  const panHintId = useId();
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

  // A seek to the last frame alone must not award a diagram completion.
  const visited = useRef(new Set<number>());
  useEffect(() => {
    if (visited.current.has(state.index)) return;
    visited.current.add(state.index);
    if (visited.current.size === state.total) onFinished?.();
  }, [state.index, state.total, onFinished]);

  // Pointer events can arrive before React commits a new button label.
  // Keep the latest intent synchronously. Pause always wins immediately,
  // and the resume guard never schedules a delayed start.
  const playback = useRef({ playing: false, pausedAt: -Infinity });
  useEffect(() => {
    playback.current.playing = state.playing;
  }, [state.playing]);

  const control = (action: TimelineAction) => {
    const intent = playback.current;
    if (action.type === 'toggle') {
      const now = performance.now();
      if (!intent.playing && now - intent.pausedAt < RESUME_GUARD_MS) return;
      action = { type: intent.playing ? 'pause' : 'play' };
      if (action.type === 'pause') intent.pausedAt = now;
    } else {
      // Manual navigation starts a fresh interaction.
      intent.pausedAt = -Infinity;
    }
    intent.playing = action.type === 'play';
    const pause = action.type === 'pause';
    setFrozen(pause);
    if (pause) readAloud.pause();
    else {
      readAloud.start();
      if (frozen) readAloud.resume();
    }
    dispatch(action);
  };

  const startPan = (event: PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1 || event.pointerType === 'touch' || event.button !== 0) return;
    const el = event.currentTarget;
    el.focus({ preventScroll: true });
    el.setPointerCapture(event.pointerId);
    drag.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, left: el.scrollLeft, top: el.scrollTop };
    setDragging(true);
    event.preventDefault();
  };
  const movePan = (event: PointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    if (!start || start.pointerId !== event.pointerId) return;
    event.currentTarget.scrollLeft = start.left + start.x - event.clientX;
    event.currentTarget.scrollTop = start.top + start.y - event.clientY;
  };
  const endPan = (event: PointerEvent<HTMLDivElement>) => {
    if (drag.current?.pointerId !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
  };
  const changeZoom = (value: number) => {
    setZoom(value);
    if (value === 1) viewportRef.current?.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };

  return (
    <figure className="animated-diagram" aria-describedby={descriptionId} ref={figureRef}>
      <div className="animated-diagram__now">
        <span className="animated-diagram__now-step" aria-hidden="true">{state.index + 1}/{state.total}</span>
        <p id={descriptionId} aria-live="polite" aria-atomic="true" data-testid="step-description">{caption}</p>
      </div>
      {/* The focusable region scrolls by keyboard and supports dragging with a mouse or pen. */}
      <div
        ref={viewportRef}
        className={`animated-diagram__canvas${zoom > 1 ? ' animated-diagram__canvas--zoomed' : ''}${dragging ? ' animated-diagram__canvas--dragging' : ''}`}
        data-testid="diagram-viewport"
        data-zoom={zoom}
        data-frozen={frozen}
        style={{ '--d-flight': `${1400/speed}ms` } as CSSProperties}
        role={zoom > 1 ? 'region' : undefined}
        aria-label={zoom > 1 ? t('diagram.label', { title }) : undefined}
        aria-describedby={zoom > 1 ? panHintId : undefined}
        tabIndex={zoom > 1 ? 0 : undefined}
        onPointerDown={startPan}
        onPointerMove={movePan}
        onLostPointerCapture={endPan}
      >
        <div className="animated-diagram__zoom" style={zoom > 1 ? { width: `${zoom * 100}%` } : undefined}>
        <DiagramCanvas
          scene={scene}
          frame={frame}
          text={text}
          stateLabel={(s) => t(`nodeState.${s}`)}
          title={t('diagram.label', { title })}
          reducedMotion={reducedMotion}
          illustration={illustration}
        />
        </div>
      </div>
      <TimelineControls
        state={state}
        dispatch={control}
        labels={{
          group: t('controls.label'),
          seek: t('controls.seek'),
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
        onZoom={changeZoom}
        target={figureRef}
        panHintId={panHintId}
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
