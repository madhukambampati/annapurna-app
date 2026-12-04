import { useEffect, useId, useMemo } from 'react';
import { resolveFrame } from '../frame';
import { sceneForLayout } from '../layout';
import type { DiagramConfig } from '../types';
import { useI18n } from '../../i18n/useI18n';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { COMPACT_QUERY, useMediaQuery } from '../../lib/useMediaQuery';
import { DiagramCanvas } from './DiagramCanvas';
import { TimelineControls } from './TimelineControls';
import { useTimeline } from './useTimeline';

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
  const [state, dispatch] = useTimeline(config.steps.length);
  const frame = useMemo(() => resolveFrame(config, state.index), [config, state.index]);
  const descriptionId = useId();
  const text = (key: string) => strings[key] ?? key;

  const atEnd = state.index === state.total - 1;
  useEffect(() => {
    if (atEnd) onFinished?.();
  }, [atEnd, onFinished]);

  return (
    <figure className="animated-diagram" aria-describedby={descriptionId}>
      <div className="animated-diagram__canvas">
        <DiagramCanvas
          scene={scene}
          frame={frame}
          text={text}
          stateLabel={(s) => t(`nodeState.${s}`)}
          title={t('diagram.label', { title })}
          reducedMotion={reducedMotion}
        />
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
      <figcaption className="animated-diagram__caption">
        <span className="visually-hidden">{t('diagram.stepsHeading')}: </span>
        <p id={descriptionId} aria-live="polite" aria-atomic="true" data-testid="step-description">
          {text(frame.step.descriptionKey)}
        </p>
      </figcaption>
    </figure>
  );
}
