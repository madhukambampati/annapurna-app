import { useState } from 'react';
import { CatalogueArt } from '../../components/CatalogueArt';
import { Link } from 'react-router-dom';
import { Card, LevelBadge, Minutes, PageHeader } from '../../components/ui';
import { hasCommandPractice } from '../../data/commandLabs';
import { LABS_BY_LEVEL, labPath, PLANNED_LABS } from '../../data/labs';
import { LABS_PAGE } from '../../data/pages';
import { findTopic } from '../../data/topics';
import { LEVELS } from '../../data/types';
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
  const [level, setLevel] = useState('');
  const atLevel = LABS_BY_LEVEL.filter(lab => !level || lab.level === level);
  const commands = atLevel.filter(lab => hasCommandPractice(lab.id));
  const labs = manualOnly ? commands : atLevel;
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
          <Link className="btn" to="/labs/linux-server#guided">Try guided practice</Link>
        </div>
      </section>
      <p className="notice">Practise payment failures, agent evaluations and incident response in the <Link to="/engineering">engineering studio</Link>.</p>
      <h2 id="labs-available">Available labs</h2>
      <div className="button-row">
        <div className="field">
          <label htmlFor="lab-level">Difficulty</label>
          <select id="lab-level" value={level} onChange={event => setLevel(event.target.value)}>
            <option value="">All levels · beginners first</option>
            {LEVELS.map(value => <option key={value} value={value}>{t(`level.${value}`)}</option>)}
          </select>
        </div>
        <p role="status" aria-atomic="true">{labs.length} of {LABS_BY_LEVEL.length} labs</p>
      </div>
      <label className="cmd-filter">
        <input type="checkbox" checked={manualOnly} onChange={e => setManualOnly(e.target.checked)} />
        Show only labs with guided command practice ({commands.length})
      </label>
      {labs.length === 0 && <p>No labs match both filters. Choose all levels or clear the command practice filter.</p>}
      <ul className="card-grid" data-testid="lab-list" aria-labelledby="labs-available">
        {labs.map((l) => {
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
      {!manualOnly && !level && PLANNED_LABS.length > 0 && (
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
