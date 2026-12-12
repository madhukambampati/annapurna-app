import { useState } from 'react';
import { PageHeader } from '../../components/ui';
import { PathCard } from '../../components/PathCard';
import { CAREER_PATHS } from '../../data/careers';
import { useI18n } from '../../i18n/useI18n';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { pageTitle } from '../../seo/meta';
import { CAREER_PAGE } from '../../data/pages';

const interests = [
  { title: 'Find mistakes', ids: ['qa-engineer', 'qa-automation', 'ai-quality', 'etl-testing'] },
  { title: 'Build apps', ids: ['frontend', 'backend', 'fullstack', 'mobile'] },
  { title: 'Keep services running', ids: ['devops', 'cloud', 'aws', 'azure', 'platform', 'sre', 'network-engineer'] },
  { title: 'Work with AI', ids: ['ai-engineer', 'agentic-ai', 'ml-engineer', 'inference-engineering'] },
  { title: 'Understand data', ids: ['data-analyst', 'data-engineer', 'database-engineer'] },
  { title: 'Protect information', ids: ['security'] },
  { title: 'Solve customer problems', ids: ['business-analyst', 'fde', 'solutions-architect'] },
];

export default function CareerPathsPage() {
  const { t } = useI18n();
  const [group, select] = useState<typeof interests[number]>();
  useDocumentHead({ title: pageTitle(CAREER_PAGE.title, t('site.name')), description: CAREER_PAGE.description, path: '/career-paths' });
  const matches = group ? group.ids.map(id => CAREER_PATHS.find(path => path.id === id)!) : CAREER_PATHS;
  return (
    <>
      <PageHeader title={CAREER_PAGE.title} intro={<p>What would you like to do at work? Pick an interest to narrow the list. Try a sample task before choosing a path.</p>} crumbs={[{ name: t('nav.home'), path: '/' }, { name: t('nav.careerPaths'), path: '/career-paths' }]} />
      <div role="group" aria-label="Choose an interest" className="interests">
        <button className="btn" aria-pressed={!group} onClick={() => select(undefined)}>All paths</button>
        {interests.map(interest => <button className="btn" key={interest.title} aria-pressed={group === interest} onClick={() => select(interest)}>{interest.title}</button>)}
      </div>
      <section aria-labelledby="focus-heading" className="path-section">
        <h2 id="focus-heading" aria-live="polite">{group ? group.title : 'All career paths'} ({matches.length})</h2>
        <ul className="path-grid">
          {matches.map(path => <PathCard key={path.id} path={path}/>)}
        </ul>
      </section>
    </>
  );
}
