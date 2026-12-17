import { useDraftState } from '../lib/useLessonDraft';
import { useEffect, useId, useRef, useState } from 'react';
import { PASS_RATIO } from '../platform/progress/gamification';
import { hashString, gradeQuiz, isMulti, optionOrder, selectOption, type Answers, type QuizQuestion, type QuizResult } from '../platform/quiz/quiz';

const MULTI_HINT = /(?:\s+\(select all that apply\.?\)|\s+select all that apply\.?)\s*$/i;

// Only restore selections for this exact question set and option order.
// A draft is never a grade, and assessments outside a lesson stay session-only.
function decodeAnswers(raw: unknown, questions: readonly QuizQuestion[]): Answers | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return;
  const answers: Answers = {};
  for (const q of questions) {
    const selected = (raw as Record<string, unknown>)[q.id];
    if (!Array.isArray(selected) || !selected.length || selected.length > (isMulti(q) ? q.options.length : 1)) continue;
    if (selected.every(v => Number.isInteger(v) && v >= 0 && v < q.options.length)) answers[q.id] = [...new Set<number>(selected)];
  }
  return Object.keys(answers).length ? answers : undefined;
}

/**
 * Multiple-choice quiz. The learner answers every question, submits, and then
 * sees which answers were right with an explanation for each. Retrying clears
 * the answers. `onGraded` receives the result (used to record progress).
 */
export function Quiz({
  questions, onGraded, onRetry, focusOnStart = false, testId = 'quiz', submitLabel = 'Check answers',
  requiredScore = Math.ceil(questions.length * PASS_RATIO), previouslyPassed = false,
}: {
  questions: readonly QuizQuestion[];
  /** Lessons supply their own cutoff. Assessments use the standard pass ratio. */
  requiredScore?: number;
  previouslyPassed?: boolean;
  onGraded?: (r: QuizResult) => void;
  onRetry?: () => void;
  focusOnStart?: boolean;
  testId?: string;
  submitLabel?: string;
}) {
  const version = hashString(JSON.stringify(questions.map(q => [q.id, q.prompt, q.options])));
  const [draft, setDraft] = useDraftState<Answers | undefined>('choices-' + version, undefined, raw => decodeAnswers(raw, questions));
  const answers = draft ?? {};
  const [result, setResult] = useState<QuizResult | null>(null);
  const passed = result && result.score >= requiredScore;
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
    setDraft(undefined);
    setResult(null);
    onRetry?.();
  };

  const submit = () => {
    const r = gradeQuiz(questions, answers);
    setResult(r);
    setDraft(undefined);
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
                  const checked = (res?.selected ?? answers[q.id])?.includes(oi) ?? false;
                  const isCorrect = q.correct.includes(oi);
                  return (
                    <label key={oi} className={`quiz__opt${result && isCorrect ? ' quiz__opt--correct' : ''}${result && checked && !isCorrect ? ' quiz__opt--chosen-wrong' : ''}`}>
                      <input
                        ref={qi === 0 && position === 0 ? firstChoice : undefined}
                        type={multi ? 'checkbox' : 'radio'}
                        name={name}
                        checked={checked}
                        onChange={() => {
                          const next = selectOption(answers, q, oi);
                          setDraft(Object.values(next).some(v => v.length) ? next : undefined);
                        }}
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
                  {res.selected.filter(i => !q.correct.includes(i)).map(i => (
                    <span key={i}>{q.optionFeedback?.[i] ?? `You chose “${q.options[i]}”.`}{' '}</span>
                  ))}
                  {!res.correct && !q.optionFeedback && q.correct.filter(i => !res.selected.includes(i)).map(i => (
                    <span key={i}>The answer needs “{q.options[i]}”.{' '}</span>
                  ))}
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
            {result.score === result.total ? 'Every answer is right.'
              : passed ? 'You passed. Review the feedback above for the questions you missed.'
              : previouslyPassed ? 'This practice score is below the pass mark. Your earlier pass still counts.'
              : `You need ${requiredScore} correct to pass. Review the feedback above, then try again.`}
          </p>
          <button type="button" className="btn" onClick={retry} data-testid={`${testId}-retry`}>
            {passed || previouslyPassed ? 'Practise again' : 'Try again'}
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
