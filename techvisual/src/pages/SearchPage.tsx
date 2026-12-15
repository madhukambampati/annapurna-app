import { useId } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader, LevelBadge } from '../components/ui';
import { CATALOG } from '../data/catalog';
import { TOPICS } from '../data/topics';
import { LEVELS, type ItemKind, type Level } from '../data/types';
import { useI18n } from '../i18n/useI18n';
import { useDocumentHead } from '../lib/useDocumentHead';
import { searchWithSuggestion, MAX_QUERY_LENGTH } from '../platform/search/search';
import { pageTitle } from '../seo/meta';
import { SEARCH_PAGE } from '../data/pages';

const KINDS: readonly ItemKind[] = ['lesson', 'topic', 'path', 'lab', 'scenario', 'project', 'compare', 'interview', 'assessment', 'workplace'];

export default function SearchPage() {
  const { t } = useI18n();
  const [params, setParams] = useSearchParams();
  const q = (params.get('q') ?? '').slice(0, MAX_QUERY_LENGTH);
  const kind = KINDS.find((k) => k === params.get('type'));
  const level = LEVELS.find((l) => l === params.get('level'));
  const topic = TOPICS.find((tp) => tp.id === params.get('topic'))?.id;
  const ids = { q: useId(), kind: useId(), level: useId(), topic: useId() };
  useDocumentHead({ title: pageTitle(SEARCH_PAGE.title, t('site.name')), description: SEARCH_PAGE.description, path: '/search', noindex: true });

  const set = (key: string, value: string) => {
    // A second keystroke can arrive before the router renders its last update.
    // Read the URL it just committed so accepting a correction keeps every filter.
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  const active = q || kind || level || topic;
  const { hits, suggestion } = active
    ? searchWithSuggestion(CATALOG, q, { kinds: kind ? [kind] : undefined, levels: level ? [level as Level] : undefined, topic })
    : { hits: [], suggestion: undefined };

  return (
    <>
      <PageHeader title={SEARCH_PAGE.title} intro={<p>{SEARCH_PAGE.intro}</p>} />
      <div className="search-form" role="search" aria-label={t('search.catalogue')}>
        <div className="field">
          <label htmlFor={ids.q}>{t('search.label')}</label>
          <input id={ids.q} type="search" value={q} maxLength={MAX_QUERY_LENGTH} onChange={(e) => set('q', e.target.value)} placeholder={t('search.placeholder')} data-testid="search-input" />
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor={ids.kind}>{t('search.filterKind')}</label>
            <select id={ids.kind} value={kind ?? ''} onChange={(e) => set('type', e.target.value)} data-testid="search-kind">
              <option value="">{t('search.any')}</option>
              {KINDS.map((k) => <option key={k} value={k}>{t(`kind.${k}`)}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor={ids.level}>{t('search.filterLevel')}</label>
            <select id={ids.level} value={level ?? ''} onChange={(e) => set('level', e.target.value)} data-testid="search-level">
              <option value="">{t('search.any')}</option>
              {LEVELS.map((l) => <option key={l} value={l}>{t(`level.${l}`)}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor={ids.topic}>{t('search.filterTopic')}</label>
            <select id={ids.topic} value={topic ?? ''} onChange={(e) => set('topic', e.target.value)} data-testid="search-topic">
              <option value="">{t('search.any')}</option>
              {TOPICS.map((tp) => <option key={tp.id} value={tp.id}>{tp.name}</option>)}
            </select>
          </div>
        </div>
      </div>
      {active && (
        <section aria-live="polite" aria-labelledby="results-heading">
          <h2 id="results-heading">{t('search.results', { count: hits.length })}</h2>
          {suggestion && (
            <p><button type="button" className="btn" data-testid="search-suggestion" onClick={() => set('q', suggestion)}>
              {t('search.didYouMean', { query: suggestion })}
            </button></p>
          )}
          {hits.length === 0 ? (
            <p data-testid="search-empty">{t('search.noResults', { query: q })}</p>
          ) : (
            <ul className="search-results" data-testid="search-results">
              {hits.map(({ doc }) => (
                <li key={doc.key}>
                  <span className="badge badge--kind">{t(`kind.${doc.kind}`)}</span>{' '}
                  <Link to={doc.url}>{doc.title}</Link> {doc.level && <LevelBadge level={doc.level} />}
                  <p className="muted">{doc.summary}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </>
  );
}
