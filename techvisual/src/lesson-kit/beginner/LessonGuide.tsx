import { useMemo } from 'react';
import type { PanelModel } from '../model';
import { Link } from 'react-router-dom';
import type { LessonContent } from '../../content/schema';
import { AnswerCheck } from './AnswerCheck';
import { lessonPrediction } from './lessonPredictions';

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
export function LessonGuide({ lessonId, content, experiment }: { lessonId: string; content: LessonContent; experiment?: PanelModel }) {
  const question = useMemo(() => lessonPrediction(lessonId, content, experiment), [lessonId, content, experiment]);
  return (
    <section className="lesson-guide" aria-labelledby="lesson-guide-heading">
      <h2 id="lesson-guide-heading">Learn by doing</h2>
      <p>{content.problem.paragraphs[0]}</p>
      <p><Link className="btn btn--primary" to="#guided-practice">Start guided workshop</Link></p>
      <nav aria-label="Guided lesson sequence">
        <ol className="lesson-guide__steps">
          {STEPS.map(([stage, section, caption]) => (
            <li key={stage}><a href={`#${section}`}><strong>{stage}</strong><span>{caption}</span></a></li>
          ))}
        </ol>
      </nav>
      <details id="lesson-prediction" className="lesson-deep-dive">
        <summary>Make a prediction before the experiment</summary>
        <p className="small muted">Pick an option to think this through. The practice prompt is separate from your quiz score.</p>
        <AnswerCheck draftKey="prediction" key={lessonId} question={question} reveal />
      </details>
    </section>
  );
}
