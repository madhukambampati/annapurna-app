import { Link } from 'react-router-dom';
import { Card, PageHeader } from '../../components/ui';
import { CAREER_PATHS, findPath } from '../../data/careers';
import { INTERVIEW_SETS, interviewListId, interviewPath } from '../../data/interviews';
import { INTERVIEWS_PAGE } from '../../data/pages';
import { useI18n } from '../../i18n/useI18n';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { useProgress } from '../../platform/progress/store';
import { pageTitle } from '../../seo/meta';

export default function InterviewsPage() {
  const { t } = useI18n();
  const progress = useProgress();
  const crumbs = [{ name: t('nav.home'), path: '/' }, { name: t('nav.interviews'), path: '/interviews' }];
  useDocumentHead({ title: pageTitle(INTERVIEWS_PAGE.title, t('site.name')), description: INTERVIEWS_PAGE.description, path: '/interviews', breadcrumbs: crumbs });
  const covered = new Set(INTERVIEW_SETS.map((s) => s.pathId));
  const remaining = CAREER_PATHS.filter((p) => !covered.has(p.id));
  return (
    <>
      <PageHeader title={INTERVIEWS_PAGE.title} intro={<p>{INTERVIEWS_PAGE.intro}</p>} crumbs={crumbs} />
      <p><Link to="/engineering#experiments">Practise explaining a decision in the engineering studio</Link></p>
      <ul className="card-grid" data-testid="interview-sets">
        {INTERVIEW_SETS.map((s) => {
          const p = findPath(s.pathId)!;
          const done = progress.checklists[interviewListId(s.pathId)]?.length ?? 0;
          return (
            <Card
              headingLevel={2}
              key={s.pathId}
              to={interviewPath(s.pathId)}
              title={`${p.title} interview questions`}
              summary={s.intro}
              testId={`interview-card-${s.pathId}`}
              meta={<span className="meta-chip">{done} of {s.questions.length} practised</span>}
            />
          );
        })}
      </ul>
      {remaining.length > 0 && (
        <section>
          <h2>Other career paths</h2>
          <p className="muted">Question sets for these paths are planned. Their roadmaps already list the skills interviews usually cover.</p>
          <ul className="link-list">
            {remaining.map((p) => (
              <li key={p.id}>
                <Link to={`/career-paths/${p.id}`}>{p.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
