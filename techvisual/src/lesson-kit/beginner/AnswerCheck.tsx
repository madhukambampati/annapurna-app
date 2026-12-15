import { useState } from 'react';
import type { Check } from './types';

export function AnswerCheck({ question, onSolved, onRetry, reveal = false }: { question: Check; onSolved?: () => void; onRetry?: () => void; reveal?: boolean }) {
  const [selected, setSelected] = useState<number>();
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
