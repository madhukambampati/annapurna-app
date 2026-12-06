import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BookmarkButton, ExternalLink, LevelBadge, PageHeader } from '../../components/ui';
import { COMPARISONS, comparisonPath, findComparison, type Comparison } from '../../data/comparisons';
import { findTopic } from '../../data/topics';
import { itemKey } from '../../data/types';
import { useI18n } from '../../i18n/useI18n';
import { findLesson, lessonPath } from '../../lessons/registry';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { visit } from '../../platform/progress/model';
import { useProgressUpdate } from '../../platform/progress/store';
import { pageTitle } from '../../seo/meta';
import NotFoundPage from '../NotFoundPage';

export default function ComparisonPage() {
  const { compareId } = useParams();
  const c = findComparison(compareId);
  if (!c) return <NotFoundPage />;
  return <ComparisonView key={c.id} c={c} />;
}

function ComparisonView({ c }: { c: Comparison }) {
  const { t } = useI18n();
  const update = useProgressUpdate();
  const [a, b] = c.options;
  const crumbs = [
    { name: t('nav.home'), path: '/' },
    { name: t('nav.compare'), path: '/compare' },
    { name: c.title, path: comparisonPath(c.id) },
  ];
  useDocumentHead({ title: pageTitle(c.title, t('site.name')), description: c.summary, path: comparisonPath(c.id), breadcrumbs: crumbs, type: 'article' });
  useEffect(() => update((p) => visit(p, itemKey('compare', c.id), new Date())), [c.id, update]);
  const others = COMPARISONS.filter((x) => x.id !== c.id && x.topic === c.topic).slice(0, 3);

  return (
    <article className="comparison" data-testid="comparison" data-compare={c.id}>
      <PageHeader title={c.title} eyebrow={`Comparison · ${findTopic(c.topic)?.name ?? ''}`} crumbs={crumbs} intro={c.intro.map((p) => <p key={p}>{p}</p>)}>
        <div className="lesson__meta">
          <LevelBadge level={c.level} />
          <BookmarkButton itemKey={itemKey('compare', c.id)} label={c.title} />
        </div>
      </PageHeader>

      <section aria-labelledby="table-heading">
        <h2 id="table-heading">Side by side</h2>
        <div className="table-wrap">
          <table data-testid="comparison-table">
            <thead>
              <tr>
                <th scope="col">Criterion</th>
                <th scope="col">{a}</th>
                <th scope="col">{b}</th>
              </tr>
            </thead>
            <tbody>
              {c.rows.map((r) => (
                <tr key={r.criterion}>
                  <th scope="row">{r.criterion}</th>
                  <td data-label={a}>{r.a}</td>
                  <td data-label={b}>{r.b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="choose-heading" className="choose-grid">
        <h2 id="choose-heading">Which should you choose?</h2>
        <div>
          <h3>Choose {a} when</h3>
          <ul>{c.chooseA.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
        <div>
          <h3>Choose {b} when</h3>
          <ul>{c.chooseB.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      </section>

      <section aria-labelledby="myths-heading">
        <h2 id="myths-heading">Common misunderstandings</h2>
        <ul>{c.myths.map((x) => <li key={x}>{x}</li>)}</ul>
      </section>

      {c.lessons.length > 0 && (
        <section aria-labelledby="lessons-heading">
          <h2 id="lessons-heading">Related lessons</h2>
          <ul className="link-list">
            {c.lessons.map((id) => {
              const l = findLesson(id)!;
              return <li key={id}><Link to={lessonPath(l)}>{l.title}</Link></li>;
            })}
          </ul>
        </section>
      )}

      <section aria-labelledby="refs-heading">
        <h2 id="refs-heading">Official references</h2>
        <ul>{c.references.map((r) => <li key={r.url}><ExternalLink href={r.url}>{r.title}</ExternalLink></li>)}</ul>
      </section>

      {others.length > 0 && (
        <section aria-labelledby="more-heading">
          <h2 id="more-heading">More comparisons</h2>
          <ul className="link-list">{others.map((o) => <li key={o.id}><Link to={comparisonPath(o.id)}>{o.title}</Link></li>)}</ul>
        </section>
      )}
      <p>
        <Link to="/compare">All comparisons</Link>
      </p>
    </article>
  );
}
