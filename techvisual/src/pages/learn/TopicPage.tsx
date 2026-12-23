import { Link, useParams } from 'react-router-dom';
import { LevelBadge, PageHeader, PlannedBadge, ProgressBar } from '../../components/ui';
import { RelatedPractice } from '../../components/RelatedPractice';
import { useEffect } from 'react';
import { topicQuestions } from '../../data/firstSteps';
import { courseSteps, duration } from '../../data/journey';
import { finishedStudy } from '../../platform/progress/model';
import { useProgress, useProgressUpdate } from '../../platform/progress/store';
import { findTopic } from '../../data/topics';
import { useI18n } from '../../i18n/useI18n';
import { TOPIC_START } from '../../data/topicStart';
import { lessonPath } from '../../lessons/registry';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { pageTitle } from '../../seo/meta';
import NotFoundPage from '../NotFoundPage';
import { CourseSteps } from './CourseSteps';

export default function TopicPage() {
  const { topicId } = useParams();
  const topic = findTopic(topicId);
  if (!topic) return <NotFoundPage />;
  return <TopicView id={topic.id} />;
}

function TopicView({ id }: { id: string }) {
  const { t } = useI18n();
  const topic = findTopic(id)!;
  const steps = courseSteps(id);
  const start = TOPIC_START[id];
  const progress = useProgress();
  const update = useProgressUpdate();
  const isDone = (lesson: { id: string }) => finishedStudy(progress, lesson.id);
  const finished = steps.filter(step => isDone(step.lesson)).length;
  // Resume at the first gap, including background a later step relies on.
  const current = steps.findIndex(step => [...step.prep, step.lesson].some(l => !isDone(l)));
  const step = steps[current];
  const target = step && [...step.prep, step.lesson].find(l => !isDone(l));
  const begun = finished > 0 || steps.some(s => s.prep.some(isDone));
  const minutes = (lessons: { minutes: number }[]) => lessons.reduce((sum, l) => sum + l.minutes, 0);
  const background = steps.flatMap(s => s.prep);
  const begin = () => update(p => ({ ...p, studyTopic: id }));
  useEffect(() => {
    if (window.location.hash === '#practice') document.getElementById('practice')?.scrollIntoView();
  }, []);
  const crumbs = [
    { name: t('nav.home'), path: '/' },
    { name: t('nav.learn'), path: '/learn' },
    { name: topic.name, path: `/learn/${id}` },
  ];
  useDocumentHead({
    title: pageTitle(`${topic.name} lessons`, t('site.name')),
    description: `${topic.summary} Free interactive lessons with animated diagrams and simulations.`,
    path: `/learn/${id}`,
    breadcrumbs: crumbs,
    // A topic with no published lesson yet is a roadmap page only: do not index it.
    noindex: steps.length === 0,
  });
  return (
    <>
      <PageHeader title={topic.name} intro={<p>{topic.summary}</p>} crumbs={crumbs} />
      {id === 'programming' && <p><Link className="study-link" to="/programming">Choose a language and practise line by line</Link> · Python, JavaScript, TypeScript, Java and Rust</p>}
      {start && steps.length > 0 && (
        <section aria-labelledby="topic-start-heading" className="next-step" data-testid="topic-start">
          <h2 id="topic-start-heading">{!target ? 'All steps complete' : begun ? 'Continue here' : 'Start here'}</h2>
          <p>{topicQuestions[id]}</p>
          <p>{start.instruction}</p>
          <p className="course-size"><strong>{steps.length} steps · about {duration(minutes(steps.map(s => s.lesson)))}</strong>
            {background.length > 0 && <> · plus {background.length} background {background.length === 1 ? 'lesson' : 'lessons'}, {duration(minutes(background))}</>}</p>
          <ProgressBar value={finished / steps.length} label={`${topic.name} steps`} text={`${finished} of ${steps.length} steps complete`} />
          {target ? <>
            <Link className="btn btn--primary" to={lessonPath(target)} onClick={begin}>
              {begun ? 'Continue' : 'Start'} {target === step.lesson ? `Step ${current + 1} · ${target.title}` : `with ${target.title}`} →
            </Link>
            {target !== step.lesson && <p className="small">This background lesson prepares you for Step {current + 1}. Already know it? <Link to={lessonPath(step.lesson)} onClick={begin}>Go to Step {current + 1}</Link>.</p>}
          </> : <a className="btn btn--primary" href="#practice">Practise what you learned</a>}
          {topic.domain === 'computer-science' && (
            <p><Link className="study-link" to={`/career-paths/${id}`}>Follow the {topic.name} roadmap →</Link></p>
          )}
        </section>
      )}
      <section aria-labelledby="available-heading">
        <h2 id="available-heading">{steps.length ? `All ${steps.length} steps, in order` : 'Lessons'}</h2>
        {steps.length
          ? <CourseSteps steps={steps} parts={start?.parts} next={target && current} begin={begin} />
          : <p data-testid="no-lessons">No lessons are published for this technology yet. The planned lessons below show what is coming.</p>}
      </section>
      <div id="practice"><RelatedPractice topic={id} /><Link className="study-link" to="/learn">Choose another technology →</Link></div>
      {topic.planned.length > 0 && <section aria-labelledby="planned-heading">
        <h2 id="planned-heading">Planned lessons</h2>
        <p className="muted">These are on the roadmap and not written yet.</p>
        <ul className="planned-list" data-testid="planned-lessons">
          {topic.planned.map((pl) => (
            <li key={pl.title}>
              <span>{pl.title}</span> <LevelBadge level={pl.level} /> <PlannedBadge />
            </li>
          ))}
        </ul>
      </section>}
    </>
  );
}
