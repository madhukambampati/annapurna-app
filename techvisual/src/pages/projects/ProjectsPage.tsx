import { Link } from 'react-router-dom';
import { LANGUAGE_COURSES } from '../../programming/catalogue';
import { unitLink } from '../../programming/progression';
import { Card, LevelBadge, PageHeader } from '../../components/ui';
import { findPath } from '../../data/careers';
import { PROJECTS_PAGE } from '../../data/pages';
import { PROJECTS, projectListId, projectPath } from '../../data/projects';
import { useI18n } from '../../i18n/useI18n';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { useProgress } from '../../platform/progress/store';
import { pageTitle } from '../../seo/meta';

export default function ProjectsPage() {
  const { t } = useI18n();
  const progress = useProgress();
  const crumbs = [{ name: t('nav.home'), path: '/' }, { name: t('nav.projects'), path: '/projects' }];
  useDocumentHead({ title: pageTitle(PROJECTS_PAGE.title, t('site.name')), description: PROJECTS_PAGE.description, path: '/projects', breadcrumbs: crumbs });
  return (
    <>
      <PageHeader title={PROJECTS_PAGE.title} intro={<p>{PROJECTS_PAGE.intro}</p>} crumbs={crumbs} />
      <p><Link to="/engineering#projects">Browse engineering capstones</Link></p>
      <ul className="card-grid" data-testid="project-list">
        {PROJECTS.map((p) => {
          const done = progress.checklists[projectListId(p.id)]?.length ?? 0;
          return (
            <Card
              headingLevel={2}
              key={p.id}
              to={projectPath(p.id)}
              title={p.title}
              summary={p.summary}
              eyebrow={p.paths.map((id) => findPath(id)?.title).filter(Boolean).slice(0, 2).join(' · ')}
              testId={`project-card-${p.id}`}
              meta={
                <>
                  <LevelBadge level={p.level} />
                  <span className="meta-chip">{p.hours}</span>
                  {done > 0 && <span className="meta-chip">{done} of {p.steps.length} steps</span>}
                </>
              }
            />
          );
        })}
      </ul>
      <section>
        <h2>Programming portfolio projects</h2>
        <p>Download a starter, implement the missing logic locally and test your solution against real requirements.</p>
        <ul className="link-list">{LANGUAGE_COURSES.map(c => <li key={c.id}>
          <Link to={unitLink(c.id, 'project')}>{c.name} project</Link>
        </li>)}</ul>
      </section>
    </>
  );
}
