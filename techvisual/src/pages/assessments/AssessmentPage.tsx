import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Quiz } from '../../components/Quiz';
import { LevelBadge, PageHeader } from '../../components/ui';
import { findPath } from '../../data/careers';
import { assessmentPath, findAssessment, type Assessment } from '../../data/assessments';
import { assessmentPool, drawQuestions, type BankQuestion } from '../../data/assessmentBank';
import { practiceForTopic } from '../../data/catalog';
import { findTopic } from '../../data/topics';
import { itemKey } from '../../data/types';
import { useI18n } from '../../i18n/useI18n';
import { lessonPath, lessonsInTopic } from '../../lessons/registry';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { PASS_RATIO } from '../../platform/progress/gamification';
import { addAssessment, bestAssessments, visit } from '../../platform/progress/model';
import { useProgress, useProgressUpdate } from '../../platform/progress/store';
import type { QuizResult } from '../../platform/quiz/quiz';
import { pageTitle } from '../../seo/meta';
import NotFoundPage from '../NotFoundPage';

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
  const [result, setResult] = useState<QuizResult | null>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const questions = useMemo(() => (seed === null ? [] : drawQuestions(a, seed)), [a, seed]);
  const crumbs = [
    { name: t('nav.home'), path: '/' },
    { name: t('nav.assessments'), path: '/assessments' },
    { name: a.title, path: assessmentPath(a.id) },
  ];
  useDocumentHead({ title: pageTitle(`${a.title} assessment`, t('site.name')), description: a.summary, path: assessmentPath(a.id), breadcrumbs: crumbs });
  useEffect(() => update((p) => visit(p, itemKey('assessment', a.id), new Date())), [a.id, update]);
  const best = bestAssessments(progress).get(a.id);
  const attempts = progress.assessments.filter((x) => x.id === a.id).slice(-5).reverse();
  const pool = assessmentPool(a);
  const count = Math.min(a.count, pool.length);
  const topics = (a.topics.length ? a.topics : [...new Set(pool.map((q) => q.topic))]).map((id) => findTopic(id)?.name ?? id);

  const start = () => {
    setResult(null);
    const now = Date.now() & 0x7fffffff;
    setSeed(previous => previous === now ? now + 1 : now);
  };

  const onGraded = (r: QuizResult) => {
    setResult(r);
    update((p) => addAssessment(p, { id: a.id, at: new Date().toISOString(), score: r.score, total: r.total, byTopic: r.byTopic }, new Date()));
    requestAnimationFrame(() => resultRef.current?.focus());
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
              {count === pool.length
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
        <>
          <Quiz key={seed} questions={questions} onGraded={onGraded} onRetry={() => setResult(null)}
            focusOnStart testId="assessment-quiz" submitLabel="Submit and score" />
          {result && <Results a={a} result={result} questions={questions} headingRef={resultRef} onRetake={start} />}
        </>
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

function Results({
  a, result, questions, headingRef, onRetake,
}: {
  a: Assessment;
  result: QuizResult;
  questions: readonly BankQuestion[];
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onRetake: () => void;
}) {
  const ratio = result.score / result.total;
  const passed = ratio >= PASS_RATIO;
  const topics = Object.entries(result.byTopic).sort((x, y) => x[1].correct / x[1].total - y[1].correct / y[1].total);
  const weak = topics.filter(([, v]) => v.correct / v.total < PASS_RATIO).map(([id]) => id);
  const wrongSources = [...new Map(result.results.filter((r) => !r.correct).map((r) => questions.find((q) => q.id === r.id)!.source).map((s) => [s.url, s])).values()];
  return (
    <section aria-labelledby="result-heading" className="debrief" data-testid="assessment-result" data-passed={passed}>
      <h2 id="result-heading" tabIndex={-1} ref={headingRef}>
        {passed ? 'Passed' : 'Not passed yet'}: {Math.round(ratio * 100)}%
      </h2>
      <p>
        {result.score} of {result.total} correct. {passed ? 'Well done. Look at the topics below to keep improving.' : `You need ${Math.round(PASS_RATIO * 100)}% to pass. Focus on your weak areas, then retake it.`}
      </p>
      <h3>By topic</h3>
      <div className="table-wrap">
        <table data-testid="topic-breakdown">
          <thead>
            <tr>
              <th scope="col">Topic</th>
              <th scope="col">Correct</th>
            </tr>
          </thead>
          <tbody>
            {topics.map(([id, v]) => (
              <tr key={id}>
                <th scope="row">{findTopic(id)?.name ?? id}</th>
                <td data-label="Correct">
                  {v.correct} of {v.total}
                  {v.correct / v.total < PASS_RATIO ? ' (weak area)' : ''}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {weak.length > 0 && (
        <>
          <h3>Practise your weak areas</h3>
          <ul data-testid="weak-areas">
            {weak.map((id) => {
              const tp = findTopic(id);
              const items = [...lessonsInTopic(id).map((l) => ({ url: lessonPath(l), title: l.title })), ...practiceForTopic(id).map((d) => ({ url: d.url, title: d.title }))].slice(0, 4);
              return (
                <li key={id}>
                  <strong>{tp?.name ?? id}</strong>
                  {items.length > 0 && (
                    <>
                      :{' '}
                      {items.map((x, i) => (
                        <span key={x.url}>
                          {i > 0 && ' · '}
                          <Link to={x.url}>{x.title}</Link>
                        </span>
                      ))}
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
      {wrongSources.length > 0 && (
        <>
          <h3>Review the material behind your wrong answers</h3>
          <ul className="link-list">{wrongSources.map((s) => <li key={s.url}><Link to={s.url}>{s.title}</Link></li>)}</ul>
        </>
      )}
      <button type="button" className="btn btn--primary" onClick={onRetake} data-testid="assessment-retake">
        Start a shuffled attempt
      </button>{' '}
      <Link to="/assessments" className="btn">
        All assessments
      </Link>
      <span className="visually-hidden">{a.title}</span>
    </section>
  );
}
