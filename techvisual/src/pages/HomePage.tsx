import { homeTitle } from '../seo/meta';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/useI18n';
import { COMING_SOON_CATEGORIES, LESSONS, categoryKey, lessonSummaryKey, lessonTitleKey } from '../lessons/registry';
import { completionRatio, isLessonComplete, loadProgress, SECTION_IDS } from '../lib/progress';
import { LEARNING_PAGES } from '../learning/catalogue';
import { useDocumentHead } from '../lib/useDocumentHead';

export default function HomePage() {
  const { lang, t } = useI18n();
  // Read once per visit; lessons write progress, the home page only shows it.
  const [progress] = useState(loadProgress);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const categories = [...new Set(LESSONS.map((lesson) => lesson.category))];
  const words = query.trim().toLowerCase().split(/\s+/);
  const lessons = LESSONS.filter((lesson) => {
    const haystack = [t(lessonTitleKey(lesson.id)), t(lessonSummaryKey(lesson.id)), t(categoryKey(lesson.category))].join(' ').toLowerCase();
    return (!category || category === lesson.category) && words.every((word) => haystack.includes(word));
  });
  const activities = query.trim() && !category ? [LEARNING_PAGES.qa, LEARNING_PAGES.incident, LEARNING_PAGES.project].filter((page) =>
    words.every((word) => `${t(page.title)} ${t(page.description)}`.toLowerCase().includes(word)),
  ) : [];
  useDocumentHead({ title: homeTitle(t('site.name'), t('site.tagline')), description: t('site.metaDescription'), lang, path: '' });

  return (
    <>
      <section className="hero" aria-labelledby="home-title">
        <h1 id="home-title">{t('home.title')}</h1>
        <p className="hero__intro">{t('home.intro')}</p>
        <Link className="platform-button" to={LEARNING_PAGES.careers.path}>{t('home.startPath')}</Link>
      </section>

      <section aria-labelledby="lessons-heading">
        <h2 id="lessons-heading">{t('home.lessonsHeading')}</h2>
        <div className="platform-search">
          <label>{t('home.search')} <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <label>{t('home.filter')} <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">{t('home.all')}</option>
            {categories.map((value) => <option key={value} value={value}>{t(categoryKey(value))}</option>)}
          </select></label>
        </div>
        {lessons.length === 0 && activities.length === 0 && <p role="status">{t('home.noResults')}</p>}
        {activities.length > 0 && <ul>{activities.map((page) => <li key={page.path}><Link to={page.path}>{t(page.title)}</Link></li>)}</ul>}
        <ul className="lesson-grid" data-testid="lesson-list">
          {lessons.map((l) => (
            <li key={l.id} className="lesson-card" data-lesson={l.id}>
              <p className="lesson-card__category">{t(categoryKey(l.category))}</p>
              <h3 className="lesson-card__title">
                <Link to={`/${lang}/${l.id}`} className="lesson-card__link">
                  {t(lessonTitleKey(l.id))}
                </Link>
              </h3>
              <p className="lesson-card__summary">{t(lessonSummaryKey(l.id))}</p>
              {l.status === 'planned' && <p className="badge">{t('status.inProgress')}</p>}
              {l.status === 'published' && (
                <LessonProgressInfo
                  done={Math.round(completionRatio(progress, l.id) * SECTION_IDS.length)}
                  complete={isLessonComplete(progress, l.id)}
                />
              )}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="soon-heading" className="coming-soon">
        <h2 id="soon-heading">{t('home.comingSoonHeading')}</h2>
        <ul className="coming-soon__list" data-testid="coming-soon">
          {COMING_SOON_CATEGORIES.map((c) => (
            <li key={c}>
              <span>{t(categoryKey(c))}</span>
              <span className="badge badge--muted">{t('status.comingSoon')}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function LessonProgressInfo({ done, complete }: { done: number; complete: boolean }) {
  const { t } = useI18n();
  const total = SECTION_IDS.length;
  const state = complete ? 'complete' : done > 0 ? 'started' : 'notStarted';
  return (
    <div className={`lesson-progress lesson-progress--${state}`} data-testid="lesson-progress" data-done={done}>
      <span className="lesson-progress__bar" aria-hidden="true">
        <span style={{ width: `${(done / total) * 100}%` }} />
      </span>
      <span className="lesson-progress__text">
        {complete ? t('status.completed') : done > 0 ? t('home.progress', { done, total }) : t('status.notStarted')}
      </span>
    </div>
  );
}
