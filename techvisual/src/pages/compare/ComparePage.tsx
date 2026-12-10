import { Card, LevelBadge, PageHeader } from '../../components/ui';
import { COMPARISONS, comparisonPath } from '../../data/comparisons';
import { COMPARE_PAGE } from '../../data/pages';
import { findTopic } from '../../data/topics';
import { useI18n } from '../../i18n/useI18n';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { pageTitle } from '../../seo/meta';

export default function ComparePage() {
  const { t } = useI18n();
  const crumbs = [{ name: t('nav.home'), path: '/' }, { name: t('nav.compare'), path: '/compare' }];
  useDocumentHead({ title: pageTitle(COMPARE_PAGE.title, t('site.name')), description: COMPARE_PAGE.description, path: '/compare', breadcrumbs: crumbs });
  return (
    <>
      <PageHeader title={COMPARE_PAGE.title} intro={<p>{COMPARE_PAGE.intro}</p>} crumbs={crumbs} />
      <ul className="card-grid" data-testid="comparison-list">
        {COMPARISONS.map((c) => (
          <Card headingLevel={2} key={c.id} to={comparisonPath(c.id)} title={c.title} summary={c.summary} eyebrow={findTopic(c.topic)?.name} meta={<LevelBadge level={c.level} />} testId={`compare-card-${c.id}`} />
        ))}
      </ul>
    </>
  );
}
