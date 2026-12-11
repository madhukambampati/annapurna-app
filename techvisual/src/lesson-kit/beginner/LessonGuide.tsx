import { useState } from 'react';
import type { LessonContent } from '../../content/schema';

const STEPS = [
  ['See', 'diagram', 'Watch the idea in motion'],
  ['Predict', 'lesson-prediction', 'Make a prediction'],
  ['Interact', 'experiment', 'Change one input'],
  ['Understand', 'explanation', 'Explain the result'],
  ['Practise', 'assignment', 'Try it yourself'],
  ['Break', 'breakIt', 'Introduce a failure'],
  ['Fix', 'troubleshooting', 'Check the cause and repair'],
  ['Validate', 'quiz', 'Check what you learned'],
] as const;

/** A direct route through each existing lesson’s own diagram and experiments. */
export function LessonGuide({ content }: { content: LessonContent }) {
  const [answer, setAnswer] = useState<number>();
  const question = content.quiz.find((entry) => entry.correct.length === 1);
  if (!question) return null;
  return (
    <section className="lesson-guide" aria-labelledby="lesson-guide-heading">
      <h2 id="lesson-guide-heading">Learn by doing</h2>
      <p>{content.problem.paragraphs[0]}</p>
      <nav aria-label="Guided lesson sequence">
        <ol className="lesson-guide__steps">
          {STEPS.map(([stage, section, caption]) => (
            <li key={stage}><a href={`#${section}`}><strong>{stage}</strong><span>{caption}</span></a></li>
          ))}
        </ol>
      </nav>
      <details id="lesson-prediction" className="lesson-deep-dive">
        <summary>Make a prediction before the experiment</summary>
        <p>{question.prompt}</p>
        <p className="small muted">Pick an option to think this through. The practice prompt is separate from your quiz score.</p>
        <div className="workshop-actions">
          {question.options.map((option, i) => <button key={option} type="button" className="btn" aria-pressed={answer === i} onClick={() => setAnswer(i)}>{option}</button>)}
        </div>
        {answer !== undefined && <p role="status">{question.explanation}</p>}
      </details>
    </section>
  );
}
