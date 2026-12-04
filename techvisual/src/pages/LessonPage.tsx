import { Link, useParams } from 'react-router-dom';
import { useI18n } from '../i18n/useI18n';
import { findLesson, lessonSummaryKey, lessonTitleKey } from '../lessons/registry';
import { useDocumentHead } from '../lib/useDocumentHead';
import NotFoundPage from './NotFoundPage';

/**
 * Lesson route. Phase 1 renders a placeholder for planned lessons; Phase 2
 * replaces it with the lazily loaded lesson module for published lessons.
 */
export default function LessonPage() {
  const { slug } = useParams();
  const lesson = findLesson(slug);
  if (!lesson) return <NotFoundPage />;
  return <PlannedLesson id={lesson.id} />;
}

function PlannedLesson({ id }: { id: string }) {
  const { lang, t } = useI18n();
  const title = t(lessonTitleKey(id));
  useDocumentHead({ title: `${title} – ${t('site.name')}`, description: t(lessonSummaryKey(id)), lang, path: `/${id}`, noindex: true });
  return (
    <article className="lesson" data-testid="lesson-placeholder">
      <p>
        <Link to={`/${lang}`}>← {t('lesson.backHome')}</Link>
      </p>
      <h1>{title}</h1>
      <p className="lesson__summary">{t(lessonSummaryKey(id))}</p>
      <p className="badge">{t('status.inProgress')}</p>
      <p>{t('lesson.placeholder')}</p>
    </article>
  );
}
