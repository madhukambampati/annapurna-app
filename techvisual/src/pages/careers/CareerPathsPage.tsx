import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../components/ui';
import { Icon } from '../../components/Icons';
import { PathPicker } from './PathPicker';
import { PathCard } from '../../components/PathCard';
import { CAREER_PATHS, pathTags } from '../../data/careers';
import { useI18n } from '../../i18n/useI18n';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { MAX_QUERY_LENGTH, search } from '../../platform/search/search';
import { pageTitle } from '../../seo/meta';
import { CAREER_PAGE } from '../../data/pages';
import { tracks } from '../../studio/paths';
import { bridges } from '../../studio/paths/bridges';
import './career-finder.css';

const interests = [
  { title: 'Computer Science', icon: 'cap', ids: ['data-structures', 'algorithms', 'quantum-computing'] },
  { title: 'Find mistakes', icon: 'test', ids: ['qa-engineer', 'qa-automation', 'ai-quality', 'etl-testing'] },
  { title: 'Build apps', icon: 'code', ids: ['frontend', 'backend', 'fullstack', 'mobile'] },
  { title: 'Keep services running', icon: 'server', ids: ['devops', 'cloud', 'aws', 'azure', 'platform', 'sre', 'network-engineer'] },
  { title: 'Work with AI', icon: 'ai', ids: ['ai-engineer', 'agentic-ai', 'ml-engineer', 'inference-engineering'] },
  { title: 'Understand data', icon: 'data', ids: ['data-scientist', 'data-analyst', 'data-engineer', 'database-engineer'] },
  { title: 'Protect information', icon: 'status', ids: ['security'] },
  { title: 'Solve customer problems', icon: 'profile', ids: ['business-analyst', 'fde', 'solutions-architect'] },
] as const;

// Use the shared matcher without downloading the full lesson search catalogue.
const roles = CAREER_PATHS.map(path => ({
  key: `path:${path.id}` as const, kind: 'path' as const,
  title: path.title, summary: path.summary, tags: [path.id, ...path.tools, ...pathTags(path)],
  url: '/career-paths/' + path.id,
}));

const specialties = tracks.map(track => ({
  key: `studio:track-${track.id}` as const, kind: 'studio' as const, title: track.title,
  summary: track.summary, tags: [track.id, ...track.modules], url: '/specializations/' + track.id,
}));

/** One illuminated mark per visible path. The result heading is the text alternative. */
function PathMeter({ count }: { count: number }) {
  return (
    <div className="finder-meter" aria-hidden="true">
      <svg viewBox="0 0 360 208" fill="none">
        <defs>
          <linearGradient id="finder-trace">
            <stop stopColor="#ffc657"/><stop offset=".5" stopColor="#56e6d3"/><stop offset="1" stopColor="#65cffd"/>
          </linearGradient>
          <radialGradient id="finder-glass" cx=".35" cy=".14" r=".9">
            <stop stopColor="#16767f"/><stop offset=".74" stopColor="#112e4a"/><stop offset="1" stopColor="#17405f"/>
          </radialGradient>
        </defs>
        <g stroke="url(#finder-trace)" strokeWidth="1.2">
          <g opacity=".43">
            <path d="M0 76h40l28-28h55M18 88h29l28-28h34M18 124h29l28 28h34M52 168h23l12-12h16"/>
            <path d="M360 136h-38l-28 28h-55M342 124h-29l-28 28h-34M342 88h-29l-28-28h-34M311 41h-23l-12 12h-21"/>
          </g>
          <g fill="#0f2040">
            {[[40,76],[18,124],[75,60],[52,168],[322,136],[342,88],[285,152],[311,41]].map(([x,y],i) =>
              <circle key={i} cx={x} cy={y} r="2.6"/>)}
          </g>
          <circle cx="180" cy="104" r="91" strokeOpacity=".26"/>
          <circle cx="180" cy="104" r="85" strokeOpacity=".6" strokeDasharray="2 7"/>
          <circle cx="180" cy="104" r="61" fill="url(#finder-glass)" />
          <circle cx="180" cy="104" r="56" strokeOpacity=".45"/>
        </g>
        {CAREER_PATHS.map((path, i) => (
          <path key={path.id} transform={`rotate(${i * 360 / CAREER_PATHS.length} 180 104)`}
            d="M180 27v9" fill="none" strokeLinecap="round" strokeWidth="5"
            className={i < count ? 'finder-mark finder-mark--lit' : 'finder-mark'} />
        ))}
      </svg>
      <div><strong>{count}</strong>{count === 1 ? 'path' : 'paths'}</div>
    </div>
  );
}

