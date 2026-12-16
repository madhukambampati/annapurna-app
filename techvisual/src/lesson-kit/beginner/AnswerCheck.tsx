import { useDraftState } from '../../lib/useLessonDraft';
import type { Check } from './types';

export function AnswerCheck({ question, onSolved, onRetry, reveal = false, draftKey = '', restoreCorrect = true }: {
  question: Check;
  onSolved?: () => void;
  onRetry?: () => void;
  reveal?: boolean;
  draftKey?: string;
  restoreCorrect?: boolean;
}) {
  const [selected, setSelected] = useDraftState<number | undefined>(draftKey, undefined, raw => {
    if (typeof raw !== 'number' || !Number.isInteger(raw) || raw < 0 || raw >= question.options.length) return;
    // Feedback may be restored, but selecting an answer is the only way to earn credit.
    if (raw === question.correct && !restoreCorrect) return;
    return raw;
  });
  const correct = selected === question.correct;
  const showAnswer = selected !== undefined && (reveal || correct);

  return (
    <fieldset className="workshop-check">
      <legend>{question.question}</legend>
      {question.options.map((option, i) => (
        <button className="btn" type="button" data-verdict={showAnswer && i === question.correct ? 'correct' : selected === i ? 'retry' : undefined} aria-pressed={selected === i} key={option} onClick={() => {
          setSelected(i);
          if (i === question.correct) onSolved?.();
          else onRetry?.();
        }}>
          {selected === i && <span aria-hidden="true">{correct ? '✓ ' : '× '}</span>}{option}{showAnswer && i === question.correct && <span className="workshop-option-note">Correct answer</span>}
        </button>
      ))}
      {selected !== undefined && (
        <p className="workshop-feedback" role="status" data-testid="workshop-answer">
          <strong>{correct ? 'Correct. ' : 'Not quite. '}</strong>
          {correct ? question.reason : question.hints?.[selected] || (reveal ? '' : 'Check what changed in the scene and try again.')}
          {!correct && reveal && <> {question.reason}</>}
        </p>
      )}
    </fieldset>
  );
}
