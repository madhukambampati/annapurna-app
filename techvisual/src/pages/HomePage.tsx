import { Link } from 'react-router-dom';
import { Card } from '../components/ui';
import { LessonCard } from '../components/LessonCard';
import { CAREER_PATHS } from '../data/careers';
import { findDoc } from '../data/catalog';
import { useI18n } from '../i18n/useI18n';
import { findLesson } from '../lessons/registry';
import { useDocumentHead } from '../lib/useDocumentHead';
import { useProgress } from '../platform/progress/store';
import { homeTitle } from '../seo/meta';
import { HOME } from '../data/pages';

const FEATURED_LESSONS = ['open-a-website', 'kubernetes-node-failure', 'rag', 'api-testing'];

export default function HomePage() {
  const { t } = useI18n();
  const progress = useProgress();
  useDocumentHead({ title: homeTitle(t('site.name'), t('site.tagline')), description: t('site.metaDescription'), path: '/', type: 'website' });
  const recent = progress.recent.map((r) => findDoc(r.key)).filter((d) => d !== undefined).slice(0, 4);
  const myPath = CAREER_PATHS.find((p) => p.id === progress.careerPath);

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

      {(recent.length > 0 || myPath) && (
        <section aria-labelledby="continue-heading" data-testid="continue-learning">
          <h2 id="continue-heading">Continue learning</h2>
          {myPath && (
            <p>
              Your path: <Link to={`/career-paths/${myPath.id}`}>{myPath.title}</Link>
            </p>
          )}
          {recent.length > 0 && (
            <ul className="link-list">
              {recent.map((d) => (
                <li key={d.key}>
                  <span className="badge badge--kind">{t(`kind.${d.kind}`)}</span> <Link to={d.url}>{d.title}</Link>
                </li>
              ))}
            </ul>
          )}
        </section>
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
          {CAREER_PATHS.filter((p) => p.focus).map((p) => (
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
