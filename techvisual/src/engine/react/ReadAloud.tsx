import { useI18n } from '../../i18n/useI18n';
import type { ReadAloudControl } from './useReadAloud';

export function ReadAloudToggle({ control, label, hint }: { control: ReadAloudControl; label: string; hint: string }) {
  const { t } = useI18n();
  if (!control.available) return <span className="small muted view-controls__hint">{t('controls.voiceUnavailable')}</span>;
  return (
    <button
      type="button"
      className={`btn btn--small ${control.on ? 'btn--primary' : 'btn--quiet'} read-aloud-toggle`}
      aria-pressed={control.on}
      onClick={() => control.setOn(!control.on)}
      title={hint}
      data-testid="ctrl-read-aloud"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18">
        <path d="M4 9v6h4l5 4V5L8 9z" />
        {control.on && <path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" />}
      </svg>
      {label}
    </button>
  );
}
