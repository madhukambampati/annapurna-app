import { LessonCard } from '../../components/LessonCard';
import { findLesson } from '../../lessons/registry';
import { PILOT_LESSONS } from './pilots';

export function WorkshopCatalogue() {
  return (
    <section aria-labelledby="visual-workshops-heading">
      <h2 id="visual-workshops-heading">Start with a visual workshop</h2>
      <p>Start with values and loops if you’re new to coding. Each of these ten workshops takes you through eight guided steps, from a first prediction to repairing a failure and checking your understanding.</p>
      <ul className="card-grid card-grid--compact">
        {PILOT_LESSONS.map((id) => <LessonCard key={id} lesson={findLesson(id)!} showTopic />)}
      </ul>
    </section>
  );
}
