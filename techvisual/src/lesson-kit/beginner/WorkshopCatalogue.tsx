import { Link } from 'react-router-dom';
import { LESSON_SEQUENCE } from '../../data/sequence';
import { LessonCard } from '../../components/LessonCard';
import { findLesson, lessonPath } from '../../lessons/registry';
import { PILOT_LESSONS } from './pilots';

export function WorkshopCatalogue() {
  return (
    <>
    <nav aria-label="Coding foundations sequence">
      <h2>Learn to code in order</h2>
      <p>Follow one skill into the next, starting with your first variable.</p>
      <ol className="coding-rail">{LESSON_SEQUENCE.slice(0, 7).map(id => <li key={id}><Link to={lessonPath(findLesson(id)!)}>{findLesson(id)!.title}</Link></li>)}</ol>
    </nav>
    <section aria-labelledby="visual-workshops-heading">
      <h2 id="visual-workshops-heading">Start with a visual workshop</h2>
      <p>This featured tour samples different technologies. If you’re new to coding, start with values and loops. Each of these ten workshops takes you through eight guided steps, from a first prediction to repairing a failure and checking your understanding.</p>
      <ul className="card-grid card-grid--compact">
        {PILOT_LESSONS.map((id) => <LessonCard key={id} lesson={findLesson(id)!} showTopic />)}
      </ul>
    </section>
    </>
  );
}
