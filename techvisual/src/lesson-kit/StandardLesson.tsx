import { useCallback, type ComponentType } from 'react';
import { Link } from 'react-router-dom';
import type { DiagramConfig } from '../engine';
import { AnimatedDiagram } from '../engine/react/AnimatedDiagram';
import type { LessonContent } from '../content/schema';
import { useI18n } from '../i18n/useI18n';
import { InterviewPrep } from './InterviewPrep';
import { LastReviewed } from './LastReviewed';
import { LessonSection } from './LessonSection';
import { ListenButton } from './ListenButton';
import { SimulationNote } from './SimulationNote';
import { makeText, type TextFn } from './text';
import { useLessonProgress, useSeenOnce } from './useLessonProgress';

/** Props every lesson's experiment and break-it panels receive. */
export interface PanelProps {
  text: TextFn;
  /** Call when the learner has meaningfully interacted (records progress). */
  onInteract: () => void;
}

export interface StandardLessonProps {
  lessonId: string;
  content: LessonContent;
  diagram: DiagramConfig;
  Experiment: ComponentType<PanelProps>;
  BreakIt: ComponentType<PanelProps>;
}

/**
 * The fixed six-part lesson structure. A lesson supplies content, a diagram
 * configuration and two panels; everything else is shared.
 */
export function StandardLesson({ lessonId, content, diagram, Experiment, BreakIt }: StandardLessonProps) {
  const { lang, t } = useI18n();
  const text = makeText(content.strings);
  const mark = useLessonProgress(lessonId);
  const analogyRef = useSeenOnce(useCallback(() => mark('analogy'), [mark]));
  const explanationRef = useSeenOnce(useCallback(() => mark('explanation'), [mark]));
  const onDiagramDone = useCallback(() => mark('diagram'), [mark]);

  return (
    <article className="lesson" data-lesson-id={lessonId}>
      <p className="lesson__back">
        <Link to={`/${lang}`} className="back-link">← {t('lesson.backHome')}</Link>
      </p>
      <h1>{content.title}</h1>
      <LastReviewed date={content._meta.lastReviewed} />
      <nav className="lesson__toc" aria-label={content.title}>
        <ol>
          {(['analogy', 'explanation', 'diagram', 'experiment', 'breakIt', 'interview'] as const).map((s) => (
            <li key={s}>
              <a href={`#${s}`}>{t(`section.${s}`)}</a>
            </li>
          ))}
        </ol>
      </nav>

      <LessonSection
        id="analogy"
        heading={t('section.analogy')}
        ref={analogyRef}
        actions={<ListenButton text={content.analogy.paragraphs.join(' ')} testId="listen-analogy" />}
      >
        {content.analogy.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
      </LessonSection>

      <LessonSection
        id="explanation"
        heading={t('section.explanation')}
        ref={explanationRef}
        actions={
          <ListenButton
            text={[...content.explanation.paragraphs, ...(content.explanation.points ?? [])].join(' ')}
            testId="listen-explanation"
          />
        }
      >
        {content.explanation.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
        {content.explanation.points && (
          <ul className="lesson__points">
            {content.explanation.points.map((p, i) => <li key={i}>{p}</li>)}
          </ul>
        )}
      </LessonSection>

      <LessonSection id="diagram" heading={t('section.diagram')}>
        <AnimatedDiagram key={lang} config={diagram} strings={content.strings} title={content.title} onFinished={onDiagramDone} />
        <SimulationNote />
      </LessonSection>

      <LessonSection id="experiment" heading={t('section.experiment')}>
        <p>{content.experiment.intro}</p>
        <div className="panel" data-testid="experiment">
          <Experiment text={text} onInteract={() => mark('experiment')} />
        </div>
        <SimulationNote />
      </LessonSection>

      <LessonSection id="breakIt" heading={t('section.breakIt')}>
        <p>{content.breakIt.intro}</p>
        <div className="panel" data-testid="break-it">
          <BreakIt text={text} onInteract={() => mark('breakIt')} />
        </div>
        <SimulationNote />
      </LessonSection>

      <LessonSection id="interview" heading={t('section.interview')}>
        <InterviewPrep items={content.interview} intro={t('interview.intro')} onOpen={() => mark('interview')} />
      </LessonSection>
    </article>
  );
}
