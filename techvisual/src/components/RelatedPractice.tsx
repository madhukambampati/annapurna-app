import { Link } from 'react-router-dom';
import { practiceForTopic } from '../data/catalog';
import { useI18n } from '../i18n/useI18n';

/** Labs, troubleshooting scenarios, projects and comparisons for a topic. */
export function RelatedPractice({ topic }: { topic: string }) {
  const { t } = useI18n();
  const items = practiceForTopic(topic);
  if (!items.length) return null;
  return (
    <section aria-labelledby={`practice-${topic}`}>
      <h2 id={`practice-${topic}`}>Practise this technology</h2>
      <ul className="link-list" data-testid="related-practice">
        {items.map((d) => (
          <li key={d.key}>
            <span className="badge badge--kind">{t(`kind.${d.kind}`)}</span> <Link to={d.url}>{d.title}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
