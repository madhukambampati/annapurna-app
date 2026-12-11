import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../components/ui';
import { LessonCard } from '../components/LessonCard';
import { CAREER_PATHS } from '../data/careers';
import { useI18n } from '../i18n/useI18n';
import { PathCard } from '../components/PathCard';
import { NetworkPreview } from '../components/NetworkPreview';
import { Icon } from '../components/Icons';
import { TOPICS } from '../data/topics';
import { LABS } from '../data/labs';
import { findLesson, LESSONS } from '../lessons/registry';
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
  const hasHistory = progress.recent.length > 0 || !!progress.careerPath || !!progress.studyTopic;

  return (
    <>
      <section className="welcome" aria-labelledby="home-title">
        <div className="welcome__copy">
          <div className="free-note"><span aria-hidden="true">✓</span> {t('home.free')}</div>
          <h1 id="home-title">{t('home.title')} <em>{t('home.emphasis')}</em></h1>
          <p>{t('home.blurb')}</p>
          <div className="hero__actions">
            <Link to="/career-paths" className="btn btn--primary" data-testid="cta-paths">{t('home.choose')} <Icon name="arrow"/></Link>
            <Link to="/learn" className="btn" data-testid="cta-learn">{t('home.explore')}</Link>
          </div>
        </div>
        <NetworkPreview />
      </section>

      <ul className="totals">
        {([
          ['path', CAREER_PATHS.length, 'Career paths', '/career-paths'],
          ['learn', LESSONS.length, 'Visual lessons', '/visual-learning'],
          ['lab', LABS.length, 'Hands-on labs', '/labs'],
          ['grid', TOPICS.length, 'Technologies', '/learn'],
        ] as const).map(([icon, count, label, to]) => <li key={to}><Link to={to}>
          <Icon name={icon}/><span><strong>{count}</strong>{label}</span>
        </Link></li>)}
      </ul>
      {hasHistory && <Suspense fallback={null}><ContinueLearning /></Suspense>}
      <section aria-labelledby="paths-heading" className="path-section">
        <div className="section-bar">
          <h2 id="paths-heading">Explore career paths</h2>
          <Link to="/career-paths">View all {CAREER_PATHS.length} <Icon name="arrow"/></Link>
        </div>
        <ul className="path-grid">
          {['ai-engineer','qa-automation','devops','cloud','qa-engineer','network-engineer','agentic-ai','inference-engineering'].map(id =>
            <PathCard key={id} path={CAREER_PATHS.find(p => p.id === id)!} />)}
        </ul>
      </section>
      <section aria-labelledby="lessons-heading">
        <h2 id="lessons-heading">Try a visual lesson</h2>
        <ul className="card-grid" data-testid="lesson-list">
          {FEATURED_LESSONS.map((id) => (
            <LessonCard key={id} lesson={findLesson(id)!} showTopic />
          ))}
        </ul>
        <p>
          <Link to="/learn">Browse every technology →</Link>
        </p>
      </section>

      <section aria-labelledby="how-heading">
        <h2 id="how-heading">How TechVisual works</h2>
        <ul className="card-grid card-grid--four">
          {HOME.pillars.map((p) => (
            <Card key={p.to} to={p.to} title={p.title} summary={p.text} />
          ))}
        </ul>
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
