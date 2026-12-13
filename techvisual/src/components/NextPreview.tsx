import { Link } from 'react-router-dom';
import type { StudyTarget } from '../data/lessonTarget';
import { useI18n } from '../i18n/useI18n';

export function NextPreview({ next }: { next: StudyTarget }) {
  const { t } = useI18n();
  return (
    <aside className="next-lesson" aria-labelledby="next-heading" data-testid="next-lesson">
      <h2 id="next-heading">{t('section.next')}</h2>
      {next.endOfSequence && <p>No more unfinished lessons follow this one.</p>}
      <p>
        <Link to={next.url} className="btn btn--primary">{next.title} →</Link>{' '}
        {next.endOfSequence && <Link to="/career-paths" className="btn">Choose a career path</Link>}
      </p>
      {next.summary && <p className="muted">{next.summary}</p>}
    </aside>
  );
}
