import { Link } from 'react-router-dom';
import { CatalogueArt } from '../../components/CatalogueArt';
import { LevelBadge, Minutes, ProgressBar } from '../../components/ui';
import { duration, type courseSteps } from '../../data/journey';
import { findTopic } from '../../data/topics';
import { useI18n } from '../../i18n/useI18n';
import { lessonPath, type LessonEntry } from '../../lessons/registry';
import { finishedStudy, lessonRatio, SECTION_IDS } from '../../platform/progress/model';
import { useProgress } from '../../platform/progress/store';
import './course-steps.css';

type Step = ReturnType<typeof courseSteps>[number];

interface Props {
  steps: Step[];
  parts?: readonly { from: string; title: string }[];
  /** Index of the step to do next. */
  next?: number;
  begin: () => void;
}

/** A course as one numbered list. Background from other courses sits just before the step that needs it. */
export function CourseSteps({ steps, parts, next, begin }: Props) {
  const starts = parts?.map(part => steps.findIndex(step => step.lesson.id === part.from)) ?? [0];
  return starts.map((from, i) => {
    const to = starts[i + 1] ?? steps.length;
    const title = parts?.[i]?.title;
    return <div key={from}>
      {title && <h3 className="course-part">Part {i + 1} · {title} <span>Steps {from + 1}–{to}</span></h3>}
      <ol className="course-steps" start={from + 1}>
        {steps.slice(from, to).map((step, j) =>
          <StepRow key={step.lesson.id} step={step} index={from + j} next={next === from + j} nested={!!title} begin={begin} />)}
      </ol>
    </div>;
  });
}

function StepRow({ step: { lesson, prep }, index, next, nested, begin }: {
  step: Step; index: number; next: boolean; nested: boolean; begin: () => void;
}) {
  const { t } = useI18n();
  const progress = useProgress();
  const ratio = lessonRatio(progress, lesson.id);
  const read = Math.round(ratio * SECTION_IDS.length);
  const done = finishedStudy(progress, lesson.id);
  const Heading = nested ? 'h4' : 'h3';
  return <li>
    {prep.length > 0 && <Background lessons={prep} index={index} begin={begin} />}
    <div className="course-step" data-testid={`lesson-card-${lesson.id}`} data-state={done ? 'done' : next ? 'next' : undefined}>
      <span className="course-step__number" aria-hidden="true">{done ? '✓' : index + 1}</span>
      <div>
        <Heading><Link to={lessonPath(lesson)} onClick={begin}>Step {index + 1} · {lesson.title}</Link></Heading>
        <p>{lesson.summary}</p>
        <div className="card__meta"><LevelBadge level={lesson.level} /><Minutes minutes={lesson.minutes} /></div>
        <div data-testid="lesson-progress" data-done={read}>
          <ProgressBar value={done ? 1 : ratio} label={lesson.title}
            text={done ? t('status.completed') : read > 0 ? t('lesson.progress', { done: read, total: SECTION_IDS.length }) : t('status.notStarted')} />
        </div>
      </div>
      <div className="course-step__art" aria-hidden="true"><CatalogueArt topic={lesson.topic} item={lesson.id} /></div>
    </div>
  </li>;
}

function Background({ lessons, index, begin }: { lessons: LessonEntry[]; index: number; begin: () => void }) {
  const progress = useProgress();
  const done = lessons.filter(l => finishedStudy(progress, l.id)).length;
  const minutes = lessons.reduce((sum, l) => sum + l.minutes, 0);
  return <details className="course-background" open={done < lessons.length && lessons.length <= 3}>
    <summary>
      <strong>{index === 0 ? 'Before you start' : `Before Step ${index + 1}`}</strong>
      <span>{done === lessons.length ? '✓ Complete'
        : `${lessons.length} background ${lessons.length === 1 ? 'lesson' : 'lessons'} · ${duration(minutes)}${done ? ` · ${done} complete` : ''}`}</span>
    </summary>
    <p className="small">From other courses. Skip any you already know.</p>
    <ul>{lessons.map(l => <li key={l.id}>
      <Link to={lessonPath(l)} onClick={begin}>{l.title}</Link>
      <small>{findTopic(l.topic)?.name} · {duration(l.minutes)}{finishedStudy(progress, l.id) && ' · ✓ Complete'}</small>
    </li>)}</ul>
  </details>;
}