export default function CareerPathsPage() {
  const { t } = useI18n();
  const [group, select] = useState<typeof interests[number]>();
  const [query, setQuery] = useState('');
  const input = useRef<HTMLInputElement>(null);
  useDocumentHead({ title: pageTitle(CAREER_PAGE.title, t('site.name')), description: CAREER_PAGE.description, path: '/career-paths' });
  const choices = group ? group.ids.map(id => CAREER_PATHS.find(path => path.id === id)!) : CAREER_PATHS;
  const matches = query.trim()
    ? search(roles, query, {}, roles.length).flatMap(({ doc }) => choices.filter(p => doc.key === `path:${p.id}`))
    : choices;
  const extra = query.trim()
    ? search(specialties, query, {}, specialties.length).map(result => result.doc)
    : specialties;
  const related = tracks.filter(track => choices.some(path =>
    path.id === track.base || bridges[path.id]?.track === track.id));
  const foundTracks = extra.filter(doc => related.some(track => doc.key === 'studio:track-' + track.id));
  function clearSearch() {
    setQuery('');
    input.current?.focus();
  }
  return (
    <div className="career-finder">
      <nav aria-label={t('breadcrumb.label')} className="breadcrumbs">
        <ol>
          <li><Link to="/">{t('nav.home')}</Link></li>
          <li><span aria-current="page">{t('nav.careerPaths')}</span></li>
        </ol>
      </nav>
      <PageHeader title={CAREER_PAGE.title} intro={<p>Choose a role or a Computer Science course. Try a sample task and follow a step-by-step roadmap.
        {foundTracks.length > 0 && <> <a href="#engineering-specializations">Explore {foundTracks.length} {foundTracks.length === 1 ? 'specialization' : 'specializations'}</a></>}</p>}>
        <div className="finder-search">
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>
          </svg>
          <input ref={input} type="search" aria-label="Search career paths by role or tool"
            placeholder="Search roles, courses or tools" maxLength={MAX_QUERY_LENGTH} autoComplete="off"
            value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => { if (e.key === 'Escape') clearSearch(); }}/>
          {query && <button type="button" aria-label="Clear career search" onClick={clearSearch}>
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 4l12 12M4 16 16 4"/>
            </svg>
          </button>}
        </div>
        <PathMeter count={matches.length}/>
      </PageHeader>
      <PathPicker />
      <div role="group" aria-label="Choose an interest" className="interests">
        <button type="button" className="btn" aria-pressed={!group} onClick={() => select(undefined)}><Icon name="grid"/> All paths</button>
        {interests.map(interest => <button type="button" className="btn" key={interest.title} aria-pressed={group === interest} onClick={() => select(interest)}>
          <Icon name={interest.icon}/>{interest.title}
        </button>)}
      </div>
      <section aria-labelledby="focus-heading" className="path-section">
        <div className="finder-results">
          <h2 id="focus-heading" aria-live="polite" aria-atomic="true">{group ? group.title : query.trim() ? 'Matching paths' : 'All career paths'} <span>({matches.length})</span></h2>
          {(group || query) && <button type="button" className="btn" onClick={() => { select(undefined); clearSearch(); }}>Reset filters</button>}
        </div>
        {matches.length ? <ul className="path-grid">
          {matches.map(path => <PathCard key={path.id} path={path}/>)}
        </ul> : foundTracks.length ? <p>See the matching specializations below.</p> : <div className="finder-empty">
          <Icon name="path"/>
          <h3>No matching career paths</h3>
          <p>{group ? 'Choose All paths to search across every interest, or try a different role.' : 'Try a role like “Cloud Engineer” or a tool like “Playwright”.'}</p>
        </div>}
      </section>
      {foundTracks.length > 0 && <section className="finder-specialties" aria-labelledby="engineering-specializations">
        <h2 id="engineering-specializations">Engineering specializations ({foundTracks.length})</h2>
        <p>Go further with a guided set of labs, a workplace investigation and a capstone. These routes build on existing career paths and share completed activities.</p>
        <ul>{foundTracks.map(track => <li key={track.url}>
          <Link to={track.url}>{track.title} specialization</Link>
          <p>{track.summary}</p>
        </li>)}</ul>
      </section>}
    </div>
  );
}
