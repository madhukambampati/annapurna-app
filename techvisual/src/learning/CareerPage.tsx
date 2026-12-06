import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/useI18n';
import { lessonTitleKey } from '../lessons/registry';
import { isLessonComplete, loadProgress } from '../lib/progress';
import { loadLearning, saveLearning } from './learningProgress';
import { LEARNING_PAGES, QA_LESSONS } from './catalogue';
import { TRACK_IDS } from './tracks';
import { useLearningHead } from './useLearningHead';

export function CareerCatalogue() {
  const { t } = useI18n();
  useLearningHead('careers');
  return (
    <section className="hero">
      <h1>{t('nav.careers')}</h1>
      <p className="hero__intro">{t('career.catalogue')}</p>
      <div className="panel">
        <h2><Link to={LEARNING_PAGES.qa.path}>{t('qa.title')}</Link></h2>
        <p>{t('qa.description')}</p>
      </div>
      <ul className="lesson-grid">
        {TRACK_IDS.map((id) => <li className="lesson-card" key={id}>
          <h2><Link to={LEARNING_PAGES[id].path}>{t(LEARNING_PAGES[id].title)}</Link></h2>
          <p>{t(LEARNING_PAGES[id].description)}</p>
        </li>)}
      </ul>
      <h2>{t('career.planned')}</h2>
      <p>{t('career.upcoming')}</p>
    </section>
  );
}

export default function CareerPage() {
  const { lang, t } = useI18n();
  useLearningHead('qa');
  const [learning, setLearning] = useState(loadLearning);
  const [sections] = useState(loadProgress);
  const [saveFailed, setSaveFailed] = useState(false);
  return (
    <article className="lesson">
      <Link className="back-link" to={LEARNING_PAGES.careers.path}>← {t('nav.careers')}</Link>
      <h1>{t('qa.title')}</h1>
      <p className="lesson__summary">{t('qa.description')}</p>
      <p>{t('qa.prerequisites')}</p>
      <button className="platform-button" type="button" disabled={learning.selected} onClick={() => {
        const next = { ...loadLearning(), selected: true };
        if (saveLearning(next)) setLearning(next);
        else setSaveFailed(true);
      }}>{t(learning.selected ? 'qa.selected' : 'qa.select')}</button>
      {saveFailed && <p role="status">{t('dashboard.saveFailed')}</p>}
      <h2>{t('qa.sequence')}</h2>
      <ol className="roadmap-list">
        {QA_LESSONS.map((id, index) => (
          <li key={id}>
            <Link to={`/${lang}/${id}`}>{t(lessonTitleKey(id))}</Link>
            {isLessonComplete(sections, id) && <span className="badge">{t('status.completed')}</span>}
            <p>{t((['qa.http', 'qa.oop', 'qa.api'] as const)[index]!)}</p>
          </li>
        ))}
        <li>
          <Link to={LEARNING_PAGES.incident.path}>{t('release.title')}</Link>
          {learning.incident && <span className="badge">{t('status.completed')}</span>}
          <p>{t('qa.incident')}</p>
        </li>
        <li>
          <Link to={LEARNING_PAGES.project.path}>{t('project.title')}</Link>
          {learning.project && <span className="badge">{t('status.completed')}</span>}
          <p>{t('project.description')}</p>
        </li>
        <li>
          <Link to={LEARNING_PAGES.browser.path}>{t('browser.title')}</Link>
          {learning.browser && <span className="badge">{t('status.completed')}</span>}
          <p>{t('browser.description')}</p>
        </li>
        <li>
          <Link to={LEARNING_PAGES.qaAssessment.path}>{t('assessment.title')}</Link>
          {learning.assessment && <span className="badge">{t('status.completed')}</span>}
          <p>{t('assessment.description')}</p>
        </li>
      </ol>
      <h2>{t('qa.portfolioTitle')}</h2>
      <p>{t('qa.portfolio')}</p>
      <p>{t('qa.planned')}</p>
    </article>
  );
}
