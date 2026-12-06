import { Link } from 'react-router-dom';
import { CAREER_PATHS } from '../data/careers';
import { findDoc } from '../data/catalog';
import { useI18n } from '../i18n/useI18n';
import { useProgress } from '../platform/progress/store';

/** "Continue learning" on the home page. Loaded lazily: it needs the full catalogue. */
export default function ContinueLearning() {
  const { t } = useI18n();
  const progress = useProgress();
  const recent = progress.recent.map((r) => findDoc(r.key)).filter((d) => d !== undefined).slice(0, 4);
  const myPath = CAREER_PATHS.find((p) => p.id === progress.careerPath);
  if (recent.length === 0 && !myPath) return null;
  return (
    <section aria-labelledby="continue-heading" data-testid="continue-learning">
      <h2 id="continue-heading">Continue learning</h2>
      {myPath && (
        <p>
          Your path: <Link to={`/career-paths/${myPath.id}`}>{myPath.title}</Link>
        </p>
      )}
      {recent.length > 0 && (
        <ul className="link-list">
          {recent.map((d) => (
            <li key={d.key}>
              <span className="badge badge--kind">{t(`kind.${d.kind}`)}</span> <Link to={d.url}>{d.title}</Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
