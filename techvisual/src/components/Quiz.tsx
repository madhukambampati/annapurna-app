import { useEffect, useId, useRef, useState } from 'react';
import { gradeQuiz, isMulti, optionOrder, selectOption, type Answers, type QuizQuestion, type QuizResult } from '../platform/quiz/quiz';

const MULTI_HINT = /(?:\s+\(select all that apply\.?\)|\s+select all that apply\.?)\s*$/i;

/**
 * Multiple-choice quiz. The learner answers every question, submits, and then
 * sees which answers were right with an explanation for each. Retrying clears
 * the answers. `onGraded` receives the result (used to record progress).
 */
export function Quiz({
  questions, onGraded, onRetry, focusOnStart = false, testId = 'quiz', submitLabel = 'Check answers',
}: {
  questions: readonly QuizQuestion[];
  onGraded?: (r: QuizResult) => void;
  onRetry?: () => void;
  focusOnStart?: boolean;
  testId?: string;
  submitLabel?: string;
}) {
  const [answers, setAnswers] = useState<Answers>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const baseId = useId();
  const remainingId = `${baseId}-remaining`;
  const unanswered = questions.filter((q) => !(answers[q.id]?.length)).length;

  const firstChoice = useRef<HTMLInputElement>(null);
  const retrying = useRef(false);
  useEffect(() => {
    // An inline lesson quiz should never take focus on a normal page visit.
    if (result || (!focusOnStart && !retrying.current)) return;
    retrying.current = false;
    firstChoice.current?.focus({ preventScroll: true });
    firstChoice.current?.scrollIntoView?.({ block: 'center' });
  }, [focusOnStart, result]);

  const retry = () => {
    retrying.current = true;
    setAnswers({});
    setResult(null);
    onRetry?.();
  };

  const submit = () => {
    const r = gradeQuiz(questions, answers);
    setResult(r);
    onGraded?.(r);
  };

  return (
    <div className="quiz" data-testid={testId}>
      <ol className="quiz__list">
        {questions.map((q, qi) => {
          const res = result?.results.find((r) => r.id === q.id);
          const name = `${baseId}-${q.id}`;
          const multi = isMulti(q);
          return (
            <li key={q.id} className={`quiz__q${res ? (res.correct ? ' quiz__q--right' : ' quiz__q--wrong') : ''}`} data-testid={`quiz-q-${qi}`}>
              <fieldset disabled={!!result}>
                <legend>
                  {multi ? q.prompt.replace(MULTI_HINT, '') : q.prompt}
                  {multi && <span className="quiz__hint"> (select all that apply)</span>}
                </legend>
                {q.context && <pre className="quiz__context">{q.context.join('\n')}</pre>}
                {optionOrder(q).map((oi, position) => {
                  const opt = q.options[oi]!;
                  const checked = answers[q.id]?.includes(oi) ?? false;
                  const isCorrect = q.correct.includes(oi);
                  return (
                    <label key={oi} className={`quiz__opt${result && isCorrect ? ' quiz__opt--correct' : ''}${result && checked && !isCorrect ? ' quiz__opt--chosen-wrong' : ''}`}>
                      <input
                        ref={qi === 0 && position === 0 ? firstChoice : undefined}
                        type={multi ? 'checkbox' : 'radio'}
                        name={name}
                        checked={checked}
                        onChange={() => setAnswers((a) => selectOption(a, q, oi))}
                        data-testid={`quiz-q-${qi}-opt-${oi}`}
                      />
                      <span>{opt}</span>
                      {result && isCorrect && <span className="quiz__mark"> — correct answer</span>}
                      {result && checked && !isCorrect && <span className="quiz__mark"> — your answer</span>}
                    </label>
                  );
                })}
              </fieldset>
              {res && (
                <p className="quiz__explanation" role="note">
                  <strong>{res.correct ? 'Correct. ' : 'Not quite. '}</strong>
                  {q.explanation}
                </p>
              )}
            </li>
          );
        })}
      </ol>
      {result ? (
        <div className="quiz__result" role="status" data-testid={`${testId}-result`} data-score={result.score} data-total={result.total}>
          <p>
            <strong>
              You scored {result.score} out of {result.total}.
            </strong>{' '}
            {result.score === result.total ? 'Excellent: every answer is right.' : 'Read the explanations, then try again.'}
          </p>
          <button type="button" className="btn" onClick={retry} data-testid={`${testId}-retry`}>
            Try again
          </button>
        </div>
      ) : (
        <div className="quiz__actions">
          <button type="button" className="btn btn--primary" onClick={submit} disabled={unanswered > 0}
            aria-describedby={unanswered > 0 ? remainingId : undefined} data-testid={`${testId}-submit`}>
            {submitLabel}
          </button>
          {unanswered > 0 && <span id={remainingId} className="muted">{unanswered} question{unanswered === 1 ? '' : 's'} left to answer</span>}
        </div>
      )}
    </div>
  );
}
