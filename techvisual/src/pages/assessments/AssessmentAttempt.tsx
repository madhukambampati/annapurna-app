import { lazy } from '../../lib/lazy';
import { Suspense, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Quiz } from '../../components/Quiz';
import type { Assessment } from '../../data/assessments';
import { drawQuestions, type BankQuestion } from '../../data/assessmentBank';
import { findTopic } from '../../data/topics';
import { PASS_RATIO } from '../../platform/progress/gamification';
import { addAssessment } from '../../platform/progress/model';
import { useProgressUpdate } from '../../platform/progress/store';
import type { QuizResult } from '../../platform/quiz/quiz';

const PracticeLinks = lazy(() => import('./PracticeLinks'));

export default function AssessmentAttempt({ a, seed, onRetake }: { a: Assessment; seed: number; onRetake: () => void }) {
  const update = useProgressUpdate();
  const [result, setResult] = useState<QuizResult | null>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const questions = useMemo(() => drawQuestions(a, seed), [a, seed]);

  const onGraded = (r: QuizResult) => {
    setResult(r);
    update((p) => addAssessment(p, { id: a.id, at: new Date().toISOString(), score: r.score, total: r.total, byTopic: r.byTopic }, new Date()));
    requestAnimationFrame(() => resultRef.current?.focus());
  };

  return (
    <>
      <Quiz questions={questions} onGraded={onGraded} onRetry={() => setResult(null)}
        focusOnStart testId="assessment-quiz" submitLabel="Submit and score" />
      {result && <Results a={a} result={result} questions={questions} headingRef={resultRef} onRetake={onRetake} />}
    </>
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
          <Suspense fallback={<p role="status">Loading practice links…</p>}>
            <PracticeLinks weak={weak} />
          </Suspense>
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
