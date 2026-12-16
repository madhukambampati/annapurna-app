import { useState } from 'react';
import { CatalogueArt } from '../../components/CatalogueArt';
import { Link } from 'react-router-dom';
import { Card, LevelBadge, Minutes, PageHeader } from '../../components/ui';
import { COMMAND_LABS, hasCommandPractice } from '../../data/commandLabs';
import { LABS, labPath, PLANNED_LABS } from '../../data/labs';
import { LABS_PAGE } from '../../data/pages';
import { findTopic } from '../../data/topics';
import { useI18n } from '../../i18n/useI18n';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { isLabComplete } from '../../platform/progress/model';
import { useProgress } from '../../platform/progress/store';
import { pageTitle } from '../../seo/meta';
import '../../styles/commands.css';

export default function LabsPage() {
  const { t } = useI18n();
  const progress = useProgress();
  const [manualOnly, setManualOnly] = useState(false);
  const crumbs = [{ name: t('nav.home'), path: '/' }, { name: t('nav.labs'), path: '/labs' }];
  useDocumentHead({ title: pageTitle(LABS_PAGE.title, t('site.name')), description: LABS_PAGE.description, path: '/labs', breadcrumbs: crumbs });
  return (
    <>
      <PageHeader title={LABS_PAGE.title} intro={<p>{LABS_PAGE.intro}</p>} crumbs={crumbs} />
      <section>
        <h2>Your first lab</h2>
        <p>Can you bring a shop back online? Watch the Linux server recover, type the commands yourself, then handle a fresh storage alert.</p>
        <div className="lab__controls">
          <Link className="btn btn--primary" to="/labs/linux-server#watch">Watch the repair</Link>
          <Link className="btn" to={labPath('linux-server')}>Start the Linux server lab</Link>
        </div>
      </section>
      <h2 id="labs-available">Available labs</h2>
      <label className="cmd-filter">
        <input type="checkbox" checked={manualOnly} onChange={e => setManualOnly(e.target.checked)} />
        Show only labs with guided command practice ({COMMAND_LABS.length})
      </label>
      <ul className="card-grid" data-testid="lab-list" aria-labelledby="labs-available">
        {LABS.filter(l => !manualOnly || hasCommandPractice(l.id)).map((l) => {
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
                  {hasCommandPractice(l.id) && <span className="badge badge--ok">Command practice</span>}
                  <span className="meta-chip">{isLabComplete(progress, l.id) ? t('status.completed') : `${done} of ${l.tasks.length} tasks`}</span>
                </>
              }
            />
          );
        })}
      </ul>
      {!manualOnly && PLANNED_LABS.length > 0 && (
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
