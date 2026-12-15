import { CatalogueArt } from './CatalogueArt';
import { Card, LevelBadge, Minutes, ProgressBar } from './ui';
import { useI18n } from '../i18n/useI18n';
import { findLesson, lessonPath, type LessonEntry } from '../lessons/registry';
import { finishedStudy, lessonRatio, SECTION_IDS } from '../platform/progress/model';
import { useProgress } from '../platform/progress/store';
import { findTopic } from '../data/topics';

export function LessonCard({ lesson, showTopic, onOpen, preview }: {
  lesson: LessonEntry;
  showTopic?: boolean;
  onOpen?: () => void;
  preview?: Pick<LessonEntry, 'title' | 'summary' | 'topic'>;
}) {
  const { t } = useI18n();
  const copy = preview ?? lesson;
  const progress = useProgress();
  const ratio = lessonRatio(progress, lesson.id);
  const done = Math.round(ratio * SECTION_IDS.length);
  const complete = finishedStudy(progress, lesson.id);
  return (
    <Card
      onOpen={onOpen}
      art={<CatalogueArt topic={lesson.topic} item={lesson.id} />}
      to={lessonPath(lesson)}
      title={copy.title}
      summary={copy.summary}
      eyebrow={showTopic ? preview?.topic ?? findTopic(lesson.topic)?.name : undefined}
      testId={`lesson-card-${lesson.id}`}
      meta={
        <>
          <LevelBadge level={lesson.level} />
          <Minutes minutes={lesson.minutes} />
        </>
      }
    >
      <p className="small muted">{lesson.prerequisites.length ? t('home.prerequisite', { names: lesson.prerequisites.map(id => findLesson(id)?.title).join(', ') }) : t('home.firstLesson')}</p>
      <div data-testid="lesson-progress" data-done={done}>
        <ProgressBar
          value={complete ? 1 : ratio}
          label={copy.title}
          text={complete ? t('status.completed') : done > 0 ? t('lesson.progress', { done, total: SECTION_IDS.length }) : t('status.notStarted')}
        />
      </div>
    </Card>
  );
}
