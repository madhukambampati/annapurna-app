import { Link, useParams } from 'react-router-dom';
import { LessonCard } from '../../components/LessonCard';
import { LevelBadge, PageHeader, PlannedBadge } from '../../components/ui';
import { RelatedPractice } from '../../components/RelatedPractice';
import { useEffect } from 'react';
import { topicQuestions } from '../../data/firstSteps';
import { studySequence } from '../../data/journey';
import { finishedStudy } from '../../platform/progress/model';
import { useProgress, useProgressUpdate } from '../../platform/progress/store';
import { findTopic } from '../../data/topics';
import { useI18n } from '../../i18n/useI18n';
import { orderedTopicLessons } from '../../data/sequence';
import { TOPIC_START } from '../../data/topicStart';
import { findLesson, lessonPath } from '../../lessons/registry';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { pageTitle } from '../../seo/meta';
import NotFoundPage from '../NotFoundPage';

export default function TopicPage() {
  const { topicId } = useParams();
  const topic = findTopic(topicId);
  if (!topic) return <NotFoundPage />;
  return <TopicView id={topic.id} />;
}

function TopicView({ id }: { id: string }) {
  const { t } = useI18n();
  const topic = findTopic(id)!;
  const lessons = orderedTopicLessons(id);
  const start = TOPIC_START[id];
  const first = lessons[0];
  const progress = useProgress();
  const update = useProgressUpdate();
  const path = studySequence(id);
  const target = path.find(l => !finishedStudy(progress, l.id));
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
    noindex: lessons.length === 0,
  });
  return (
    <>
      <PageHeader title={topic.name} intro={<p>{topic.summary}</p>} crumbs={crumbs} />
      {id === 'programming' && <p><Link className="study-link" to="/programming">Choose a language and practise line by line</Link> · Python, JavaScript, TypeScript, Java and Rust</p>}
      {start && first && (
        <section aria-labelledby="topic-start-heading" className="next-step" data-testid="topic-start">
          <h2 id="topic-start-heading">{target ? 'Start here' : 'Topic lessons complete'}</h2>
          <p>{topicQuestions[id]}</p>
          <p>{start.instruction}</p>
          {target && target !== first && <p>
            <Link className="btn btn--primary" to={lessonPath(target)} onClick={begin}>{!lessons.includes(target) ? 'Learn the foundation' : 'Continue'} · {target.title} →</Link>
          </p>}
          <Link className={target === first ? 'btn btn--primary' : 'study-link'} onClick={begin} to={lessonPath(first)}>First lesson: {first.title}</Link>
          {topic.domain === 'computer-science' && (
            <p><Link className="study-link" to={`/career-paths/${id}`}>Follow the {topic.name} roadmap →</Link></p>
          )}
          {start.before.length > 0 && (
            <>
              <h3>Background lessons</h3>
              <ul className="link-list">{start.before.map((id) => {
                const lesson = findLesson(id)!;
                return <li key={id}><Link onClick={begin} to={lessonPath(lesson)}>{lesson.title}</Link></li>;
              })}</ul>
            </>
          )}

        </section>
      )}
      <section aria-labelledby="available-heading">
        <h2 id="available-heading">Lessons in learning order</h2>
        {lessons.length ? (
          <ul className="card-grid">
            {lessons.map((l) => (
              <LessonCard key={l.id} lesson={l} onOpen={begin} />
            ))}
          </ul>
        ) : (
          <p data-testid="no-lessons">No lessons are published for this technology yet. The planned lessons below show what is coming.</p>
        )}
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
