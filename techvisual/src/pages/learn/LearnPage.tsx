import { DOMAINS, TOPICS } from '../../data/topics';
import { Card, PageHeader } from '../../components/ui';
import { useI18n } from '../../i18n/useI18n';
import { PILOT_LESSONS } from '../../lesson-kit/beginner/pilots';
import { findLesson, lessonPath, lessonsInTopic } from '../../lessons/registry';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { pageTitle } from '../../seo/meta';
import { LEARN_PAGE } from '../../data/pages';

export default function LearnPage() {
  const { t } = useI18n();
  useDocumentHead({ title: pageTitle(LEARN_PAGE.title, t('site.name')), description: LEARN_PAGE.description, path: '/learn' });
  return (
    <>
      <PageHeader title={LEARN_PAGE.title} intro={<p>{LEARN_PAGE.intro}</p>} crumbs={[{ name: t('nav.home'), path: '/' }, { name: t('nav.learn'), path: '/learn' }]} />
      <section aria-labelledby="visual-workshops-heading">
        <h2 id="visual-workshops-heading">Start with a visual workshop</h2>
        <p>New to tech? Start with values and loops, then explore how websites, data and AI systems work.</p>
        <ul className="card-grid card-grid--compact">
          {PILOT_LESSONS.map((id) => {
            const lesson = findLesson(id)!;
            return <Card key={id} to={lessonPath(lesson)} title={lesson.title} />;
          })}
        </ul>
      </section>
      {DOMAINS.map((d) => (
        <section key={d.id} aria-labelledby={`domain-${d.id}`}>
          <h2 id={`domain-${d.id}`}>{d.name}</h2>
          <ul className="card-grid">
            {TOPICS.filter((tp) => tp.domain === d.id).map((tp) => {
              const n = lessonsInTopic(tp.id).length;
              return (
                <Card
                  key={tp.id}
                  to={`/learn/${tp.id}`}
                  title={tp.name}
                  summary={tp.summary}
                  testId={`topic-${tp.id}`}
                  meta={
                    <span className="meta-chip">
                      {n} {n === 1 ? 'lesson' : 'lessons'} available · {tp.planned.length} planned
                    </span>
                  }
                />
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
