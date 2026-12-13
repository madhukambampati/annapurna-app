import { CatalogueArt } from './CatalogueArt';
import { Card, LevelBadge, Minutes, ProgressBar } from './ui';
import { useI18n } from '../i18n/useI18n';
import { findLesson, lessonPath, type LessonEntry } from '../lessons/registry';
import { finishedStudy, lessonRatio, SECTION_IDS } from '../platform/progress/model';
import { useProgress } from '../platform/progress/store';
import { findTopic } from '../data/topics';

export function LessonCard({ lesson, showTopic, onOpen }: { lesson: LessonEntry; showTopic?: boolean; onOpen?: () => void }) {
  const { t } = useI18n();
  const progress = useProgress();
  const ratio = lessonRatio(progress, lesson.id);
  const done = Math.round(ratio * SECTION_IDS.length);
  const complete = finishedStudy(progress, lesson.id);
  return (
    <Card
      onOpen={onOpen}
      art={<CatalogueArt topic={lesson.topic} item={lesson.id} />}
      to={lessonPath(lesson)}
      title={lesson.title}
      summary={lesson.summary}
      eyebrow={showTopic ? findTopic(lesson.topic)?.name : undefined}
      testId={`lesson-card-${lesson.id}`}
      meta={
        <>
          <LevelBadge level={lesson.level} />
          <Minutes minutes={lesson.minutes} />
        </>
      }
    >
      <p className="small muted">{lesson.prerequisites.length ? 'Learn first: ' + lesson.prerequisites.map(id => findLesson(id)?.title).join(', ') : 'Start here · no prior lessons required'}</p>
      <div data-testid="lesson-progress" data-done={done}>
        <ProgressBar
          value={complete ? 1 : ratio}
          label={lesson.title}
          text={complete ? t('status.completed') : done > 0 ? t('lesson.progress', { done, total: SECTION_IDS.length }) : t('status.notStarted')}
        />
      </div>
    </Card>
  );
}
