import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import comparisons from '../../content/comparisons/en.json';
import { useI18n } from '../i18n/useI18n';
import { searchMatcher } from '../lib/search';
import NotFoundPage from '../pages/NotFoundPage';
import { COMPARISON_IDS, LEARNING_PAGES } from './catalogue';
import { useLearningHead } from './useLearningHead';

export function ComparisonCatalogue() {
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  useLearningHead('comparisons');
  const matchesQuery = searchMatcher(query);
  const matches = COMPARISON_IDS.filter((id) => {
    const page = LEARNING_PAGES[id];
    return matchesQuery(t(page.title), t(page.description));
  });
  return <article className="lesson">
    <h1>{t('comparison.title')}</h1>
    <p>{t('comparison.description')}</p>
    <label>{t('comparison.search')} <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
    <ul className="roadmap-list">
      {matches.map((id) => <li key={id}>
        <Link to={LEARNING_PAGES[id].path}>{t(LEARNING_PAGES[id].title)}</Link>
        <p>{t(LEARNING_PAGES[id].description)}</p>
      </li>)}
    </ul>
    {matches.length === 0 && <p role="status">{t('home.noResults')}</p>}
  </article>;
}

export default function ComparisonPage() {
  const { comparison } = useParams();
  const id = COMPARISON_IDS.find((item) => item === comparison);
  return id ? <Comparison id={id} /> : <NotFoundPage />;
}

function Comparison({ id }: { id: typeof COMPARISON_IDS[number] }) {
  const { t } = useI18n();
  useLearningHead(id);
  const content = comparisons[id];
  return <article className="lesson">
    <Link className="back-link" to={LEARNING_PAGES.comparisons.path}>← {t('comparison.title')}</Link>
    <h1>{t(LEARNING_PAGES[id].title)}</h1>
    <p>{t(LEARNING_PAGES[id].description)}</p>
    <div className="lesson-grid">
      {content.options.map((option) => <section className="lesson-card" key={option.name}>
        <h2>{option.name}</h2>
        <ol aria-label={t('comparison.flow')}>
          {option.flow.map((step) => <li key={step}>{step}</li>)}
        </ol>
        <p>{option.purpose}</p>
        <dl>
          <dt>{t('comparison.strength')}</dt><dd>{option.strength}</dd>
          <dt>{t('comparison.limit')}</dt><dd>{option.limit}</dd>
        </dl>
      </section>)}
    </div>
    <h2>{t('comparison.decision')}</h2>
    <p>{content.decision}</p>
    <h2>{t('comparison.interview')}</h2>
    <details><summary>{content.question}</summary><p>{content.answer}</p></details>
    <h2>{t('comparison.references')}</h2>
    <ul>{content.references.map(({ label, url }) => <li key={url}><a href={url}>{label}</a></li>)}</ul>
  </article>;
}
