import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { resolveFrame } from '../frame';
import { sceneForLayout } from '../layout';
import type { DiagramConfig } from '../types';
import { useI18n } from '../../i18n/useI18n';
import { LANGUAGE_TAGS } from '../../i18n/languages';
import { speak, useNarrationPref, useSpeaker, useVoice } from '../../lib/narration';
import { timelineReducer, type TimelineAction } from '../timeline';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { COMPACT_QUERY, useMediaQuery } from '../../lib/useMediaQuery';
import { DiagramCanvas } from './DiagramCanvas';
import { TimelineControls } from './TimelineControls';
import { DEFAULT_STEP_MS, useTimeline } from './useTimeline';
import { ViewControls } from './ViewControls';
import { ZOOM_LEVELS } from './viewZoom';

/** Pause after a narrated step finishes before autoplay moves on. */
const AFTER_SPEECH_MS = 600;
/** Safety net if a browser never reports the end of speech. */
const maxSpeechMs = (text: string) => 4000 + text.length * 90;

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
  const { t, lang } = useI18n();
  const reducedMotion = useReducedMotion();
  const compact = useMediaQuery(COMPACT_QUERY);
  const scene = useMemo(() => sceneForLayout(config.scene, compact), [config.scene, compact]);
  const voice = useVoice(LANGUAGE_TAGS[lang]);
  const [narrationOn, setNarrationOn] = useNarrationPref();
  const { id: speakerId, speaking } = useSpeaker();
  // Speak only after the learner has used this diagram, never on page load.
  const [armed, setArmed] = useState(false);
  const narrating = narrationOn && voice !== null && armed;
  // Index of the last step whose narration finished; autoplay waits until it is the current one.
  const [spokenIndex, setSpokenIndex] = useState(-1);

  const [speed, setSpeed] = useState(1);
  const [zoom, setZoom] = useState<number>(ZOOM_LEVELS[0]);
  const figureRef = useRef<HTMLElement>(null);
  const [state, rawDispatch] = useTimeline(
    config.steps.length,
    narrating ? AFTER_SPEECH_MS : Math.round(DEFAULT_STEP_MS / speed),
    narrating ? spokenIndex : undefined,
  );
  const dispatch = useCallback((a: TimelineAction) => {
    setArmed(true);
    // Any manual move to a different step must wait for that step's new narration,
    // even if it was narrated before (the effect below speaks it again).
    const next = timelineReducer(state, a);
    if (next.index !== state.index) setSpokenIndex(-1);
    rawDispatch(a);
  }, [rawDispatch, state]);
  const frame = useMemo(() => resolveFrame(config, state.index), [config, state.index]);
  const descriptionId = useId();
  const text = (key: string) => strings[key] ?? key;
  const stepText = text(frame.step.descriptionKey);

  const index = state.index;
  useEffect(() => {
    if (!narrating || !voice) return;
    const done = () => setSpokenIndex(index);
    const fallback = window.setTimeout(done, maxSpeechMs(stepText));
    speak(speakerId, stepText, voice, done);
    return () => window.clearTimeout(fallback);
  }, [narrating, voice, stepText, speakerId, index]);

  const toggleNarration = () => {
    setArmed(true);
    setNarrationOn(!narrationOn);
  };

  const atEnd = state.index === state.total - 1;
  useEffect(() => {
    if (atEnd) onFinished?.();
  }, [atEnd, onFinished]);

  return (
    <figure className="animated-diagram" aria-describedby={descriptionId} ref={figureRef}>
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
          narrationOn: t('controls.narrationOn'),
          narrationOff: t('controls.narrationOff'),
          progress: t('controls.stepOf', { current: state.index + 1, total: state.total }),
        }}
        narration={voice ? { on: narrationOn, speaking, toggle: toggleNarration } : undefined}
      />
      <ViewControls
        speed={speed}
        onSpeed={setSpeed}
        zoom={zoom}
        onZoom={setZoom}
        target={figureRef}
        speedDisabled={narrating}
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
      />
      <figcaption className="animated-diagram__caption">
        <span className="visually-hidden">{t('diagram.stepsHeading')}: </span>
        <p id={descriptionId} aria-live="polite" aria-atomic="true" data-testid="step-description">
          {text(frame.step.descriptionKey)}
        </p>
      </figcaption>
    </figure>
  );
}
