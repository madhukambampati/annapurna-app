import { Link } from 'react-router-dom';
import { findDoc } from '../data/catalog';
import type { ItemKey } from '../data/types';
import { useI18n } from '../i18n/useI18n';

export function RelatedLinks({ keys }: { keys: readonly ItemKey[] }) {
  const { t } = useI18n();
  const docs = keys.map((k) => findDoc(k)).filter((d) => d !== undefined);
  if (!docs.length) return null;
  return (
    <ul className="link-list">
      {docs.map((d) => (
        <li key={d.key}>
          <span className="badge badge--kind">{t(`kind.${d.kind}`)}</span> <Link to={d.url}>{d.title}</Link>
        </li>
      ))}
    </ul>
  );
}
