import { useParams } from 'react-router-dom';
import { LessonCard } from '../../components/LessonCard';
import { LevelBadge, PageHeader, PlannedBadge } from '../../components/ui';
import { RelatedPractice } from '../../components/RelatedPractice';
import { findTopic } from '../../data/topics';
import { useI18n } from '../../i18n/useI18n';
import { lessonsInTopic } from '../../lessons/registry';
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
  const lessons = lessonsInTopic(id);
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
      <section aria-labelledby="available-heading">
        <h2 id="available-heading">Available lessons</h2>
        {lessons.length ? (
          <ul className="card-grid">
            {lessons.map((l) => (
              <LessonCard key={l.id} lesson={l} />
            ))}
          </ul>
        ) : (
          <p data-testid="no-lessons">No lessons are published for this technology yet. The planned lessons below show what is coming.</p>
        )}
      </section>
      <RelatedPractice topic={id} />
      <section aria-labelledby="planned-heading">
        <h2 id="planned-heading">Planned lessons</h2>
        <p className="muted">These are on the roadmap and not written yet.</p>
        <ul className="planned-list" data-testid="planned-lessons">
          {topic.planned.map((pl) => (
            <li key={pl.title}>
              <span>{pl.title}</span> <LevelBadge level={pl.level} /> <PlannedBadge />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
