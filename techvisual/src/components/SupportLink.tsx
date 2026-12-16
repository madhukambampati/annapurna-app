import { SUPPORT } from '../data/support';
import { useI18n } from '../i18n/useI18n';
import { Icon } from './Icons';
import './support.css';

export function SupportLink({ kind }: { kind: keyof typeof SUPPORT }) {
  const { t } = useI18n();
  const { href, label } = SUPPORT[kind];
  return (
    <a href={href} className={`btn support-link support-link--${kind}`} target="_blank" rel="noopener noreferrer">
      {kind === 'coffee' && <Icon name="coffee" />}
      <span lang="en">{label}</span>
      <Icon name="upRight" />
      <span className="visually-hidden">{t('support.newTab')}</span>
    </a>
  );
}
