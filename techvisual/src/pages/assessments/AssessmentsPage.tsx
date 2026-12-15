import { Card, PageHeader } from '../../components/ui';
import { ASSESSMENTS, assessmentPath } from '../../data/assessments';
import { assessmentPool } from '../../data/assessmentBank';
import { ASSESSMENTS_PAGE } from '../../data/pages';
import { useI18n } from '../../i18n/useI18n';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { bestAssessments } from '../../platform/progress/model';
import { PASS_RATIO } from '../../platform/progress/gamification';
import { useProgress } from '../../platform/progress/store';
import { pageTitle } from '../../seo/meta';

export default function AssessmentsPage() {
  const { t } = useI18n();
  const progress = useProgress();
  const bests = bestAssessments(progress);
  const crumbs = [{ name: t('nav.home'), path: '/' }, { name: t('nav.assessments'), path: '/assessments' }];
  useDocumentHead({ title: pageTitle(ASSESSMENTS_PAGE.title, t('site.name')), description: ASSESSMENTS_PAGE.description, path: '/assessments', breadcrumbs: crumbs });
  return (
    <>
      <PageHeader title={ASSESSMENTS_PAGE.title} intro={<p>{ASSESSMENTS_PAGE.intro}</p>} crumbs={crumbs} />
      <ul className="card-grid" data-testid="assessment-list">
        {ASSESSMENTS.map((a) => {
          const record = bests.get(a.id);
          const best = record ? record.score / record.total : 0;
          const count = Math.min(a.count, assessmentPool(a).length);
          return (
            <Card
              headingLevel={2}
              key={a.id}
              to={assessmentPath(a.id)}
              title={a.title}
              summary={a.summary}
              testId={`assessment-card-${a.id}`}
              meta={
                <>
                  <span className="meta-chip">{count} questions</span>
                  {record && (
                    <span className="meta-chip">
                      Best {Math.round(best * 100)}%{best >= PASS_RATIO ? ' · passed' : ''}
                    </span>
                  )}
                </>
              }
            />
          );
        })}
      </ul>
    </>
  );
}
