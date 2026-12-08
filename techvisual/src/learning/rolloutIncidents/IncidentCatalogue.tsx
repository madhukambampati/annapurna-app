import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/useI18n';
import { searchMatcher } from '../../lib/search';
import { LEARNING_PAGES } from '../catalogue';
import { loadLearning } from '../learningProgress';
import { useLearningHead } from '../useLearningHead';
import { INCIDENT_IDS, ROLLOUT_INCIDENTS } from './catalogue';

const CATEGORIES = ['kubernetes', 'testing', 'devops'] as const;
type Category = (typeof CATEGORIES)[number];

export default function IncidentCatalogue() {
  const { t } = useI18n();
  useLearningHead('troubleshooting');
  const [learning] = useState(loadLearning);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const matches = searchMatcher(query);
  const incidents: { page: keyof typeof LEARNING_PAGES; category: Category; completed?: boolean }[] = [
    ...INCIDENT_IDS.map((id) => ({
      page: ROLLOUT_INCIDENTS[id].page,
      category: 'kubernetes' as const,
      completed: learning.rolloutIncidents?.includes(id),
    })),
    { page: 'terminal', category: 'kubernetes' },
    { page: 'canary', category: 'devops', completed: learning.rollout },
    { page: 'incident', category: 'testing', completed: learning.incident },
    { page: 'flakyCheckout', category: 'testing', completed: learning.flake },
  ];
  const filtered = incidents.filter((incident) => {
    if (category && incident.category !== category) return false;
    const page = LEARNING_PAGES[incident.page];
    return matches(t(page.title), t(page.description), t(`category.${incident.category}`));
  });

  return <article className="lesson">
    <h1>{t('nav.troubleshooting')}</h1>
    <p>{t('troubleshooting.description')}</p>
    <div className="platform-search">
      <label>{t('troubleshooting.search')} <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      <label>{t('home.filter')} <select value={category} onChange={(event) => setCategory(event.target.value)}>
        <option value="">{t('home.all')}</option>
        {CATEGORIES.map((id) => <option key={id} value={id}>{t(`category.${id}`)}</option>)}
      </select></label>
    </div>
    {filtered.length === 0 && <p role="status">{t('troubleshooting.empty')}</p>}
    <ul className="lesson-grid">
      {filtered.map((incident) => {
        const page = LEARNING_PAGES[incident.page];
        return <li key={incident.page} className="lesson-card">
          <p className="lesson-card__category">{t(`category.${incident.category}`)}</p>
          <h2 className="lesson-card__title"><Link className="lesson-card__link" to={page.path}>{t(page.title)}</Link></h2>
          <p className="lesson-card__summary">{t(page.description)}</p>
          {incident.completed && <p>{t('status.completed')}</p>}
        </li>;
      })}
    </ul>
  </article>;
}
