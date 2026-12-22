import { Link } from 'react-router-dom';
import { Card, LevelBadge, Minutes, PageHeader } from '../../components/ui';
import { TROUBLESHOOTING_PAGE } from '../../data/pages';
import { SCENARIOS, scenarioPath } from '../../data/scenarios';
import { TOPICS } from '../../data/topics';
import { useI18n } from '../../i18n/useI18n';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { useProgress } from '../../platform/progress/store';
import { pageTitle } from '../../seo/meta';

/** Topics that have scenarios, in catalogue order. */
const SCENARIO_TOPICS = TOPICS.filter((t) => SCENARIOS.some((s) => s.topic === t.id));

export default function TroubleshootingPage() {
  const { t } = useI18n();
  const progress = useProgress();
  const crumbs = [{ name: t('nav.home'), path: '/' }, { name: t('nav.troubleshooting'), path: '/troubleshooting' }];
  useDocumentHead({ title: pageTitle(TROUBLESHOOTING_PAGE.title, t('site.name')), description: TROUBLESHOOTING_PAGE.description, path: '/troubleshooting', breadcrumbs: crumbs });
  const solved = SCENARIOS.filter((s) => progress.scenarios[s.id]).length;
  return (
    <>
      <PageHeader title={TROUBLESHOOTING_PAGE.title} intro={<p>{TROUBLESHOOTING_PAGE.intro}</p>} crumbs={crumbs}>
        <p className="meta-chip" data-testid="scenario-progress">
          {solved} of {SCENARIOS.length} scenarios solved
        </p>
      </PageHeader>
      <p><Link to="/engineering#cases">Investigate an engineering incident</Link></p>
      <nav aria-label="Scenario topics" className="chip-list chip-list--links">
        {SCENARIO_TOPICS.map((tp) => (
          <a key={tp.id} href={`#topic-${tp.id}`}>
            {tp.name}
          </a>
        ))}
      </nav>
      {SCENARIO_TOPICS.map((tp) => (
        <section key={tp.id} aria-labelledby={`topic-${tp.id}`}>
          <h2 id={`topic-${tp.id}`}>{tp.name}</h2>
          <ul className="card-grid" data-testid={`scenarios-${tp.id}`}>
            {SCENARIOS.filter((s) => s.topic === tp.id).map((s) => (
              <Card
                key={s.id}
                to={scenarioPath(s)}
                title={s.title}
                summary={s.summary}
                testId={`scenario-card-${s.id}`}
                meta={
                  <>
                    <LevelBadge level={s.level} />
                    <Minutes minutes={s.minutes} />
                    {progress.scenarios[s.id] && <span className="meta-chip">Solved</span>}
                  </>
                }
              />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
