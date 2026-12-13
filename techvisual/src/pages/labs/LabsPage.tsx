import { CatalogueArt } from '../../components/CatalogueArt';
import { Link } from 'react-router-dom';
import { Card, LevelBadge, Minutes, PageHeader } from '../../components/ui';
import { LABS, labPath, PLANNED_LABS } from '../../data/labs';
import { LABS_PAGE } from '../../data/pages';
import { findTopic } from '../../data/topics';
import { useI18n } from '../../i18n/useI18n';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { isLabComplete } from '../../platform/progress/model';
import { useProgress } from '../../platform/progress/store';
import { pageTitle } from '../../seo/meta';

export default function LabsPage() {
  const { t } = useI18n();
  const progress = useProgress();
  const crumbs = [{ name: t('nav.home'), path: '/' }, { name: t('nav.labs'), path: '/labs' }];
  useDocumentHead({ title: pageTitle(LABS_PAGE.title, t('site.name')), description: LABS_PAGE.description, path: '/labs', breadcrumbs: crumbs });
  return (
    <>
      <PageHeader title={LABS_PAGE.title} intro={<p>{LABS_PAGE.intro}</p>} crumbs={crumbs} />
      <section><h2>Your first lab</h2><p>Open the Linux server and choose “Check which disk is full”. Read the Use% column to find the filesystem that needs attention.</p><Link className="btn" to={labPath('linux-server')}>Start the Linux server lab</Link></section>
      <h2 id="labs-available">Available labs</h2>
      <ul className="card-grid" data-testid="lab-list" aria-labelledby="labs-available">
        {LABS.map((l) => {
          const done = progress.labs[l.id]?.tasks.length ?? 0;
          return (
            <Card
              key={l.id}
              art={<CatalogueArt topic={l.topic} item={l.id} />}
              to={labPath(l.id)}
              title={l.title}
              summary={l.summary}
              eyebrow={findTopic(l.topic)?.name}
              testId={`lab-card-${l.id}`}
              meta={
                <>
                  <LevelBadge level={l.level} />
                  <Minutes minutes={l.minutes} />
                  <span className="meta-chip">{isLabComplete(progress, l.id) ? t('status.completed') : `${done} of ${l.tasks.length} tasks`}</span>
                </>
              }
            />
          );
        })}
      </ul>
      {PLANNED_LABS.length > 0 && (
        <>
          <h2>Planned labs</h2>
          <p className="muted">These labs are designed but not built yet.</p>
          <ul className="planned-list">
            {PLANNED_LABS.map((l) => (
              <li key={l.title}>
                <strong>{l.title}</strong> ({findTopic(l.topic)?.name}): {l.summary}
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
