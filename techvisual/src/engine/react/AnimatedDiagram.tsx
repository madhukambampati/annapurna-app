import { useEffect, useLayoutEffect, useId, useMemo, useRef, useState, type PointerEvent, type CSSProperties } from 'react';
import { resolveFrame } from '../frame';
import { readableSize, sceneBounds, sceneForLayout } from '../layout';
import type { DiagramConfig } from '../types';
import { useI18n } from '../../i18n/useI18n';
import { useDraftState } from '../../lib/useLessonDraft';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { COMPACT_QUERY, useMediaQuery } from '../../lib/useMediaQuery';
import { DiagramCanvas } from './DiagramCanvas';
import { stepFacts } from '../explain';
import { TimelineControls } from './TimelineControls';
import { readingTimeMs, useTimeline } from './useTimeline';
import { ReadAloudToggle } from './ReadAloud';
import { useSpeakStep, useStepReadAloud } from './useReadAloud';
import { ViewControls } from './ViewControls';
import { SPEEDS, ZOOM_LEVELS } from './viewZoom';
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
  /** Lesson introductions already display the device voice hint. */
  hasVoiceHint?: boolean;
}

/**
 * The complete step-by-step diagram: SVG, playback controls and a live text
 * description of the current step (the accessible alternative to the animation).
 */
export function AnimatedDiagram({ config, strings, title, onFinished, hasVoiceHint }: AnimatedDiagramProps) {
  const { t } = useI18n();
  const reducedMotion = useReducedMotion();
  // A lesson column can be much narrower than the screen. Recalculate when
  // its container changes, including after opening a disclosure or fullscreen.
  const viewportRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const measure = () => setWidth(viewport.clientWidth);
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);
  const smallScreen = useMediaQuery(COMPACT_QUERY);
  const compact = width ? width < readableSize(sceneBounds(config.scene).width) : smallScreen;
  const scene = useMemo(() => sceneForLayout(config.scene, compact), [config.scene, compact]);
  // Keep labels and icons anchored when a later step adds notes or states.
  const illustration = useMemo(() => !!config.scene.tallNodes &&
    config.scene.nodes.every(n => n.quiet && !n.noteKey && (!n.state || n.state === 'healthy')) &&
    config.steps.every(s => !s.nodeNotes && !s.nodeStates), [config]);
  const [speed, setSpeed] = useDraftState<number>('speed', 1, raw => SPEEDS.find(value => value === raw));
  const total = config.steps.length;
  const isIndex = (value: unknown): value is number =>
    typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < total;
  const [savedIndex, saveIndex] = useDraftState<number>('frame', 0, raw => isIndex(raw) ? raw : undefined);
  // Keep partial visits across sessions. Earned completion lives in progress,
  // and a complete visit list must not prevent replay if that record is missing.
  const [visited, setVisited] = useDraftState<number[]>('visited', [0], raw =>
    Array.isArray(raw) && raw.length < total && raw.every(isIndex) &&
    raw.includes(0) && raw.includes(savedIndex) && new Set(raw).size === raw.length ? raw : undefined);
  // On a return visit show a still packet and readable node notes until the
  // learner presses a timeline control. No playback or speech is resumed.
  const [frozen, setFrozen] = useState<false | 'paused' | 'restored'>(savedIndex ? 'restored' : false);
  const [zoom, setZoom] = useState<number>(ZOOM_LEVELS[0]);
  const minWidth = readableSize(sceneBounds(scene).width);
  const canPan = zoom > 1 || (width > 0 && width < minWidth);
  const [dragging, setDragging] = useState(false);
  const figureRef = useRef<HTMLElement>(null);
  const drag = useRef<{ pointerId: number; x: number; y: number; left: number; top: number } | null>(null);
  const text = (key: string) => strings[key] ?? key;
  // Reading time comes from the step's own caption so Play never moves on before it can be read.
  const readAloud = useStepReadAloud();
  const [state, dispatch] = useTimeline(total,
    i => readingTimeMs(text(config.steps[i]!.descriptionKey), speed), readAloud.holding, savedIndex);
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

  const caption = text(frame.step.descriptionKey);
  useSpeakStep(readAloud, state.index, facts.why ? `${caption} ${facts.why}` : caption);

  // Commit the new frame before paint, even if the learner immediately reloads.
  // Save only a real frame change. Neither restoring nor jumping to the end
  // supplies credit for frames that the learner has not seen.
  useLayoutEffect(() => {
    if (state.index === savedIndex) return;
    saveIndex(state.index);
    if (visited.includes(state.index)) return;
    setVisited([...visited, state.index]);
    if (visited.length + 1 === total) onFinished?.();
  }, [state.index, savedIndex, saveIndex, visited, setVisited, total, onFinished]);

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
    setFrozen(pause ? 'paused' : false);
    if (pause) readAloud.pause();
    else {
      readAloud.start();
      if (frozen === 'paused') readAloud.resume();
    }
    dispatch(action);
  };

  const startPan = (event: PointerEvent<HTMLDivElement>) => {
    if (!canPan || event.pointerType === 'touch' || event.button !== 0) return;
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
        className={`animated-diagram__canvas${canPan ? ' animated-diagram__canvas--zoomed' : ''}${dragging ? ' animated-diagram__canvas--dragging' : ''}`}
        data-testid="diagram-viewport"
        data-zoom={zoom}
        data-frozen={!!frozen}
        data-restored={frozen === 'restored'}
        style={{ '--d-flight': `${1400/speed}ms` } as CSSProperties}
        role={canPan ? 'region' : undefined}
        aria-label={canPan ? t('diagram.label', { title }) : undefined}
        aria-describedby={canPan ? panHintId : undefined}
        tabIndex={canPan ? 0 : undefined}
        onPointerDown={startPan}
        onPointerMove={movePan}
        onLostPointerCapture={endPan}
      >
        <div className="animated-diagram__zoom" style={{ width: `${zoom * 100}%`, minWidth: minWidth * zoom }}>
        <DiagramCanvas
          scene={scene}
          frame={frame}
          text={text}
          stateLabel={(s) => t(`nodeState.${s}`)}
          title={t('diagram.label', { title })}
          reducedMotion={reducedMotion || frozen === 'restored'}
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
        panHintId={canPan ? panHintId : undefined}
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
        {(readAloud.available || !hasVoiceHint) && <ReadAloudToggle control={readAloud} label={t('controls.readAloud')} hint={t('controls.readAloudHint')} />}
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
