import { useI18n } from '../../i18n/useI18n';
import type { runIncident } from './sim';

export function QuoteResults({ rows, title }: { rows: ReturnType<typeof runIncident>; title: string }) {
  const { t } = useI18n();

  return <table className="break-it__table quote-results">
    <caption>{title}</caption>
    <thead><tr>
      <th scope="col">{t('quote.profile')}</th>
      <th scope="col">{t('quote.render')}</th>
      <th scope="col">{t('quote.expected')}</th>
      <th scope="col">{t('quote.observed')}</th>
      <th scope="col">{t('quote.result')}</th>
    </tr></thead>
    <tbody>{rows.map((row) => <tr key={`${row.profile}-${row.attempt}-${row.quantity}`}>
      <th scope="row">{t('quote.row', {
        profile: t(`quote.${row.profile}`), attempt: row.attempt, quantity: row.quantity,
      })}</th>
      <td data-label={t('quote.render')}>{t('quote.duration', { time: row.readyMs })}</td>
      <td data-label={t('quote.expected')}>{row.expected}</td>
      <td data-label={t('quote.observed')}>{row.observed ?? t('quote.unavailable')}</td>
      <td data-label={t('quote.result')}>{t(`quote.${row.outcome}`)}</td>
    </tr>)}</tbody>
  </table>;
}
