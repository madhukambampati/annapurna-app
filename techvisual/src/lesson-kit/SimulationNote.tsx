import { useI18n } from '../i18n/useI18n';

/** Required on every experiment and failure scenario: simulations are simplified models. */
export function SimulationNote() {
  const { t } = useI18n();
  return (
    <p className="simulation-note" role="note">
      {t('simulation.disclaimer')}
    </p>
  );
}
