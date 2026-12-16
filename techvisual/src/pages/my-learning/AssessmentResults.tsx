import { Link } from 'react-router-dom';
import { assessmentPath, findAssessment } from '../../data/assessments';
import { PASS_RATIO } from '../../platform/progress/gamification';
import { bestAssessments, MAX_ASSESSMENTS, type AssessmentAttempt, type Progress } from '../../platform/progress/model';

const score = (a: AssessmentAttempt) => `${a.score} of ${a.total} (${Math.round(100 * a.score / a.total)}%)`;

export function AssessmentResults({ progress }: { progress: Progress }) {
  // The archive holds one earlier best per subject, separate from recent
  // attempts. It preserves earned scores, but cannot tell us a lifetime count.
  const archived = progress.assessmentBests ?? [];
  const rows = [...bestAssessments(progress)].map(([id, best]) => {
    const recent = progress.assessments.filter(a => a.id === id);
    const count = recent.length + (archived.some(a => a.id === id) ? 1 : 0);
    return { id, best, count, latest: recent.at(-1) };
  }).sort((a, b) => (b.latest?.at ?? '').localeCompare(a.latest?.at ?? ''));

  return (
    <section aria-labelledby="assessment-heading" data-testid="assessment-results">
      <h2 id="assessment-heading">Assessment results</h2>
      <p>You pass with {Math.round(PASS_RATIO * 100)}% or more. Your best score counts toward XP, even after a lower retake.</p>
      {archived.length > 0 && (
        <p className="small muted">
          Counts include the last {MAX_ASSESSMENTS} attempts across all assessments and one earlier best per assessment when available.
          Older attempts may no longer be saved.
        </p>
      )}
      <div className="table-wrap">
        <table aria-labelledby="assessment-heading">
          <thead>
            <tr>
              <th scope="col">Assessment</th>
              <th scope="col">Saved attempts</th>
              <th scope="col">Latest score</th>
              <th scope="col">Best score</th>
              <th scope="col">Result</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ id, best, latest, count }) => (
              <tr key={id} data-testid={`assessment-history-${id}`}>
                <th scope="row"><Link to={assessmentPath(id)}>{findAssessment(id)?.title ?? id}</Link></th>
                <td data-label="Saved attempts">{count}</td>
                <td data-label="Latest score">{latest ? score(latest) : 'Only the earlier best is saved'}</td>
                <td data-label="Best score">{score(best)}</td>
                <td data-label="Result">{best.score / best.total >= PASS_RATIO ? 'Passed' : 'Not passed yet'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Link className="study-link" to="/assessments">Browse assessments →</Link>
    </section>
  );
}
