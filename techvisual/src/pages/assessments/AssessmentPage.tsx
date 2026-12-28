import { lazy } from '../../lib/lazy';
import { Suspense, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { LevelBadge, PageHeader } from '../../components/ui';
import { findPath } from '../../data/careers';
import { assessmentPath, findAssessment, type Assessment } from '../../data/assessments';
import { findTopic } from '../../data/topics';
import { itemKey } from '../../data/types';
import { useI18n } from '../../i18n/useI18n';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { PASS_RATIO } from '../../platform/progress/gamification';
import { bestAssessments, visit } from '../../platform/progress/model';
import { useProgress, useProgressUpdate } from '../../platform/progress/store';
import { pageTitle } from '../../seo/meta';
import { assessmentSpec } from '../../platform/progress/catalogue';
import NotFoundPage from '../NotFoundPage';

const AssessmentAttempt = lazy(() => import('./AssessmentAttempt'));

export default function AssessmentPage() {
  const { assessmentId } = useParams();
  const a = findAssessment(assessmentId);
  if (!a) return <NotFoundPage />;
  return <AssessmentView key={a.id} a={a} />;
}

function AssessmentView({ a }: { a: Assessment }) {
  const { t } = useI18n();
  const progress = useProgress();
  const update = useProgressUpdate();
  const [seed, setSeed] = useState<number | null>(null);
  const crumbs = [
    { name: t('nav.home'), path: '/' },
    { name: t('nav.assessments'), path: '/assessments' },
    { name: a.title, path: assessmentPath(a.id) },
  ];
  useDocumentHead({ title: pageTitle(`${a.title} assessment`, t('site.name')), description: a.summary, path: assessmentPath(a.id), breadcrumbs: crumbs });
  useEffect(() => update((p) => visit(p, itemKey('assessment', a.id), new Date())), [a.id, update]);
  const best = bestAssessments(progress).get(a.id);
  const attempts = progress.assessments.filter((x) => x.id === a.id).slice(-5).reverse();
  // The same generated metadata validates saved attempts. No question text
  // or lesson bodies are needed until the learner actually starts.
  const { total: count, topics: sizes } = assessmentSpec(a.id)!;
  const poolSize = Object.values(sizes).reduce((sum, size) => sum + size, 0);
  const topics = (a.topics.length ? a.topics : Object.keys(sizes)).map((id) => findTopic(id)?.name ?? id);

  const start = () => {
    const now = Date.now() & 0x7fffffff;
    setSeed(previous => previous === now ? now + 1 : now);
  };

  return (
    <article data-testid="assessment" data-assessment={a.id}>
      <PageHeader title={`${a.title} assessment`} eyebrow="Assessment" crumbs={crumbs} intro={<p>{a.summary}</p>}>
        <LevelBadge level={a.level} />
      </PageHeader>
      {seed === null ? (
        <section aria-labelledby="start-heading" data-testid="assessment-start">
          <h2 id="start-heading">Before you start</h2>
          <ul>
            <li>
              {count} multiple-choice questions. No time limit.{' '}
              {count === poolSize
                ? 'Each new attempt shuffles the same questions and answer choices.'
                : 'A new attempt draws from a question bank. Some questions may repeat.'}
            </li>
            <li>Topics: {topics.join(', ')}.</li>
            <li>Pass mark: {Math.round(PASS_RATIO * 100)}%. You see every explanation and your weak areas at the end.</li>
            <li>Your result is saved only in this browser.</li>
          </ul>
          <button type="button" className="btn btn--primary" onClick={start} data-testid="assessment-begin">
            Start the assessment
          </button>
          {a.pathId && (
            <p>
              Supports the <Link to={`/career-paths/${a.pathId}`}>{findPath(a.pathId)?.title} path</Link>.
            </p>
          )}
        </section>
      ) : (
        <Suspense fallback={<p role="status">Loading questions…</p>}>
          <AssessmentAttempt key={seed} a={a} seed={seed} onRetake={start} />
        </Suspense>
      )}
      {best && !attempts.includes(best) && (
        <p data-testid="saved-best">
          Best score from an earlier attempt: {best.score} of {best.total} ({Math.round(100 * best.score / best.total)}%).
          Your best score stays on record even when an attempt leaves the recent history.
        </p>
      )}
      {attempts.length > 0 && (
        <section aria-labelledby="history-heading">
          <h2 id="history-heading">Your recent attempts</h2>
          <ul data-testid="attempt-history">
            {attempts.map((x) => (
              <li key={x.at}>
                {new Date(x.at).toLocaleDateString()}: {x.score} of {x.total} ({Math.round((x.score / x.total) * 100)}%){x.score / x.total >= PASS_RATIO ? ', passed' : ''}
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
