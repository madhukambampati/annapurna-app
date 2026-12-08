import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../components/ui';
import { LessonCard } from '../components/LessonCard';
import { CAREER_PATHS, FEATURED_PATH_IDS } from '../data/careers';
import { useI18n } from '../i18n/useI18n';
import { findLesson } from '../lessons/registry';
import { useDocumentHead } from '../lib/useDocumentHead';
import { useProgress } from '../platform/progress/store';
import { homeTitle } from '../seo/meta';
import { HOME } from '../data/pages';

const ContinueLearning = lazy(() => import('../components/ContinueLearning'));

const FEATURED_LESSONS = ['open-a-website', 'kubernetes-node-failure', 'rag', 'api-testing'];

export default function HomePage() {
  const { t } = useI18n();
  const progress = useProgress();
  useDocumentHead({ title: homeTitle(t('site.name'), t('site.tagline')), description: t('site.metaDescription'), path: '/', type: 'website' });
  const hasHistory = progress.recent.length > 0 || !!progress.careerPath;

  return (
    <>
      <section className="hero" aria-labelledby="home-title">
        <p className="eyebrow">{t('site.tagline')}</p>
        <h1 id="home-title">{HOME.title}</h1>
        <p className="hero__intro">{HOME.intro}</p>
        <p className="hero__actions">
          <Link to="/career-paths" className="btn btn--primary" data-testid="cta-paths">
            Choose a career path
          </Link>
          <Link to="/learn" className="btn" data-testid="cta-learn">
            Explore technologies
          </Link>
        </p>
        <ul className="hero__promises">
          {HOME.promises.map((p) => <li key={p}>{p}</li>)}
        </ul>
      </section>

      {hasHistory && (
        <Suspense fallback={null}>
          <ContinueLearning />
        </Suspense>
      )}

      <section aria-labelledby="how-heading">
        <h2 id="how-heading">How TechVisual works</h2>
        <ul className="card-grid card-grid--four">
          {HOME.pillars.map((p) => (
            <Card key={p.to} to={p.to} title={p.title} summary={p.text} />
          ))}
        </ul>
      </section>

      <section aria-labelledby="paths-heading">
        <h2 id="paths-heading">Start with a career goal</h2>
        <ul className="card-grid">
          {CAREER_PATHS.filter((p) => FEATURED_PATH_IDS.includes(p.id)).map((p) => (
            <Card key={p.id} to={`/career-paths/${p.id}`} title={p.title} summary={p.summary} />
          ))}
        </ul>
        <p>
          <Link to="/career-paths">All {CAREER_PATHS.length} career paths →</Link>
        </p>
      </section>

      <section aria-labelledby="lessons-heading">
        <h2 id="lessons-heading">Popular visual lessons</h2>
        <ul className="card-grid" data-testid="lesson-list">
          {FEATURED_LESSONS.map((id) => (
            <LessonCard key={id} lesson={findLesson(id)!} showTopic />
          ))}
        </ul>
        <p>
          <Link to="/learn">Browse every technology →</Link>
        </p>
      </section>

      <section aria-labelledby="free-heading" className="callout">
        <h2 id="free-heading">{HOME.freeTitle}</h2>
        {HOME.free.map((p) => <p key={p}>{p}</p>)}
        <p>
          <Link to="/about">Why TechVisual is free</Link> · <Link to="/privacy">Privacy</Link>
        </p>
      </section>
    </>
  );
}
