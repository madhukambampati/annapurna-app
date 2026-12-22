import { LANGUAGE_COURSES } from '../../programming/catalogue';
import { unitLink } from '../../programming/progression';
import { Link, useSearchParams } from 'react-router-dom';
import { Card, LevelBadge, PageHeader } from '../../components/ui';
import { ASSESSMENTS, assessmentPath } from '../../data/assessments';
import { assessmentSpec } from '../../platform/progress/catalogue';
import { ASSESSMENTS_PAGE } from '../../data/pages';
import { LEVELS } from '../../data/types';
import { useI18n } from '../../i18n/useI18n';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { bestAssessments } from '../../platform/progress/model';
import { PASS_RATIO } from '../../platform/progress/gamification';
import { useProgress } from '../../platform/progress/store';
import { pageTitle } from '../../seo/meta';

export default function AssessmentsPage() {
  const { t } = useI18n();
  const [params, setParams] = useSearchParams();
  const level = LEVELS.find((value) => value === params.get('level'));
  const assessments = ASSESSMENTS.filter((a) => !level || a.level === level);
  function changeLevel(value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set('level', value);
    else next.delete('level');
    setParams(next, { replace: true, preventScrollReset: true });
  }
  const progress = useProgress();
  const bests = bestAssessments(progress);
  const crumbs = [{ name: t('nav.home'), path: '/' }, { name: t('nav.assessments'), path: '/assessments' }];
  useDocumentHead({ title: pageTitle(ASSESSMENTS_PAGE.title, t('site.name')), description: ASSESSMENTS_PAGE.description, path: '/assessments', breadcrumbs: crumbs });
  return (
    <>
      <PageHeader title={ASSESSMENTS_PAGE.title} intro={<p>{ASSESSMENTS_PAGE.intro}</p>} crumbs={crumbs} />
      <p><Link to="/engineering#experiments">Try simulation-based knowledge checks</Link></p>
      <div className="button-row">
        <div className="field">
          <label htmlFor="assessment-level">Difficulty</label>
          <select id="assessment-level" data-testid="assessment-level" value={level ?? ''} onChange={event => changeLevel(event.target.value)}>
            <option value="">All levels</option>
            {LEVELS.map(value => <option key={value} value={value}>{t(`level.${value}`)}</option>)}
          </select>
        </div>
        <p role="status" aria-atomic="true">{assessments.length} of {ASSESSMENTS.length} assessments</p>
      </div>
      <p className="small muted">Difficulty describes the whole assessment. Individual questions can be easier or harder.</p>
      <ul className="card-grid" data-testid="assessment-list">
        {assessments.map((a) => {
          const record = bests.get(a.id);
          const best = record ? record.score / record.total : 0;
          const count = assessmentSpec(a.id)!.total;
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
                  <LevelBadge level={a.level} />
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
      {!level && <section>
        <h2>Programming course assessments</h2>
        <p>Eight code predictions in each language, from beginner to professional.</p>
        <ul className="link-list">{LANGUAGE_COURSES.map(c => <li key={c.id}>
          <Link to={unitLink(c.id, 'assessment')}>{c.name} programming</Link>
        </li>)}</ul>
      </section>}
    </>
  );
}
