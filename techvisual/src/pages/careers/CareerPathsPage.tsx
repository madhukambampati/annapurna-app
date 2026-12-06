import { Card, PageHeader } from '../../components/ui';
import { CAREER_PATHS, pathSkills } from '../../data/careers';
import { useI18n } from '../../i18n/useI18n';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { pageTitle } from '../../seo/meta';
import { useProgress } from '../../platform/progress/store';
import { learnerSkillStatuses } from '../../data/completion';
import { CAREER_PAGE } from '../../data/pages';

export default function CareerPathsPage() {
  const { t } = useI18n();
  const progress = useProgress();
  const statuses = learnerSkillStatuses(progress);
  useDocumentHead({ title: pageTitle(CAREER_PAGE.title, t('site.name')), description: CAREER_PAGE.description, path: '/career-paths' });
  const coverage = (id: string) => {
    const skills = pathSkills(CAREER_PATHS.find((p) => p.id === id)!);
    const withMaterial = skills.filter((s) => statuses[s]?.status !== 'planned').length;
    return `${withMaterial} of ${skills.length} skills have material on TechVisual`;
  };
  return (
    <>
      <PageHeader title={CAREER_PAGE.title} intro={<p>{CAREER_PAGE.intro}</p>} crumbs={[{ name: t('nav.home'), path: '/' }, { name: t('nav.careerPaths'), path: '/career-paths' }]} />
      <section aria-labelledby="focus-heading">
        <h2 id="focus-heading">Focus paths</h2>
        <p className="muted">The first paths being completed, with full guidance, roadmaps and practice.</p>
        <ul className="card-grid">
          {CAREER_PATHS.filter((p) => p.focus).map((p) => (
            <Card
              key={p.id}
              to={`/career-paths/${p.id}`}
              title={p.title}
              summary={p.summary}
              testId={`path-${p.id}`}
              meta={<span className="meta-chip">{coverage(p.id)}</span>}
            >
              {progress.careerPath === p.id && <p className="badge badge--ok">Your path</p>}
            </Card>
          ))}
        </ul>
      </section>
      <section aria-labelledby="more-heading">
        <h2 id="more-heading">More career paths (early drafts)</h2>
        <p className="muted">These have a roadmap of skills; most of their lessons are still planned.</p>
        <ul className="card-grid card-grid--compact">
          {CAREER_PATHS.filter((p) => !p.focus).map((p) => (
            <Card key={p.id} to={`/career-paths/${p.id}`} title={p.title} summary={p.summary} testId={`path-${p.id}`} meta={<span className="meta-chip">{coverage(p.id)}</span>} />
          ))}
        </ul>
      </section>
    </>
  );
}
