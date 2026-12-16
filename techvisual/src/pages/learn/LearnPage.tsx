import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CatalogueArt } from '../../components/CatalogueArt';
import { DOMAINS, TOPICS } from '../../data/topics';
import { Card, PageHeader } from '../../components/ui';
import { useI18n } from '../../i18n/useI18n';
import { WorkshopCatalogue } from '../../lesson-kit/beginner/WorkshopCatalogue';
import { LESSONS, lessonsInTopic, sharedStructures } from '../../lessons/registry';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { pageTitle } from '../../seo/meta';
import { LEARN_PAGE } from '../../data/pages';

export default function LearnPage() {
  const { t } = useI18n();
  const { hash } = useLocation();
  useEffect(() => {
    if (hash.startsWith('#domain-')) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);
  useDocumentHead({ title: pageTitle(LEARN_PAGE.title, t('site.name')), description: LEARN_PAGE.description, path: '/learn' });
  return (
    <>
      <PageHeader
        title={LEARN_PAGE.title}
        intro={<>
          <p>{LEARN_PAGE.intro}</p>
          <p><Link className="study-link" to="/programming">Learn programming from the beginning</Link> · Python, JavaScript, TypeScript, Java and Rust</p>
          <p className="small muted">{t('learn.sharedLessons', { total: LESSONS.length, shared: sharedStructures.length })}</p>
        </>}
        crumbs={[{ name: t('nav.home'), path: '/' }, { name: t('nav.learn'), path: '/learn' }]}
      />

      {DOMAINS.map((d) => (
        <section key={d.id} aria-labelledby={`domain-${d.id}`}>
          <h2 id={`domain-${d.id}`}>{d.name}</h2>
          <ul className="card-grid">
            {TOPICS.filter((tp) => tp.domain === d.id).map((tp) => {
              const n = lessonsInTopic(tp.id).length;
              return (
                <Card
                  key={tp.id}
                  art={<CatalogueArt topic={tp.id} />}
                  to={`/learn/${tp.id}`}
                  title={tp.name}
                  summary={tp.summary}
                  testId={`topic-${tp.id}`}
                  meta={
                    <span className="meta-chip">
                      {n} {n === 1 ? 'lesson' : 'lessons'} available{tp.planned.length > 0 && ` · ${tp.planned.length} planned`}
                    </span>
                  }
                />
              );
            })}
          </ul>
        </section>
      ))}
      <WorkshopCatalogue />
    </>
  );
}
