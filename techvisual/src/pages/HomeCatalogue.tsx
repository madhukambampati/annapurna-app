import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../components/ui';
import { LessonCard } from '../components/LessonCard';
import { CAREER_PATHS } from '../data/careers';
import { PathCard } from '../components/PathCard';
import { Icon } from '../components/Icons';
import { TOPICS } from '../data/topics';
import { LAB_INDEX } from '../data/labIndex';
import { findLesson, LESSONS } from '../lessons/registry';
import { useProgress } from '../platform/progress/store';
import { HOME } from '../data/pages';

const ContinueLearning = lazy(() => import('../components/ContinueLearning'));

const FEATURED_LESSONS = ['open-a-website', 'kubernetes-node-failure', 'rag', 'api-testing'];

export default function HomeCatalogue() {
  const progress = useProgress();
  const hasHistory = progress.recent.length > 0 || !!progress.careerPath || !!progress.studyTopic;
  return (
    <>
      <ul className="totals">
        {([
          ['path', CAREER_PATHS.length, 'Learning paths', '/career-paths'],
          ['learn', LESSONS.length, 'Visual lessons', '/visual-learning'],
          ['lab', LAB_INDEX.length, 'Hands-on labs', '/labs'],
          ['grid', TOPICS.length, 'Technologies', '/learn'],
        ] as const).map(([icon, count, label, to]) => <li key={to}><Link to={to}>
          <Icon name={icon}/><span><strong>{count}</strong>{label}</span>
        </Link></li>)}
      </ul>
      {hasHistory && <Suspense fallback={null}><ContinueLearning /></Suspense>}
      <section aria-labelledby="paths-heading" className="path-section">
        <div className="section-bar">
          <h2 id="paths-heading">Career paths</h2>
          <Link to="/career-paths">View all {CAREER_PATHS.length} paths <Icon name="arrow"/></Link>
        </div>
        <ul className="path-grid">
          {['ai-engineer','qa-automation','devops','cloud','qa-engineer','agentic-ai','network-engineer','inference-engineering'].map(id =>
            <PathCard key={id} path={CAREER_PATHS.find(p => p.id === id)!} />)}
        </ul>
      </section>
      <div className="home-next">
        <section aria-labelledby="science-heading">
          <div className="section-bar">
            <h2 id="science-heading">Computer Science</h2>
            <Link to="/learn#domain-computer-science">Browse lessons <Icon name="arrow"/></Link>
          </div>
          <ul className="path-grid science-courses">
            {CAREER_PATHS.filter(p => p.course).map(p => <PathCard key={p.id} path={p} />)}
          </ul>
        </section>
        <section aria-labelledby="lessons-heading" className="featured-lessons">
          <div className="section-bar"><h2 id="lessons-heading">Visual lessons</h2>
            <Link to="/learn">Browse technologies <Icon name="arrow"/></Link>
          </div>
          <ul className="card-grid" data-testid="lesson-list">
            {FEATURED_LESSONS.map((id) => (
              <LessonCard key={id} lesson={findLesson(id)!} showTopic />
            ))}
          </ul>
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
      </div>
    </>
  );
}
