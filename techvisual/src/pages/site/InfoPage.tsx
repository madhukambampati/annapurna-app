import type { ReactNode } from 'react';
import { PageHeader } from '../../components/ui';
import type { Section } from '../../data/site';
import { useI18n } from '../../i18n/useI18n';
import type { MessageKey } from '../../i18n/messages';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { pageTitle } from '../../seo/meta';

/** A plain text page: title, intro and sections, plus optional extra content. */
export function InfoPage({
  page, path, navLabel, afterIntro, children,
}: {
  page: { title: string; description: string; intro: string; sections: readonly Section[] };
  path: string;
  navLabel: MessageKey;
  afterIntro?: ReactNode;
  children?: ReactNode;
}) {
  const { t } = useI18n();
  const crumbs = [{ name: t('nav.home'), path: '/' }, { name: t(navLabel), path }];
  useDocumentHead({ title: pageTitle(page.title, t('site.name')), description: page.description, path, breadcrumbs: crumbs });
  return (
    <article className="info-page" data-testid="info-page">
      <PageHeader title={page.title} intro={<p>{page.intro}</p>} crumbs={crumbs} />
      {afterIntro}
      {page.sections.map((s) => (
        <section key={s.heading} id={s.id} tabIndex={s.id ? -1 : undefined}>
          <h2>{s.heading}</h2>
          {s.paragraphs.map((p) => <p key={p}>{p}</p>)}
          {s.list && <ul>{s.list.map((x) => <li key={x}>{x}</li>)}</ul>}
        </section>
      ))}
      {children}
    </article>
  );
}
